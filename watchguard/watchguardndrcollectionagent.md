---
layout: default
sanitization: review-required
description: "Coleta de logs e geração do pacote de diagnóstico do WatchGuard NDR Collection Agent."
title: WatchGuard_Collection
---

# Coleta de Logs do WatchGuard NDR Collection Agent (Linux)
{:.no_toc}

> **Exemplos fictícios:** use seu host autorizado no lugar de `collector.example.com` e substitua `<ARQUIVO-DIAGNOSTICO>` pelo nome realmente gerado. A captura de tráfego espelhado é um recurso separado, configurado com Zeek no agente Linux e uma interface dedicada. Consulte [as notas da versão de 10 de dezembro de 2026](https://www.watchguard.com/support/release-notes/Cloud/Content/en-US/NDR/EN_Release_Notes_ndr.html) e [a documentação oficial de captura de pacotes](https://www.watchguard.com/help/docs/help-center/en-US/Content/en-US/WG-Cloud/NDR/NDR/Configure%20NDR/configure_ndr_packet_capture_cli.html).

Este procedimento descreve como gerar o pacote oficial de diagnóstico do **WatchGuard NDR Collection Agent** em servidores Linux. O pacote é utilizado pelo suporte da WatchGuard para análise de falhas de comunicação, heartbeat, captura de fluxos e conectividade.


> **Importante**
>
> O script **não coleta logs de uma data específica**. Ele gera um pacote com o estado atual do Collection Agent, incluindo logs existentes, configurações, verificações de serviço e testes de conectividade. A documentação atual descreve `collectorDiagnostics.sh` como ferramenta de diagnóstico, não como captura operacional do tráfego espelhado.<br>
 <br>
 
---

<div class="toc-title">Sumário</div>
* Sumário:
{:toc}

---
## 1. Acessar o servidor

Conecte-se via SSH ao servidor desejado.

```bash
ssh root@collector.example.com
```

---

<a id="3-gerar-o-pacote-de-diagnóstico"></a>

## 2. Gerar o pacote de diagnóstico

Execute:

```bash
sudo /opt/collector/scripts/collectorDiagnostics.sh
```

O script executa automaticamente:

- Verificação do firewall
- Verificação dos serviços Nfcapd e Sfcapd
- Verificação do último horário de upload
- Teste de conectividade com a WatchGuard
- Coleta dos logs do Collection Agent
- Geração do pacote oficial de diagnóstico

Para monitorar tráfego espelhado de switches ou outros dispositivos, use o recurso Zeek separado do Collection Agent para Linux, configurado na linha de comando com uma interface dedicada. Consulte o [procedimento oficial de configuração](https://www.watchguard.com/help/docs/help-center/en-US/Content/en-US/WG-Cloud/NDR/NDR/Configure%20NDR/configure_ndr_packet_capture_cli.html).

Saída:

```text
SAIDA ILUSTRATIVA - NAO E CAPTURA DE UM AMBIENTE
collector.example.com
sudo /opt/collector/scripts/collectorDiagnostics.sh
Pacote gerado: /opt/collector/staging/<ARQUIVO-DIAGNOSTICO>.lzo
```

---

<a id="4-localizar-o-pacote-gerado"></a>

## 3. Localizar o pacote gerado

Liste os arquivos mais recentes:

```bash
ls -lht /opt/collector/staging/ | head
```

O arquivo será semelhante a:

```text
<ARQUIVO-DIAGNOSTICO>.lzo
```

Esse é o arquivo que deverá ser enviado ao suporte da WatchGuard.

---

<a id="5-baixar-o-arquivo-para-o-computador"></a>

## 4. Baixar o arquivo para o computador

No PowerShell do Windows execute:

```powershell
scp root@collector.example.com:/opt/collector/staging/<ARQUIVO-DIAGNOSTICO>.lzo "$env:USERPROFILE\Downloads\"
```

---

## Verificações opcionais

### Verificar os processos do Collection Agent:

```bash
ps -ef | grep -Ei 'nfcapd|sfcapd|ndr_' | grep -v grep
```

```text
/opt/collector/bin/nfcapd
/opt/collector/bin/sfcapd
/opt/collector/bin/ndr_nf_aggregator
```

---

### Verificar o Heartbeat

```bash
tail -50 /opt/collector/logs/ndr_heartbeat.log
```

```text
Sending Heartbeat
heartbeat upload status 0
```

O código **status 0** indica envio realizado com sucesso.

---

### Procurar erros de Heartbeat

```bash
grep -nEi 'status [^0]$|error|fail|timeout|unable|refused' \
/opt/collector/logs/ndr_heartbeat.log
```

Caso o comando não retorne nenhuma saída, significa que não foram encontrados erros no log de heartbeat.

---

### Verificar os logs disponíveis

```bash
ls -lht /opt/collector/logs/
```

Os principais arquivos são:

- `ndr_heartbeat.log`
- `ndr_nf_aggregator.log`
- `ndr_s3upload.log`
- `collection.log`
- `ndr_monitor_capture.log`
- `syslog_cross_check.log`

---

## Checklist

- [ ] Conectar via SSH ao servidor.
- [ ] Executar `collectorDiagnostics.sh`.
- [ ] Localizar o arquivo em `/opt/collector/staging/`.
- [ ] Baixar o arquivo via `scp`.
- [ ] Anexar o arquivo `.lzo` ao chamado da WatchGuard.

---

## Referências

- WatchGuard NDR Collection Agent for Linux
- WatchGuard Support – Troubleshoot Collection Agent
- Documentação oficial do WatchGuard NDR
