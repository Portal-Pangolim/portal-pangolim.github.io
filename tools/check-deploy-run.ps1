<#
.SYNOPSIS
    Read-only wait and status lookup for a GitHub Actions run identified by workflow name and commit SHA.
.DESCRIPTION
    Queries `gh run list --json`, parses the result in PowerShell, then polls `gh run view --json`.
    This script never dispatches workflows, merges pull requests, or publishes a site.
.EXAMPLE
    pwsh -File tools/check-deploy-run.ps1 -Repository owner/repo -CommitSha <40-hex-SHA> -WorkflowName 'Pages deploy'
.NOTES
    WorkflowName may match either GitHub CLI's workflowName (workflow identifier) or displayTitle (run title).
#>
[CmdletBinding()]
param(
    [Parameter(Mandatory = $true)]
    [ValidatePattern('^[0-9a-fA-F]{40}$')]
    [string] $CommitSha,

    [Parameter(Mandatory = $true)]
    [ValidatePattern('^[A-Za-z0-9_.-]+/[A-Za-z0-9_.-]+$')]
    [string] $Repository,

    [Parameter(Mandatory = $true)]
    [ValidateNotNullOrEmpty()]
    [string] $WorkflowName,

    [ValidateRange(1, 86400)]
    [int] $TimeoutSeconds = 900,

    [ValidateRange(1, 3600)]
    [int] $PollIntervalSeconds = 10,

    [ValidateRange(1, 600)]
    [int] $CliTimeoutSeconds = 45,

    [ValidateRange(0, 30)]
    [int] $ProcessCleanupWaitSeconds = 2,

    [string] $GhPath = 'gh',

    [switch] $Simulation,

    [string] $SimulationFixturePath
)

Set-StrictMode -Version Latest
$ErrorActionPreference = 'Stop'
$script:ListAttempts = 0
$script:ViewAttempts = 0
$script:RunsObserved = 0
$script:RunsMatched = 0
$script:LastListNoMatchMessage = 'No matching run appeared before the requested timeout.'

function Complete-Query {
    param(
        [Parameter(Mandatory = $true)] [object] $Result,
        [Parameter(Mandatory = $true)] [int] $ExitCode
    )

    [Console]::Out.WriteLine(($Result | ConvertTo-Json -Depth 8 -Compress))
    exit $ExitCode
}

function New-Result {
    param(
        [Parameter(Mandatory = $true)] [string] $Status,
        [string] $Stage,
        [string] $Conclusion,
        [string] $RunId,
        [string] $Url,
        [string] $Message,
        [string] $CleanupStatus,
        [int] $ProcessId
    )

    return [pscustomobject]@{
        repository  = $Repository
        commitSha   = $CommitSha.ToLowerInvariant()
        workflow    = $WorkflowName
        status      = $Status
        conclusion  = $Conclusion
        runId       = $RunId
        url         = $Url
        stage       = $Stage
        message     = $Message
        simulated   = [bool]$Simulation
        cleanupStatus = $CleanupStatus
        processId   = $ProcessId
        listAttempts = $script:ListAttempts
        viewAttempts = $script:ViewAttempts
        runsObserved = $script:RunsObserved
        runsMatched  = $script:RunsMatched
    }
}

function Get-Field {
    param([object] $Object, [string] $Name)
    if ($null -eq $Object) { return $null }
    $property = $Object.PSObject.Properties[$Name]
    if ($null -eq $property) { return $null }
    return $property.Value
}

$script:SimulationFixture = $null
$script:SimulationListIndex = 0
$script:SimulationViewIndex = 0
if ($Simulation) {
    if ([string]::IsNullOrWhiteSpace($SimulationFixturePath)) {
        Complete-Query (New-Result -Status 'invalid_simulation' -Message 'Simulation requires a JSON fixture path.') 2
    }
    try {
        $fixtureText = [System.IO.File]::ReadAllText([System.IO.Path]::GetFullPath($SimulationFixturePath))
        $script:SimulationFixture = ConvertFrom-Json -InputObject $fixtureText -ErrorAction Stop
        $hasRunList = $null -ne $script:SimulationFixture.PSObject.Properties['runLists']
        $hasRunViews = $null -ne $script:SimulationFixture.PSObject.Properties['runViews']
        if (-not $hasRunList -or -not $hasRunViews) {
            throw 'Fixture must define runLists and runViews.'
        }
    }
    catch {
        Complete-Query (New-Result -Status 'invalid_simulation' -Message 'Simulation fixture is missing or invalid JSON.') 2
    }
}
elseif (-not [string]::IsNullOrWhiteSpace($SimulationFixturePath)) {
    Complete-Query (New-Result -Status 'invalid_arguments' -Message 'Use SimulationFixturePath only with -Simulation.') 2
}

function Invoke-GhCommand {
    param(
        [Parameter(Mandatory = $true)] [string[]] $Arguments,
        [Parameter(Mandatory = $true)] [int] $CommandTimeoutSeconds
    )

    if ($Simulation) {
        if ($Arguments.Count -gt 1 -and $Arguments[1] -eq 'list') {
            $lists = @(Get-Field $script:SimulationFixture 'runLists')
            if ($lists.Count -gt 0) {
                $index = [Math]::Min($script:SimulationListIndex, $lists.Count - 1)
                $simulated = $lists[$index]
                $script:SimulationListIndex++
            }
            else {
                return [pscustomobject]@{ ExitCode = 98; StdOut = ''; TimedOut = $false; CleanupStatus = 'not_needed'; ProcessId = 0; LaunchFailed = $false }
            }
        }
        elseif ($Arguments.Count -gt 1 -and $Arguments[1] -eq 'view') {
            $views = @(Get-Field $script:SimulationFixture 'runViews')
            if ($views.Count -eq 0) {
                return [pscustomobject]@{ ExitCode = 98; StdOut = ''; TimedOut = $false; CleanupStatus = 'not_needed'; ProcessId = 0; LaunchFailed = $false }
            }
            $index = [Math]::Min($script:SimulationViewIndex, $views.Count - 1)
            $simulated = $views[$index]
            $script:SimulationViewIndex++
        }
        else {
            return [pscustomobject]@{ ExitCode = 97; StdOut = ''; TimedOut = $false; CleanupStatus = 'not_needed'; ProcessId = 0; LaunchFailed = $false }
        }

        return [pscustomobject]@{
            ExitCode     = [int](Get-Field $simulated 'exitCode')
            StdOut       = [string](Get-Field $simulated 'stdout')
            TimedOut     = [bool](Get-Field $simulated 'timedOut')
            CleanupStatus = [string](Get-Field $simulated 'cleanupStatus')
            ProcessId    = [int](Get-Field $simulated 'processId')
            LaunchFailed = $false
        }
    }

    $startInfo = [System.Diagnostics.ProcessStartInfo]::new()
    $startInfo.FileName = $GhPath
    $startInfo.UseShellExecute = $false
    $startInfo.RedirectStandardOutput = $true
    $startInfo.RedirectStandardError = $true
    $startInfo.CreateNoWindow = $true
    $startInfo.Environment['GH_PROMPT'] = '0'
    $startInfo.Environment['GH_NO_UPDATE_NOTIFIER'] = '1'
    foreach ($argument in $Arguments) {
        [void]$startInfo.ArgumentList.Add([string]$argument)
    }

    $process = [System.Diagnostics.Process]::new()
    $process.StartInfo = $startInfo
    try {
        if (-not $process.Start()) {
            return [pscustomobject]@{ ExitCode = -1; StdOut = ''; TimedOut = $false; CleanupStatus = 'not_started'; ProcessId = 0; LaunchFailed = $true }
        }
        $stdoutTask = $process.StandardOutput.ReadToEndAsync()
        $stderrTask = $process.StandardError.ReadToEndAsync()
        $timeoutMilliseconds = [int][Math]::Min([int]::MaxValue, ($CommandTimeoutSeconds * 1000))
        if (-not $process.WaitForExit($timeoutMilliseconds)) {
            $cleanupStatus = 'kill_failed'
            try {
                $process.Kill($true)
                $cleanupStatus = 'tree_kill_attempted'
            }
            catch {
                try {
                    $process.Kill()
                    $cleanupStatus = 'parent_kill_attempted'
                }
                catch { $cleanupStatus = 'kill_failed' }
            }

            if ($cleanupStatus -in @('tree_kill_attempted', 'parent_kill_attempted')) {
                $cleanupWaitMilliseconds = [int]($ProcessCleanupWaitSeconds * 1000)
                $terminated = $process.WaitForExit($cleanupWaitMilliseconds)
                if ($terminated -and $cleanupStatus -eq 'tree_kill_attempted') {
                    $cleanupStatus = 'terminated'
                }
                elseif ($terminated) {
                    $cleanupStatus = 'parent_terminated_children_unconfirmed'
                }
                else {
                    $cleanupStatus = 'termination_unconfirmed'
                }
            }
            return [pscustomobject]@{
                ExitCode     = -1
                StdOut       = ''
                TimedOut     = $true
                CleanupStatus = $cleanupStatus
                ProcessId    = $process.Id
                LaunchFailed = $false
            }
        }
        $postExitWaitMilliseconds = [int][Math]::Max(1, ($ProcessCleanupWaitSeconds * 1000))
        if (-not $process.WaitForExit($postExitWaitMilliseconds)) {
            return [pscustomobject]@{ ExitCode = -1; StdOut = ''; TimedOut = $true; CleanupStatus = 'termination_unconfirmed'; ProcessId = $process.Id; LaunchFailed = $false }
        }
        $readTasks = [System.Threading.Tasks.Task[]]@($stdoutTask, $stderrTask)
        if (-not [System.Threading.Tasks.Task]::WaitAll($readTasks, $postExitWaitMilliseconds)) {
            return [pscustomobject]@{ ExitCode = -1; StdOut = ''; TimedOut = $true; CleanupStatus = 'output_drain_timed_out'; ProcessId = $process.Id; LaunchFailed = $false }
        }
        $null = $stderrTask.GetAwaiter().GetResult()
        return [pscustomobject]@{
            ExitCode     = $process.ExitCode
            StdOut       = $stdoutTask.GetAwaiter().GetResult()
            TimedOut     = $false
            CleanupStatus = 'not_needed'
            ProcessId    = $process.Id
            LaunchFailed = $false
        }
    }
    catch {
        return [pscustomobject]@{ ExitCode = -1; StdOut = ''; TimedOut = $false; CleanupStatus = 'not_started'; ProcessId = 0; LaunchFailed = $true }
    }
    finally {
        $process.Dispose()
    }
}

function Convert-GhJson {
    param([string] $JsonText, [string] $Stage, [string] $RunId)
    try {
        $parsed = ConvertFrom-Json -InputObject $JsonText -NoEnumerate -ErrorAction Stop
        return ,$parsed
    }
    catch {
        Complete-Query (New-Result -Status 'invalid_json' -Stage $Stage -RunId $RunId -Message 'GitHub CLI returned invalid JSON.') 3
    }
}

$commonFields = 'databaseId,workflowName,displayTitle,headSha,status,conclusion,createdAt,url,event,attempt'
$listArguments = @('run', 'list', '--repo', $Repository, '--commit', $CommitSha, '--json', $commonFields, '--limit', '100')
$deadline = [DateTimeOffset]::UtcNow.AddSeconds($TimeoutSeconds)
$selectedRun = $null
while ($null -eq $selectedRun) {
    $remainingSeconds = ($deadline - [DateTimeOffset]::UtcNow).TotalSeconds
    if ($remainingSeconds -le 0) {
        Complete-Query (New-Result -Status 'not_found' -Stage 'list' -Message $script:LastListNoMatchMessage) 4
    }

    $listBudget = [Math]::Max(1, [Math]::Min($CliTimeoutSeconds, [int][Math]::Ceiling($remainingSeconds)))
    $script:ListAttempts++
    $listResult = Invoke-GhCommand -Arguments $listArguments -CommandTimeoutSeconds $listBudget
    if ($listResult.TimedOut) {
        Complete-Query (New-Result -Status 'timed_out' -Stage 'list' -Message 'GitHub CLI list query exceeded its command timeout.' -CleanupStatus $listResult.CleanupStatus -ProcessId $listResult.ProcessId) 124
    }
    if ($listResult.LaunchFailed -or $listResult.ExitCode -ne 0) {
        Complete-Query (New-Result -Status 'gh_error' -Stage 'list' -Message 'GitHub CLI run list failed; check authentication, repository access, and CLI availability.' -CleanupStatus $listResult.CleanupStatus -ProcessId $listResult.ProcessId) 3
    }

    $listJson = Convert-GhJson -JsonText $listResult.StdOut -Stage 'list'
    if ($listJson -isnot [System.Array]) {
        Complete-Query (New-Result -Status 'invalid_response' -Stage 'list' -Message 'GitHub CLI run list JSON must contain an array.') 3
    }
    $runs = $listJson
    $script:RunsObserved = $runs.Count
    $matchingRuns = @($runs | Where-Object {
        $runWorkflowName = [string](Get-Field $_ 'workflowName')
        $runDisplayTitle = [string](Get-Field $_ 'displayTitle')
        ([string](Get-Field $_ 'headSha')) -ieq $CommitSha -and
        ($runWorkflowName -ceq $WorkflowName -or $runDisplayTitle -ceq $WorkflowName)
    })
    $script:RunsMatched = $matchingRuns.Count
    if ($matchingRuns.Count -gt 0) {
        $selectedRun = $matchingRuns | Sort-Object -Property createdAt -Descending | Select-Object -First 1
        break
    }

    $sameCommitRuns = @($runs | Where-Object { ([string](Get-Field $_ 'headSha')) -ieq $CommitSha })
    if ($sameCommitRuns.Count -gt 0) {
        $observedIdentities = @()
        foreach ($sameCommitRun in $sameCommitRuns) {
            $observedWorkflowName = [string](Get-Field $sameCommitRun 'workflowName')
            $observedDisplayTitle = [string](Get-Field $sameCommitRun 'displayTitle')
            if ($observedWorkflowName.Length -gt 120) { $observedWorkflowName = $observedWorkflowName.Substring(0, 117) + '...' }
            if ($observedDisplayTitle.Length -gt 120) { $observedDisplayTitle = $observedDisplayTitle.Substring(0, 117) + '...' }
            $identity = "workflowName='$observedWorkflowName'; displayTitle='$observedDisplayTitle'"
            if ($observedIdentities -notcontains $identity) { $observedIdentities += $identity }
        }
        $shownIdentities = @($observedIdentities | Select-Object -First 5)
        $moreCount = $observedIdentities.Count - $shownIdentities.Count
        $identitySummary = $shownIdentities -join ' | '
        if ($moreCount -gt 0) { $identitySummary += " | and $moreCount more" }
        $message = "Found $($sameCommitRuns.Count) run(s) for commit SHA, but none matched '$WorkflowName'. Observed $identitySummary."
    }
    else {
        $message = 'No matching run appeared before the requested timeout.'
    }
    $script:LastListNoMatchMessage = $message

    $remainingMilliseconds = [int][Math]::Max(0, [Math]::Min(($deadline - [DateTimeOffset]::UtcNow).TotalMilliseconds, ($PollIntervalSeconds * 1000)))
    if ($remainingMilliseconds -le 0) {
        Complete-Query (New-Result -Status 'not_found' -Stage 'list' -Message $script:LastListNoMatchMessage) 4
    }
    Start-Sleep -Milliseconds $remainingMilliseconds
}

$runId = [string]$selectedRun.databaseId
if ($runId -notmatch '^\d+$') {
    Complete-Query (New-Result -Status 'invalid_response' -Stage 'list' -Message 'GitHub CLI returned a run without a numeric database ID.') 3
}
$runUrl = [string]$selectedRun.url

while ($true) {
    $remainingSeconds = ($deadline - [DateTimeOffset]::UtcNow).TotalSeconds
    if ($remainingSeconds -le 0) {
        Complete-Query (New-Result -Status 'timed_out' -Stage 'view' -RunId $runId -Url $runUrl -Message 'Workflow did not complete before the requested timeout.') 124
    }

    $viewBudget = [Math]::Max(1, [Math]::Min($CliTimeoutSeconds, [int][Math]::Ceiling($remainingSeconds)))
    $viewArguments = @('run', 'view', $runId, '--repo', $Repository, '--json', $commonFields)
    $script:ViewAttempts++
    $viewResult = Invoke-GhCommand -Arguments $viewArguments -CommandTimeoutSeconds $viewBudget
    if ($viewResult.TimedOut) {
        Complete-Query (New-Result -Status 'timed_out' -Stage 'view' -RunId $runId -Url $runUrl -Message 'GitHub CLI run view exceeded its command timeout.' -CleanupStatus $viewResult.CleanupStatus -ProcessId $viewResult.ProcessId) 124
    }
    if ($viewResult.LaunchFailed -or $viewResult.ExitCode -ne 0) {
        Complete-Query (New-Result -Status 'gh_error' -Stage 'view' -RunId $runId -Url $runUrl -Message 'GitHub CLI run view failed; check authentication, repository access, and CLI availability.') 3
    }

    $run = Convert-GhJson -JsonText $viewResult.StdOut -Stage 'view' -RunId $runId
    if ($null -eq $run -or $run -is [System.Array]) {
        Complete-Query (New-Result -Status 'invalid_response' -Stage 'view' -RunId $runId -Url $runUrl -Message 'GitHub CLI run view JSON must contain one run object.') 3
    }
    $runWorkflowName = [string](Get-Field $run 'workflowName')
    $runDisplayTitle = [string](Get-Field $run 'displayTitle')
    if ([string](Get-Field $run 'headSha') -ine $CommitSha -or
        ($runWorkflowName -cne $WorkflowName -and $runDisplayTitle -cne $WorkflowName)) {
        Complete-Query (New-Result -Status 'identity_mismatch' -Stage 'view' -RunId $runId -Url $runUrl -Message 'Run details did not match the requested workflow and commit SHA.') 3
    }
    $status = [string]$run.status
    $conclusion = [string]$run.conclusion
    $url = [string]$run.url
    if (-not [string]::IsNullOrWhiteSpace($url)) { $runUrl = $url }

    if ($status -eq 'completed') {
        $exitCode = if ($conclusion -eq 'success') { 0 } else { 1 }
        Complete-Query (New-Result -Status $status -Stage 'view' -Conclusion $conclusion -RunId $runId -Url $runUrl -Message 'Workflow run completed.') $exitCode
    }

    $remainingMilliseconds = [int][Math]::Max(0, [Math]::Min(($deadline - [DateTimeOffset]::UtcNow).TotalMilliseconds, ($PollIntervalSeconds * 1000)))
    if ($remainingMilliseconds -le 0) {
        Complete-Query (New-Result -Status 'timed_out' -Stage 'view' -RunId $runId -Url $runUrl -Message 'Workflow did not complete before the requested timeout.') 124
    }
    Start-Sleep -Milliseconds $remainingMilliseconds
}
