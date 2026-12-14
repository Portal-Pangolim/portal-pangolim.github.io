---
layout: "default"
title: "LPIC-3 — Comandos e diagnóstico"
description: "Referência de revisão, diagnóstico por sintomas e glossário inglês-português."
---

# Referência rápida LPIC-3

[Voltar](./)

| Sintoma | Primeiros comandos | Interpretação |
|---|---|---|
| Share indisponível | `ss -lntp`, `smbclient -L`, `testparm -s` | Transporte, serviço e sintaxe |
| Join falha | `dig` SRV, `timedatectl`, `kinit` | DNS/tempo/Kerberos |
| Replicação falha | `samba-tool drs showrepl`, `samba-tool fsmo show` | DRS e funções |
| Usuário não resolve | `getent passwd`, `wbinfo -t`, `sssctl domain-status` | NSS, identidade, confiança |
| Access denied | `id`, `getfacl`, `smbcacls` | Identidade e autorização |
| GPO não aplica | `gpresult /r`, `gpupdate /force` | Escopo e SYSVOL |
| IPA negando login | `ipactl status`, `ipa hbactest`, `klist` | Serviço, política, ticket |
| NFS sem escrita | `exportfs -v`, `nfsstat -m`, `id` | Export, sec, UID/GID |

## Glossário bilíngue

| Termo | Significado |
|---|---|
| Realm | Domínio administrativo Kerberos |
| SID | Identificador de segurança Windows |
| SPN | Identidade de serviço Kerberos |
| Keytab | Arquivo de chaves de principal |
| Trust | Relação de confiança |
| Share | Compartilhamento |
| ACL | Lista de controle de acesso |
| ID mapping | Conversão de identidade para UID/GID |
| DRS | Replicação de diretório |
| FSMO | Funções flexíveis de mestre único |
| SYSVOL | Políticas e scripts do domínio |
| NSS | Resolução de nomes/identidades Unix |
| PAM | Módulos de autenticação e sessão |
| HBAC | Controle de acesso baseado em host |
| PAC | Dados de autorização Kerberos |
| Root squash | Mapeamento de root remoto a identidade anônima |

## Documentação oficial

- [LPI 300](https://www.lpi.org/our-certifications/exam-300-objectives/)
- [Samba wiki](https://wiki.samba.org/)
- [Manuais Samba](https://www.samba.org/samba/docs/current/man-html/)
- [FreeIPA](https://www.freeipa.org/page/Documentation)
- [SSSD](https://sssd.io/docs/)
- [MIT Kerberos](https://web.mit.edu/kerberos/krb5-latest/doc/)
- [Microsoft Learn AD](https://learn.microsoft.com/en-us/windows-server/identity/ad-ds/)
- [NFS Linux](https://www.kernel.org/doc/html/latest/admin-guide/nfs/index.html)

