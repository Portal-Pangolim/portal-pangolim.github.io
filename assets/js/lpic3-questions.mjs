import { extraQuestions } from './lpic3-questions-extra.mjs';

export const questions = [
  {
    "id": "Q001",
    "objective": "301.1",
    "question": "Which daemon normally serves SMB file shares on a standalone Samba server?",
    "choices": [
      "smbd",
      "nmbd",
      "winbindd",
      "sssd"
    ],
    "answer": 0,
    "explanation": "smbd atende operações de arquivos SMB; nmbd atende NetBIOS legado."
  },
  {
    "id": "Q002",
    "objective": "301.1",
    "question": "Which TCP port is normally used for direct-hosted SMB?",
    "choices": [
      "445",
      "389",
      "88",
      "2049"
    ],
    "answer": 0,
    "explanation": "SMB direto usa TCP 445; LDAP, Kerberos e NFS usam outras portas."
  },
  {
    "id": "Q003",
    "objective": "301.2",
    "question": "Which utility validates smb.conf syntax and effective parameters?",
    "choices": [
      "testparm",
      "smbstatus",
      "pdbedit",
      "klist"
    ],
    "answer": 0,
    "explanation": "testparm interpreta a configuração; smbstatus mostra estado de conexões."
  },
  {
    "id": "Q004",
    "objective": "301.2",
    "question": "Which setting can select additional configuration files?",
    "choices": [
      "include",
      "realm",
      "workgroup",
      "server string"
    ],
    "answer": 0,
    "explanation": "include permite ler arquivos adicionais de configuração."
  },
  {
    "id": "Q005",
    "objective": "301.2",
    "question": "Which Samba utility manages registry-based shares?",
    "choices": [
      "net conf",
      "smbpasswd",
      "kdestroy",
      "exportfs"
    ],
    "answer": 0,
    "explanation": "net conf manipula compartilhamentos e parâmetros na registry Samba."
  },
  {
    "id": "Q006",
    "objective": "301.2",
    "question": "Which statement about TLS for LDAP and SMB encryption is correct?",
    "choices": [
      "They protect different protocol layers.",
      "TLS automatically encrypts every SMB session.",
      "SMB encryption replaces all TLS certificates.",
      "They are identical settings."
    ],
    "answer": 0,
    "explanation": "TLS LDAP e criptografia SMB são mecanismos distintos."
  },
  {
    "id": "Q007",
    "objective": "301.3",
    "question": "Which command reports open Samba sessions and files?",
    "choices": [
      "smbstatus",
      "smbpasswd",
      "tdbrestore",
      "dig"
    ],
    "answer": 0,
    "explanation": "smbstatus apresenta sessões, processos e locks."
  },
  {
    "id": "Q008",
    "objective": "301.3",
    "question": "What is the preferred approach to recover an AD domain after a disaster?",
    "choices": [
      "Use a supported domain backup and validate restoration in isolation.",
      "Copy sam.ldb to every live DC.",
      "Restore arbitrary VM snapshots on all active DCs.",
      "Create an empty domain with the same DNS name."
    ],
    "answer": 0,
    "explanation": "Backup suportado e restauração isolada evitam inconsistência de replicação."
  },
  {
    "id": "Q009",
    "objective": "301.4",
    "question": "Which tool checks the Samba AD database for inconsistencies?",
    "choices": [
      "samba-tool dbcheck",
      "testparm",
      "net ads testjoin",
      "mount.cifs"
    ],
    "answer": 0,
    "explanation": "dbcheck verifica a base AD; não aplique correções automaticamente."
  },
  {
    "id": "Q010",
    "objective": "301.4",
    "question": "Which utility queries a local LDB directory using LDAP filters?",
    "choices": [
      "ldbsearch",
      "smbstatus",
      "tdbbackup",
      "cifsiostat"
    ],
    "answer": 0,
    "explanation": "ldbsearch consulta o banco LDB; evite expor dados sensíveis."
  },
  {
    "id": "Q011",
    "objective": "301.4",
    "question": "A share is reachable but login fails. What should be checked before changing file ACLs?",
    "choices": [
      "Authentication logs and account credentials",
      "NFS export options",
      "Printer driver version",
      "DFS root symlinks"
    ],
    "answer": 0,
    "explanation": "Autenticação precede autorização de arquivos."
  },
  {
    "id": "Q012",
    "objective": "302.1",
    "question": "Which command displays inbound AD replication status?",
    "choices": [
      "samba-tool drs showrepl",
      "samba-tool fsmo show",
      "smbclient -L",
      "net conf list"
    ],
    "answer": 0,
    "explanation": "showrepl permite examinar parceiros e falhas de replicação."
  },
  {
    "id": "Q013",
    "objective": "302.1",
    "question": "Which FSMO role is associated with time authority and urgent password-related operations?",
    "choices": [
      "PDC Emulator",
      "Schema Master",
      "Infrastructure Master",
      "Domain Naming Master"
    ],
    "answer": 0,
    "explanation": "PDC Emulator tem responsabilidades de tempo e processamento relacionado a senhas."
  },
  {
    "id": "Q014",
    "objective": "302.1",
    "question": "Which directory stores AD group policy files and logon scripts?",
    "choices": [
      "SYSVOL",
      "/etc/exports",
      "/var/lib/sss/db",
      "/var/spool/cups"
    ],
    "answer": 0,
    "explanation": "SYSVOL armazena arquivos de políticas e scripts."
  },
  {
    "id": "Q015",
    "objective": "302.1",
    "question": "When should an FSMO role normally be seized instead of transferred?",
    "choices": [
      "When the previous role holder is permanently unavailable and isolated.",
      "Whenever a DC is rebooted.",
      "Before any DNS update.",
      "Every time a user is created."
    ],
    "answer": 0,
    "explanation": "Seizure é medida de recuperação; o antigo detentor não deve retornar sem tratamento."
  },
  {
    "id": "Q016",
    "objective": "302.1",
    "question": "Which service is essential for locating AD domain controllers?",
    "choices": [
      "DNS with SRV records",
      "CUPS",
      "NFSv3 portmapper",
      "CTDB only"
    ],
    "answer": 0,
    "explanation": "SRV permite localizar LDAP e Kerberos do domínio."
  },
  {
    "id": "Q017",
    "objective": "302.2",
    "question": "Which query locates LDAP servers for ad.pangolim.test?",
    "choices": [
      "dig _ldap._tcp.ad.pangolim.test SRV",
      "dig ad.pangolim.test MX",
      "dig ad.pangolim.test TXT",
      "dig _ldap._tcp.ad.pangolim.test PTR"
    ],
    "answer": 0,
    "explanation": "SRV registra serviço, protocolo, porta e destino."
  },
  {
    "id": "Q018",
    "objective": "302.2",
    "question": "What should an AD client use as its DNS resolver?",
    "choices": [
      "A DNS server capable of resolving AD service records",
      "Any public resolver only",
      "An unrelated WINS server only",
      "The default gateway regardless of DNS"
    ],
    "answer": 0,
    "explanation": "DNS do AD resolve os registros internos necessários ao ingresso e logon."
  },
  {
    "id": "Q019",
    "objective": "302.3",
    "question": "Which identifier represents a Windows security principal in ACLs?",
    "choices": [
      "SID",
      "DN",
      "UPN",
      "Hostname"
    ],
    "answer": 0,
    "explanation": "SID identifica o principal para autorização."
  },
  {
    "id": "Q020",
    "objective": "302.3",
    "question": "Which command obtains a Kerberos ticket granting ticket?",
    "choices": [
      "kinit",
      "klist",
      "kdestroy",
      "pdbedit"
    ],
    "answer": 0,
    "explanation": "kinit obtém credenciais; klist lista e kdestroy remove."
  },
  {
    "id": "Q021",
    "objective": "302.3",
    "question": "What does a service principal name identify?",
    "choices": [
      "A Kerberos service associated with an account",
      "A filesystem mount option",
      "A printer queue only",
      "An NFS export mask"
    ],
    "answer": 0,
    "explanation": "SPN associa a identidade de serviço a uma conta."
  },
  {
    "id": "Q022",
    "objective": "302.3",
    "question": "Which RFC2307 attributes are commonly used for POSIX IDs?",
    "choices": [
      "uidNumber and gidNumber",
      "objectGUID and cn",
      "displayName and mail",
      "dnsHostName and description"
    ],
    "answer": 0,
    "explanation": "uidNumber/gidNumber fornecem IDs numéricos POSIX."
  },
  {
    "id": "Q023",
    "objective": "302.4",
    "question": "Which command joins a Samba member server to AD?",
    "choices": [
      "net ads join",
      "samba-tool domain provision",
      "ipa-server-install",
      "smbpasswd -a"
    ],
    "answer": 0,
    "explanation": "net ads join ingressa servidor membro, sem provisionar DC."
  },
  {
    "id": "Q024",
    "objective": "302.4",
    "question": "Which idmap backend derives Unix IDs from a domain RID?",
    "choices": [
      "rid",
      "ad",
      "tdb",
      "ldap"
    ],
    "answer": 0,
    "explanation": "rid usa mapeamento algorítmico a partir do RID e intervalo."
  },
  {
    "id": "Q025",
    "objective": "302.4",
    "question": "Which backend retrieves POSIX attributes from AD?",
    "choices": [
      "ad",
      "rid",
      "autorid",
      "tdb"
    ],
    "answer": 0,
    "explanation": "idmap_ad usa atributos RFC2307 no diretório."
  },
  {
    "id": "Q026",
    "objective": "302.4",
    "question": "Trust is valid but getent cannot resolve domain users. What layer should be examined?",
    "choices": [
      "NSS and Winbind configuration",
      "CUPS queues",
      "NFS pseudo filesystem",
      "DFS referrals"
    ],
    "answer": 0,
    "explanation": "NSS e Winbind fornecem resolução de identidade ao sistema."
  },
  {
    "id": "Q027",
    "objective": "302.5",
    "question": "Which command adds a local Samba password for an existing Unix user?",
    "choices": [
      "smbpasswd -a aluno",
      "kinit aluno",
      "ipa user-add aluno",
      "net ads join aluno"
    ],
    "answer": 0,
    "explanation": "A conta Unix e a entrada passdb são distintas."
  },
  {
    "id": "Q028",
    "objective": "302.5",
    "question": "Which common standalone Samba passdb backend uses a TDB database?",
    "choices": [
      "tdbsam",
      "idmap_ad",
      "sssd",
      "krb5p"
    ],
    "answer": 0,
    "explanation": "tdbsam é backend local; idmap_ad é mapeamento de identidade."
  },
  {
    "id": "Q029",
    "objective": "303.1",
    "question": "Which parameter restricts a share to specified users or groups?",
    "choices": [
      "valid users",
      "browsable",
      "server string",
      "printcap name"
    ],
    "answer": 0,
    "explanation": "valid users limita quem pode acessar a seção."
  },
  {
    "id": "Q030",
    "objective": "303.1",
    "question": "Which setting allows a group to write to an otherwise read-only share?",
    "choices": [
      "write list",
      "hide dot files",
      "guest ok",
      "dns forwarder"
    ],
    "answer": 0,
    "explanation": "write list permite exceções de escrita, sujeitas ao filesystem."
  },
  {
    "id": "Q031",
    "objective": "303.1",
    "question": "Which special Samba section provides dynamic user home shares?",
    "choices": [
      "[homes]",
      "[global]",
      "[print$]",
      "[IPC$]"
    ],
    "answer": 0,
    "explanation": "[homes] gera compartilhamentos de home conforme a conta."
  },
  {
    "id": "Q032",
    "objective": "303.1",
    "question": "What must be preserved during a file server migration when ACLs depend on domain identities?",
    "choices": [
      "Stable identity mapping, ACLs and extended attributes",
      "Only filenames",
      "Only modification times",
      "Only SMB dialect settings"
    ],
    "answer": 0,
    "explanation": "Identidade, ACLs e xattrs afetam autorização após migração."
  },
  {
    "id": "Q033",
    "objective": "303.2",
    "question": "Which POSIX ACL entry limits effective permissions for named users and groups?",
    "choices": [
      "mask",
      "other",
      "default owner only",
      "sticky bit"
    ],
    "answer": 0,
    "explanation": "A máscara restringe direitos efetivos das entradas nomeadas e grupo proprietário."
  },
  {
    "id": "Q034",
    "objective": "303.2",
    "question": "Which VFS module can store NT ACLs in extended attributes?",
    "choices": [
      "acl_xattr",
      "recycle",
      "shadow_copy2",
      "full_audit"
    ],
    "answer": 0,
    "explanation": "acl_xattr persiste ACLs NT em xattrs conforme configuração."
  },
  {
    "id": "Q035",
    "objective": "303.2",
    "question": "Which setting requires encryption for SMB connections?",
    "choices": [
      "smb encrypt = required",
      "guest ok = yes",
      "browsable = no",
      "server string = TLS"
    ],
    "answer": 0,
    "explanation": "A opção exige criptografia SMB em clientes compatíveis."
  },
  {
    "id": "Q036",
    "objective": "303.3",
    "question": "What is a DFS referral used for?",
    "choices": [
      "Redirecting clients to a target share in a namespace",
      "Replicating file data automatically",
      "Assigning Kerberos tickets",
      "Configuring NFS ACLs"
    ],
    "answer": 0,
    "explanation": "DFS namespace oferece redirecionamento; não implica replicação."
  },
  {
    "id": "Q037",
    "objective": "303.4",
    "question": "Which service commonly manages print queues on Linux?",
    "choices": [
      "CUPS",
      "Winbind",
      "SSSD",
      "CTDB"
    ],
    "answer": 0,
    "explanation": "CUPS gerencia filas e impressão."
  },
  {
    "id": "Q038",
    "objective": "303.4",
    "question": "Which special share distributes Windows printer drivers?",
    "choices": [
      "[print$]",
      "[homes]",
      "[IPC$]",
      "[global]"
    ],
    "answer": 0,
    "explanation": "[print$] disponibiliza drivers, sujeitos às políticas de segurança."
  },
  {
    "id": "Q039",
    "objective": "304.1",
    "question": "Which subsystem resolves users and groups for getent?",
    "choices": [
      "NSS",
      "PAM only",
      "CUPS",
      "DFS"
    ],
    "answer": 0,
    "explanation": "NSS fornece resolução de identidades."
  },
  {
    "id": "Q040",
    "objective": "304.1",
    "question": "Which PAM facility creates a home directory when a user first logs in?",
    "choices": [
      "pam_mkhomedir",
      "pam_faillock",
      "pam_pwquality",
      "pam_mount only"
    ],
    "answer": 0,
    "explanation": "pam_mkhomedir pode criar o home durante a sessão."
  },
  {
    "id": "Q041",
    "objective": "304.1",
    "question": "Which PAM module implements failed-login lockout on many modern Linux systems?",
    "choices": [
      "pam_faillock",
      "pam_mkhomedir",
      "pam_env",
      "pam_permit"
    ],
    "answer": 0,
    "explanation": "pam_faillock mantém contagem e política de bloqueio conforme configuração."
  },
  {
    "id": "Q042",
    "objective": "304.1",
    "question": "What file normally contains SSSD domain and provider settings?",
    "choices": [
      "/etc/sssd/sssd.conf",
      "/etc/exports",
      "/etc/samba/printcap",
      "/etc/cups/cupsd.conf"
    ],
    "answer": 0,
    "explanation": "sssd.conf contém provedores, domínios e parâmetros; proteja suas permissões."
  },
  {
    "id": "Q043",
    "objective": "304.1",
    "question": "Which tool lists current Kerberos tickets?",
    "choices": [
      "klist",
      "kinit",
      "kdestroy",
      "sss_cache"
    ],
    "answer": 0,
    "explanation": "klist lista credenciais existentes."
  },
  {
    "id": "Q044",
    "objective": "304.2",
    "question": "Which Linux utility mounts an SMB share into the filesystem?",
    "choices": [
      "mount.cifs",
      "smbclient",
      "smbstatus",
      "mount.nfs"
    ],
    "answer": 0,
    "explanation": "mount.cifs usa o cliente CIFS do kernel."
  },
  {
    "id": "Q045",
    "objective": "304.2",
    "question": "How should a password-based CIFS mount store credentials for unattended use?",
    "choices": [
      "In a restricted credentials file, with mode 0600",
      "In a world-readable fstab password option",
      "In shell history",
      "In a public Git repository"
    ],
    "answer": 0,
    "explanation": "Restrinja credenciais; prefira mecanismo Kerberos quando adequado."
  },
  {
    "id": "Q046",
    "objective": "304.2",
    "question": "Which tool can display client CIFS I/O statistics?",
    "choices": [
      "cifsiostat",
      "smbpasswd",
      "dig",
      "ipa ping"
    ],
    "answer": 0,
    "explanation": "cifsiostat exibe estatísticas de I/O CIFS."
  },
  {
    "id": "Q047",
    "objective": "304.3",
    "question": "Which Windows command displays applied group policies?",
    "choices": [
      "gpresult /r",
      "gpupdate /force",
      "net use",
      "ipconfig /flushdns"
    ],
    "answer": 0,
    "explanation": "gpresult informa políticas aplicadas; gpupdate força atualização."
  },
  {
    "id": "Q048",
    "objective": "304.3",
    "question": "Which PowerShell command can join a supported Windows edition to an AD domain?",
    "choices": [
      "Add-Computer",
      "Get-Printer",
      "Set-NetIPInterface",
      "Get-SmbShare"
    ],
    "answer": 0,
    "explanation": "Add-Computer ingressa máquina no domínio quando requisitos são atendidos."
  },
  {
    "id": "Q049",
    "objective": "304.3",
    "question": "Where should a test GPO normally be linked first?",
    "choices": [
      "An isolated test OU",
      "Every production domain root",
      "An unrelated DNS zone",
      "An NFS export"
    ],
    "answer": 0,
    "explanation": "OU de teste limita impacto e permite validar escopo."
  },
  {
    "id": "Q050",
    "objective": "305.1",
    "question": "Which command installs a FreeIPA server?",
    "choices": [
      "ipa-server-install",
      "ipa-client-install",
      "net ads join",
      "smbpasswd"
    ],
    "answer": 0,
    "explanation": "ipa-server-install configura serviços do domínio IPA."
  },
  {
    "id": "Q051",
    "objective": "305.1",
    "question": "Which command checks FreeIPA server service status?",
    "choices": [
      "ipactl status",
      "smbstatus",
      "wbinfo -t",
      "gpresult /r"
    ],
    "answer": 0,
    "explanation": "ipactl controla e mostra os serviços FreeIPA."
  },
  {
    "id": "Q052",
    "objective": "305.2",
    "question": "Which FreeIPA mechanism controls access to a host service such as SSH?",
    "choices": [
      "HBAC",
      "DFS",
      "FSMO",
      "SMB signing"
    ],
    "answer": 0,
    "explanation": "HBAC avalia usuário, host e serviço."
  },
  {
    "id": "Q053",
    "objective": "305.2",
    "question": "Which relationship correctly describes FreeIPA delegated administration?",
    "choices": [
      "Roles contain privileges, which contain permissions.",
      "Permissions contain roles, which contain forests.",
      "Hosts contain FSMO roles.",
      "Privileges contain DNS zones only."
    ],
    "answer": 0,
    "explanation": "Role agrega privilégios; privilégio agrega permissões."
  },
  {
    "id": "Q054",
    "objective": "305.2",
    "question": "Which FreeIPA command creates a user?",
    "choices": [
      "ipa user-add",
      "ipa host-add",
      "ipa group-add",
      "ipa trust-add"
    ],
    "answer": 0,
    "explanation": "user-add cria conta de usuário."
  },
  {
    "id": "Q055",
    "objective": "305.2",
    "question": "What are FreeIPA ID views used for?",
    "choices": [
      "Overriding identity attributes for selected contexts",
      "Encrypting SMB packets",
      "Replicating printer drivers",
      "Changing FSMO ownership"
    ],
    "answer": 0,
    "explanation": "ID views permitem sobrescrita de atributos de identidade."
  },
  {
    "id": "Q056",
    "objective": "305.3",
    "question": "Which component allows FreeIPA and AD users to authenticate across forests without duplicating passwords?",
    "choices": [
      "Kerberos cross-realm trust",
      "DFS namespace",
      "NFS root squash",
      "CUPS sharing"
    ],
    "answer": 0,
    "explanation": "Trust cross-realm estabelece confiança de autenticação."
  },
  {
    "id": "Q057",
    "objective": "305.3",
    "question": "Why configure non-overlapping ID ranges in a FreeIPA AD trust?",
    "choices": [
      "To prevent POSIX identity collisions",
      "To allocate TCP ports to printers",
      "To choose SMB dialects",
      "To distribute group policy files"
    ],
    "answer": 0,
    "explanation": "Ranges evitam colisões de UID/GID entre domínios."
  },
  {
    "id": "Q058",
    "objective": "305.4",
    "question": "Which NFS security flavor provides Kerberos authentication, integrity and privacy?",
    "choices": [
      "krb5p",
      "krb5i",
      "krb5",
      "sys"
    ],
    "answer": 0,
    "explanation": "krb5p acrescenta privacidade e integridade; krb5i apenas integridade."
  },
  {
    "id": "Q059",
    "objective": "305.4",
    "question": "What does root_squash do?",
    "choices": [
      "Maps remote UID 0 to an anonymous identity",
      "Grants remote root full local access",
      "Encrypts NFS traffic",
      "Disables all NFS clients"
    ],
    "answer": 0,
    "explanation": "root_squash limita privilégios do root remoto."
  },
  {
    "id": "Q060",
    "objective": "305.4",
    "question": "Which command displays effective NFS client mount options?",
    "choices": [
      "nfsstat -m",
      "smbstatus",
      "gpresult /r",
      "pdbedit -L"
    ],
    "answer": 0,
    "explanation": "nfsstat -m mostra opções de mounts NFS, incluindo versão e segurança."
  }
];

for (const question of questions) question.type = 'choice';
questions.push(...extraQuestions);
