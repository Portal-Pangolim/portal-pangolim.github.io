---
layout: "default"
title: "LPIC-3 — Commands and troubleshooting"
description: "LPIC-3 Mixed Environments quick reference with symptom-based troubleshooting and a bilingual glossary."
lang: "en"
translation_of: "/certificacoes/lpic3/referencia.html"
---

# LPIC-3 quick reference

[Track overview](./)

| Symptom | First checks | Interpretation |
|---|---|---|
| Share unavailable | `ss -lntp`, `smbclient -L`, `testparm -s` | Network path, service, and configuration syntax |
| Domain join fails | `dig` SRV, `timedatectl`, `kinit` | DNS, time, and Kerberos |
| Replication fails | `samba-tool drs showrepl`, `samba-tool fsmo show` | DRS health and FSMO roles |
| User cannot be resolved | `getent passwd`, `wbinfo -t`, `sssctl domain-status` | NSS, identity mapping, and trust |
| Access denied | `id`, `getfacl`, `smbcacls` | Identity and authorization at both layers |
| GPO is not applied | `gpresult /r`, `gpupdate /force` | Scope, filtering, and SYSVOL |
| IPA denies login | `ipactl status`, `ipa hbactest`, `klist` | Service state, policy, and ticket |
| NFS write fails | `exportfs -v`, `nfsstat -m`, `id` | Export, security flavor, and identity mapping |

## Glossary

| Term | Meaning |
|---|---|
| Realm | Kerberos administrative domain |
| SID | Windows security identifier |
| SPN | Kerberos service identity |
| Keytab | File containing principal keys |
| Trust | Authentication relationship between domains |
| Share | Network file or print resource |
| ACL | Access control list |
| ID mapping | Mapping identities to Unix UID/GID values |
| DRS | Directory replication service |
| FSMO | Flexible Single Master Operations roles |
| SYSVOL | Domain policy files and scripts |
| NSS | Unix name and identity lookup service |
| PAM | Pluggable authentication and session modules |
| HBAC | Host-based access control |
| PAC | Kerberos authorization data |
| Root squash | Mapping remote NFS root to an anonymous identity |

## Official documentation

- [LPI exam 300 objectives](https://www.lpi.org/our-certifications/exam-300-objectives/)
- [Samba wiki](https://wiki.samba.org/)
- [Samba manuals](https://www.samba.org/samba/docs/current/man-html/)
- [FreeIPA](https://www.freeipa.org/page/Documentation)
- [SSSD](https://sssd.io/docs/)
- [MIT Kerberos](https://web.mit.edu/kerberos/krb5-latest/doc/)
- [Microsoft AD DS](https://learn.microsoft.com/en-us/windows-server/identity/ad-ds/)
- [Linux NFS](https://www.kernel.org/doc/html/latest/admin-guide/nfs/index.html)
