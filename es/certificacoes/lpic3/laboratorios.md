---
layout: "default"
title: "LPIC-3 — Entorno de laboratorio aislado"
description: "Procedimientos aislados de laboratorio Samba AD, FreeIPA, Windows, Linux, CIFS y NFSv4 para LPIC-3."
lang: "es"
translation_of: "/certificacoes/lpic3/laboratorios.html"
---

# Laboratorio Pangolim Mixed Environments

[Ruta de estudio](./) · [Plan](plano.html)

Usa máquinas virtuales desechables en una red host-only `192.168.56.0/24`, desconectada de redes de empresa. Puedes usar una interfaz NAT separada para actualizar paquetes, pero no redirijas servicios AD/SMB/NFS. Los nombres y direcciones siguientes son ficticios. Utiliza contraseñas exclusivas de laboratorio, copias de seguridad y acceso a consola. No restaures instantáneas de DC activos fuera de un procedimiento compatible. La compilación del sitio no ejecuta estas guías.

| VM | Dirección | Sistema sugerido | RAM inicial |
|---|---|---|---:|
| DC01 | 192.168.56.10 | Debian 12/13 | 2 GB |
| DC02 | 192.168.56.11 | Debian 12/13 | 2 GB |
| FS01 | 192.168.56.20 | Debian 12/13 | 1 GB |
| WIN01 | 192.168.56.30 | Windows Pro | 4 GB |
| LNX01 | 192.168.56.40 | Debian | 1 GB |
| IPA01 | 192.168.56.50 | Rocky Linux compatible | 4 GB |
| LNX02 | 192.168.56.60 | Rocky Linux | 1 GB |

AD: `ad.pangolim.test`, realm `AD.PANGOLIM.TEST`. IPA: `ipa.pangolim.test`, realm `IPA.PANGOLIM.TEST`. Inicia solo las VM necesarias para cada ejercicio. FreeIPA puede necesitar más memoria según la versión.

```mermaid
graph TD
  DC01[DC01 Samba AD] <--> DC02[DC02 Samba AD]
  FS01[FS01 Member Server] --> DC01
  WIN01[WIN01] --> DC01
  LNX01[LNX01] --> DC01
  IPA01[IPA01 FreeIPA] --> LNX02[LNX02]
  IPA01 -. cross-forest trust .-> DC01
```

## Comprobaciones previas

- Configura IP estáticas, FQDN, DNS, hora y resolución; comprueba `hostname -f`, `ip -br a`, `timedatectl` y `getent hosts`.
- Crea una instantánea antes de cambiar VM que no sean controladores. Para DC activos usa una copia de dominio compatible.
- En Debian, ejecuta `apt update` e instala solo los paquetes del laboratorio. En Rocky, usa `dnf` y comprueba la versión y los repositorios.
- Usa solo cuentas ficticias de laboratorio. No añadas secretos, keytabs, volcados de bases ni logs sin anonimizar al repositorio público.

## LAB-01 — Recurso de archivos Samba independiente

En una VM FS01 nueva, como root:

```bash
apt install samba smbclient acl
groupadd equipe
useradd -m -G equipe aluno
smbpasswd -a aluno
install -d -o root -g equipe -m 2770 /srv/samba/equipe
cp -a /etc/samba/smb.conf /etc/samba/smb.conf.lab-backup
```

Edita el `smb.conf` existente; no dupliques `[global]` ni el nombre del recurso.

```ini
[global]
    workgroup = WORKGROUP
    server role = standalone server
    security = user
    server min protocol = SMB2_02

[equipe]
    path = /srv/samba/equipe
    read only = no
    valid users = @equipe
    guest ok = no
    create mask = 0660
    directory mask = 0770
```

```bash
testparm -s
systemctl restart smbd
smbclient //localhost/equipe -U aluno -c ls
```

Prueba una carga ficticia y la denegación para otra cuenta de laboratorio. Para revertir, restaura `smb.conf.lab-backup` y reinicia `smbd`; inspecciona el destino antes de borrar datos.

## LAB-04 — Aprovisionamiento de un dominio Samba AD

Usa solo un DC01 nuevo sin un dominio existente. Configura FQDN `dc01.ad.pangolim.test`, DNS y hora. Instala `samba-ad-dc`, `krb5-user`, `winbind` y `dnsutils` según estén disponibles para esa versión Debian. Detén servicios independientes y conserva la configuración anterior.

```bash
systemctl stop smbd nmbd winbind
mv /etc/samba/smb.conf /etc/samba/smb.conf.pre-ad
samba-tool domain provision --use-rfc2307 --interactive
```

Indica realm `AD.PANGOLIM.TEST`, dominio `PANGOLIM`, rol `dc`, DNS `SAMBA_INTERNAL`, un reenviador de laboratorio adecuado y una contraseña exclusiva del laboratorio. Revisa el `/etc/krb5.conf` generado y apunta el DNS de la VM al DC. Deshabilita servicios independientes y habilita `samba-ad-dc` según la distribución.

```bash
systemctl disable smbd nmbd winbind
systemctl enable --now samba-ad-dc
dig @192.168.56.10 _ldap._tcp.ad.pangolim.test SRV
kinit Administrator@AD.PANGOLIM.TEST
klist
samba-tool domain level show
```

Comprueba el estado del servicio antes de añadir otros hosts. Si falla el aprovisionamiento, consulta los logs y la documentación de Samba; en una VM desechable vuelve a partir de una imagen limpia.

## LAB-05 — Cliente FreeIPA y NFSv4

Usa IPA01 y LNX02 dedicados con Rocky Linux compatible en la red aislada. Configura FQDN y DNS directo/inverso antes de instalar. Consulta `ipa-server-install --help`; un ejemplo interactivo es `ipa-server-install --setup-dns --realm=IPA.PANGOLIM.TEST --domain=ipa.pangolim.test`. No reutilices identidades AD ni contraseñas de producción. Inscribe LNX02 con `ipa-client-install --mkhomedir` y verifica `ipactl status`, `kinit admin` e `ipa ping`.

En un servidor NFS dedicado, crea `/srv/nfs/equipe` y limita la exportación a `192.168.56.0/24` con `root_squash`. Para NFSv4, define una raíz pseudo-filesystem deliberada con `fsid=0`, por ejemplo `/srv/nfs 192.168.56.0/24(ro,fsid=0,sync,root_squash)` y una exportación hija `/srv/nfs/equipe 192.168.56.0/24(rw,sync,root_squash,sec=sys)`. Comprueba la sintaxis y la ruta con el servidor instalado antes de aplicarla. Ejecuta `exportfs -rav` y `exportfs -v`; desde LNX02 monta `server:/equipe` con `vers=4`. Instala herramientas ACL NFSv4 si están disponibles. Practica `sec=krb5p` por separado, tras crear el principal `nfs/host` y proteger su keytab.

## Ejercicios de los 20 objetivos

Cada actividad enlaza con el módulo, la práctica guiada y su verificación. Adapta los comandos a la versión instalada; los ejercicios no están automatizados.

| Objetivo | Actividad | Comprobación |
|---|---|---|
| [301.1](301.html) | Arquitectura y protocolos Samba | `smbclient -L //fs01 -U aluno`; registra la versión y los servicios activos. |
| [301.2](301.html) | Configuración de Samba | Valida con `testparm -s`, recarga en el laboratorio y vuelve a probar con `smbclient`. |
| [301.3](301.html) | Mantenimiento y copias | Revisa los archivos y ensaya una restauración en una VM aislada. |
| [301.4](301.html) | Diagnóstico de Samba | Registra hipótesis, comando, resultado anonimizado y corrección. |
| [302.1](302.html) | Controlador de dominio AD | Resuelve SRV, obtiene ticket Kerberos y verifica replicación; compara SYSVOL aparte. |
| [302.2](302.html) | DNS de AD | Resuelve el registro A de prueba y consulta `samba_dnsupdate` si hace falta. |
| [302.3](302.html) | Usuarios, grupos y Kerberos | Comprueba pertenencia, UPN, SID y ticket; prueba delegación en una OU exclusiva. |
| [302.4](302.html) | Servidor miembro y Winbind | Ejecuta `net ads testjoin`, `wbinfo -t`, `wbinfo -i` y `getent passwd`. |
| [302.5](302.html) | Cuentas locales Samba | Prueba antes y después de desactivar la cuenta Samba; la cuenta Unix es independiente. |
| [303.1](303.html) | Configuración de recursos | Prueba escrituras, lecturas, denegaciones, `testparm -s` y `getfacl`. |
| [303.2](303.html) | Seguridad de archivos y ACL | Compara ACL heredadas y efectivas; prueba con una cuenta ajena. |
| [303.3](303.html) | DFS | Abre `\\fs01\dfs\equipe` desde Windows y verifica el destino. |
| [303.4](303.html) | Impresión Samba/CUPS | Envía una página y revisa cola, controladores y privilegios. |
| [304.1](304.html) | NSS/PAM/SSSD en Linux | Prueba inicios permitidos y denegados con acceso a consola; verifica tickets y home. |
| [304.2](304.html) | Clientes CIFS Linux | Comprueba lectura/escritura, desmonta y elimina credenciales de laboratorio. |
| [304.3](304.html) | Clientes Windows y GPO | Confirma que la OU esperada recibe la política; prueba recursos e impresión. |
| [305.1](305.html) | Instalación y replicación FreeIPA | Comprueba `ipactl status`, `ipa ping`, topología e identidad del cliente. |
| [305.2](305.html) | Entidades y autorización FreeIPA | Inspecciona un usuario y grupo, prueba HBAC y protege cualquier keytab. |
| [305.3](305.html) | Confianza FreeIPA y AD | Resuelve una identidad AD de prueba y verifica acceso HBAC explícito. |
| [305.4](305.html) | NFSv4, ACL y Kerberos | Comprueba `nfsstat -m`, `findmnt`, mapeo de identidad y ACL NFSv4. |

## Registro de evidencias

Para cada sesión, registra fecha real, duración, objetivo, versión, comandos sin secretos, salida anonimizada, problema y corrección. Guarda evidencias personales en un lugar privado.
