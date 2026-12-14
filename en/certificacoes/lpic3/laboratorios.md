---
layout: "default"
title: "LPIC-3 — Isolated lab environment"
description: "Isolated Samba AD, FreeIPA, Windows, Linux, CIFS, and NFSv4 lab procedures for LPIC-3."
lang: "en"
translation_of: "/certificacoes/lpic3/laboratorios.html"
---

# Pangolim Mixed Environments lab

[Track overview](./) · [Study plan](plano.html)

Use disposable VMs on a host-only `192.168.56.0/24` network, disconnected from company networks. A separate NAT interface may be used for package updates, but do not forward AD/SMB/NFS services. Hostnames and addresses below are fictitious. Use lab-only passwords, backups, and console access. Do not restore snapshots of active DCs outside a supported procedure. These guides are not executed by the website build.

| VM | Address | Suggested system | Starting RAM |
|---|---|---|---:|
| DC01 | 192.168.56.10 | Debian 12/13 | 2 GB |
| DC02 | 192.168.56.11 | Debian 12/13 | 2 GB |
| FS01 | 192.168.56.20 | Debian 12/13 | 1 GB |
| WIN01 | 192.168.56.30 | Windows Pro | 4 GB |
| LNX01 | 192.168.56.40 | Debian | 1 GB |
| IPA01 | 192.168.56.50 | Supported Rocky Linux | 4 GB |
| LNX02 | 192.168.56.60 | Rocky Linux | 1 GB |

AD: `ad.pangolim.test`, realm `AD.PANGOLIM.TEST`. IPA: `ipa.pangolim.test`, realm `IPA.PANGOLIM.TEST`. Start only the VMs needed for an exercise. FreeIPA may need more memory depending on release.

```mermaid
graph TD
  DC01[DC01 Samba AD] <--> DC02[DC02 Samba AD]
  FS01[FS01 Member Server] --> DC01
  WIN01[WIN01] --> DC01
  LNX01[LNX01] --> DC01
  IPA01[IPA01 FreeIPA] --> LNX02[LNX02]
  IPA01 -. cross-forest trust .-> DC01
```

## Preflight

- Configure static addresses, FQDN hostnames, DNS, time, and name resolution; check `hostname -f`, `ip -br a`, `timedatectl`, and `getent hosts`.
- Take a snapshot before changes to VMs that are not domain controllers. For active DCs, use a supported domain backup.
- On Debian, refresh packages with `apt update`; install only the packages named for the lab. On Rocky, use `dnf` and verify repositories and release.
- Use only fictitious lab accounts. Never paste secrets, keytabs, database dumps, or unsanitized logs into the public repository.

## LAB-01 — Standalone Samba file share

On a new FS01 VM as root:

```bash
apt install samba smbclient acl
groupadd equipe
useradd -m -G equipe student
smbpasswd -a student
install -d -o root -g equipe -m 2770 /srv/samba/equipe
cp -a /etc/samba/smb.conf /etc/samba/smb.conf.lab-backup
```

Edit the existing `smb.conf`; do not duplicate `[global]` or the share name.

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
smbclient //localhost/equipe -U student -c ls
```

Test a fictitious upload and denial for another lab account. For rollback, restore `smb.conf.lab-backup` and restart `smbd`; inspect the target before removing any data.

## LAB-04 — Provision a Samba AD domain

Use only a new DC01 with no existing domain. Set FQDN `dc01.ad.pangolim.test`, DNS, and time first. Install `samba-ad-dc`, `krb5-user`, `winbind`, and `dnsutils` as available for the Debian release. Stop standalone services and preserve existing configuration before provisioning.

```bash
systemctl stop smbd nmbd winbind
mv /etc/samba/smb.conf /etc/samba/smb.conf.pre-ad
samba-tool domain provision --use-rfc2307 --interactive
```

Enter realm `AD.PANGOLIM.TEST`, domain `PANGOLIM`, role `dc`, DNS `SAMBA_INTERNAL`, a suitable lab forwarder, and a unique lab-only password. Review the generated `/etc/krb5.conf`; point the VM DNS resolver at the DC. Disable standalone services and enable `samba-ad-dc` as required by the distribution.

```bash
systemctl disable smbd nmbd winbind
systemctl enable --now samba-ad-dc
dig @192.168.56.10 _ldap._tcp.ad.pangolim.test SRV
kinit Administrator@AD.PANGOLIM.TEST
klist
samba-tool domain level show
```

Check service status before adding other hosts. If provisioning fails, inspect logs and the Samba documentation; on a disposable VM, rebuild from a clean image.

## LAB-05 — FreeIPA client and NFSv4

Use a dedicated supported Rocky Linux IPA01 and LNX02 on the isolated network. Configure stable FQDN and forward/reverse DNS before installation. Review `ipa-server-install --help`; an example interactive setup is `ipa-server-install --setup-dns --realm=IPA.PANGOLIM.TEST --domain=ipa.pangolim.test`. Do not reuse an AD identity or production password. Enroll LNX02 with `ipa-client-install --mkhomedir` and verify `ipactl status`, `kinit admin`, and `ipa ping`.

On a dedicated Linux NFS server, create `/srv/nfs/equipe` and restrict the export to `192.168.56.0/24` with `root_squash`. For NFSv4, define a deliberate pseudo-root with `fsid=0`, for example `/srv/nfs 192.168.56.0/24(ro,fsid=0,sync,root_squash)` and a child export `/srv/nfs/equipe 192.168.56.0/24(rw,sync,root_squash,sec=sys)`. Confirm syntax and path behavior with the installed NFS server before applying. Use `exportfs -rav`, `exportfs -v`, and mount the child path as `server:/equipe` with `vers=4` from LNX02. Install NFSv4 ACL tools if available and compare effective ACLs. Treat the Kerberos `sec=krb5p` stage as a separate exercise after creating and protecting the `nfs/host` service principal and keytab.

## Exercises for all 20 objectives

Each activity points to the related module, guided practice, and verification. The commands below are examples to adapt to the installed version; the exercises are not automated.

| Objective | Activity | Check |
|---|---|---|
| [301.1](301.html) | Samba architecture and protocols | `smbclient -L //fs01 -U student`; record version and active services. |
| [301.2](301.html) | Samba configuration | Validate with `testparm -s`, reload in the lab, and retest with `smbclient`. |
| [301.3](301.html) | Maintenance and backup | Review backup files and rehearse restore in an isolated VM. |
| [301.4](301.html) | Samba troubleshooting | Record hypothesis, command, sanitized result, and correction. |
| [302.1](302.html) | AD domain controller | Resolve SRV records, get a Kerberos ticket, and verify replication; compare SYSVOL separately. |
| [302.2](302.html) | AD DNS | Resolve the test A record and inspect `samba_dnsupdate` if needed. |
| [302.3](302.html) | Users, groups, and Kerberos | Verify group membership, UPN, SID, and ticket; test delegation in a dedicated OU. |
| [302.4](302.html) | Member server and Winbind | Run `net ads testjoin`, `wbinfo -t`, `wbinfo -i`, and `getent passwd`. |
| [302.5](302.html) | Local Samba accounts | Test a share before and after disabling the Samba account; note that the Unix account is separate. |
| [303.1](303.html) | Share configuration | Test authorized writes, reads, denials, `testparm -s`, and `getfacl`. |
| [303.2](303.html) | File security and ACLs | Compare inherited and effective ACLs; test an unrelated account. |
| [303.3](303.html) | DFS | Follow `\\fs01\dfs\equipe` from Windows and verify target access. |
| [303.4](303.html) | Samba/CUPS printing | Submit a test page; review spool, driver, and print-operator permissions. |
| [304.1](304.html) | Linux NSS/PAM/SSSD authentication | Test an allowed and denied login with console access; check Kerberos tickets and home creation. |
| [304.2](304.html) | Linux CIFS clients | Check read/write, unmount, and remove lab credentials; plan fstab options for the host. |
| [304.3](304.html) | Windows clients and GPO | Confirm the intended OU receives policy; test mapping, file access, and printing. |
| [305.1](305.html) | FreeIPA installation and replication | Check `ipactl status`, `ipa ping`, topology, and client identity lookup. |
| [305.2](305.html) | FreeIPA entities and authorization | Inspect a lab user and group, test HBAC, and protect any keytab. |
| [305.3](305.html) | FreeIPA and AD trust | Resolve a test AD identity over the trust and verify explicit HBAC access. |
| [305.4](305.html) | NFSv4, ACLs, and Kerberos | Inspect `nfsstat -m`, `findmnt`, identity mapping, and NFSv4 ACL behavior. |

## Evidence log

For each session, record the real date, time spent, objective, version, commands without secrets, sanitized output, issue, and correction. Keep personal evidence in a private location.
