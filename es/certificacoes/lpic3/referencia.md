---
layout: "default"
title: "LPIC-3 — Comandos y diagnóstico"
description: "Referencia rápida LPIC-3 Mixed Environments con diagnóstico por síntomas y glosario bilingüe."
lang: "es"
translation_of: "/certificacoes/lpic3/referencia.html"
---

# Referencia rápida LPIC-3

[Ruta de estudio](./)

| Síntoma | Primeras comprobaciones | Interpretación |
|---|---|---|
| Recurso inaccesible | `ss -lntp`, `smbclient -L`, `testparm -s` | Ruta de red, servicio y sintaxis |
| Falla la unión al dominio | Registros SRV con `dig`, `timedatectl`, `kinit` | DNS, hora y Kerberos |
| Falla la replicación | `samba-tool drs showrepl`, `samba-tool fsmo show` | Estado DRS y roles FSMO |
| No se resuelve un usuario | `getent passwd`, `wbinfo -t`, `sssctl domain-status` | NSS, identidad y confianza |
| Acceso denegado | `id`, `getfacl`, `smbcacls` | Identidad y autorización en ambas capas |
| No se aplica GPO | `gpresult /r`, `gpupdate /force` | Alcance, filtrado y SYSVOL |
| IPA deniega el inicio de sesión | `ipactl status`, `ipa hbactest`, `klist` | Servicio, política y ticket |
| NFS no permite escribir | `exportfs -v`, `nfsstat -m`, `id` | Exportación, mecanismo de seguridad e identidad |

## Glosario

| Término | Significado |
|---|---|
| Realm | Dominio administrativo Kerberos |
| SID | Identificador de seguridad de Windows |
| SPN | Identidad de servicio Kerberos |
| Keytab | Archivo que contiene claves de principales |
| Trust | Relación de autenticación entre dominios |
| Share | Recurso compartido de archivos o impresión |
| ACL | Lista de control de acceso |
| ID mapping | Asignación de identidades a UID/GID Unix |
| DRS | Servicio de replicación del directorio |
| FSMO | Roles Flexible Single Master Operations |
| SYSVOL | Archivos de políticas y scripts del dominio |
| NSS | Servicio Unix de búsqueda de nombres e identidades |
| PAM | Módulos de autenticación y sesión |
| HBAC | Control de acceso basado en host |
| PAC | Datos de autorización Kerberos |
| Root squash | Asignación de root remoto a una identidad anónima |

## Documentación oficial

- [Objetivos del examen LPI 300](https://www.lpi.org/our-certifications/exam-300-objectives/)
- [Wiki de Samba](https://wiki.samba.org/)
- [Manuales de Samba](https://www.samba.org/samba/docs/current/man-html/)
- [FreeIPA](https://www.freeipa.org/page/Documentation)
- [SSSD](https://sssd.io/docs/)
- [MIT Kerberos](https://web.mit.edu/kerberos/krb5-latest/doc/)
- [Microsoft AD DS](https://learn.microsoft.com/en-us/windows-server/identity/ad-ds/)
- [NFS Linux](https://www.kernel.org/doc/html/latest/admin-guide/nfs/index.html)
