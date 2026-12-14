---
layout: "default"
title: "LPIC-3 — Laboratório corporativo"
description: "Topologia isolada, configuração inicial e vinte exercícios de Samba, AD, FreeIPA e NFS."
---

# Laboratório Pangolim Mixed Environments

[Voltar](./) · [Plano](plano.html)

Use VMs descartáveis em rede host-only 192.168.56.0/24, sem ligação com a rede da empresa. Separe uma interface NAT somente para atualizar pacotes, sem encaminhar serviços AD/SMB/NFS. FQDNs e endereços abaixo são fictícios. Use senhas únicas de laboratório, backup e console. Não restaure snapshots de DCs ativos sem procedimento suportado.

| VM | Endereço | Sistema sugerido | RAM inicial |
|---|---|---|---|
| DC01 | 192.168.56.10 | Debian 12/13 | 2 GB |
| DC02 | 192.168.56.11 | Debian 12/13 | 2 GB |
| FS01 | 192.168.56.20 | Debian 12/13 | 1 GB |
| WIN01 | 192.168.56.30 | Windows Pro | 4 GB |
| LNX01 | 192.168.56.40 | Debian | 1 GB |
| IPA01 | 192.168.56.50 | Rocky Linux compatível | 4 GB |
| LNX02 | 192.168.56.60 | Rocky Linux | 1 GB |

AD: ad.pangolim.test, realm AD.PANGOLIM.TEST; IPA: ipa.pangolim.test, realm IPA.PANGOLIM.TEST. Ligue apenas as VMs necessárias por exercício. FreeIPA pode exigir mais memória conforme versão.

```mermaid
graph TD
  DC01[DC01 Samba AD] <--> DC02[DC02 Samba AD]
  FS01[FS01 Member Server] --> DC01
  WIN01[WIN01] --> DC01
  LNX01[LNX01] --> DC01
  IPA01[IPA01 FreeIPA] --> LNX02[LNX02]
  IPA01 -. cross-forest trust .-> DC01
```

## Pré-voo

- Configure IPs estáticos, hostname FQDN, DNS, relógio e resolução; valide com `hostname -f`, `ip -br a`, `timedatectl`, `getent hosts`.
- Crie snapshot antes de cada mudança em VMs que ainda não participam de domínio; para DCs ativos utilize backup suportado.
- Em Debian: `sudo apt update`; instale pacotes explicitados em cada laboratório. Em Rocky: use dnf e verifique versão e repositórios.

## LAB-01 — Samba standalone completo

Em FS01, como root na VM nova, execute:

```bash
apt install samba smbclient acl
groupadd equipe
useradd -m -G equipe aluno
smbpasswd -a aluno
install -d -o root -g equipe -m 2770 /srv/samba/equipe
cp -a /etc/samba/smb.conf /etc/samba/smb.conf.lab-backup
```

Edite o smb.conf existente, sem duplicar [global] ou o nome da seção.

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

Teste upload de arquivo fictício e negação de outra conta. Para rollback, restaure smb.conf.lab-backup e reinicie smbd; não apague dados sem verificar.

## LAB-04 — provisionamento de AD

Somente DC01 novo, sem domínio existente. Configure FQDN dc01.ad.pangolim.test e DNS/horário. Instale pacotes `samba-ad-dc`, `krb5-user`, `winbind`, `dnsutils` conforme versão Debian. Pare serviços standalone e preserve smb.conf existente antes do provisionamento.

```bash
systemctl stop smbd nmbd winbind
mv /etc/samba/smb.conf /etc/samba/smb.conf.pre-ad
samba-tool domain provision --use-rfc2307 --interactive
```

Responda realm AD.PANGOLIM.TEST, domínio PANGOLIM, role dc, DNS SAMBA_INTERNAL, forwarder adequado ao laboratório e senha forte. Ajuste /etc/krb5.conf de acordo com arquivo gerado e DNS local apontando ao DC. Desabilite serviços standalone e habilite samba-ad-dc conforme distribuição.

```bash
systemctl disable smbd nmbd winbind
systemctl enable --now samba-ad-dc
dig @192.168.56.10 _ldap._tcp.ad.pangolim.test SRV
kinit Administrator@AD.PANGOLIM.TEST
klist
samba-tool domain level show
```

Valide status antes de adicionar outros hosts. Se falhar, consulte os logs e a documentação Samba; em VM nova, recomece com imagem limpa.

## LAB-05 — cliente FreeIPA e NFSv4

Use IPA01 e LNX02 dedicados, com Rocky Linux compatível, na rede isolada. Configure FQDN estável e DNS direto/reverso antes da instalação. Consulte `ipa-server-install --help`; um exemplo interativo é `ipa-server-install --setup-dns --realm=IPA.PANGOLIM.TEST --domain=ipa.pangolim.test`. Não reutilize identidades do AD ou senhas de produção. Inscreva LNX02 com `ipa-client-install --mkhomedir` e confira `ipactl status`, `kinit admin` e `ipa ping`.

Em um servidor Linux NFS dedicado, crie `/srv/nfs/equipe` e restrinja a exportação a `192.168.56.0/24` com `root_squash`. Para NFSv4, defina uma pseudo-raiz deliberada com `fsid=0`, por exemplo `/srv/nfs 192.168.56.0/24(ro,fsid=0,sync,root_squash)`, e uma exportação filha `/srv/nfs/equipe 192.168.56.0/24(rw,sync,root_squash,sec=sys)`. Confirme sintaxe e caminhos na versão do servidor NFS antes de aplicar. Use `exportfs -rav`, `exportfs -v` e monte em LNX02 como `servidor:/equipe` com `vers=4`. Instale ferramentas de ACL NFSv4 se disponíveis e compare permissões efetivas. Trate a etapa Kerberos `sec=krb5p` como exercício separado, depois de criar e proteger o principal de serviço `nfs/host` e seu keytab.

## Exercícios dos 20 objetivos

Cada linha aponta para a prática, verificação e troubleshooting no módulo correspondente. Não se trata de uma automação executada.

| Objetivo | Atividade | Validação |
|---|---|---|
| [301.1](301.html) | Arquitetura e protocolos Samba | `smbclient -L //fs01 -U aluno`; registre a versão e os serviços ativos. |
| [301.2](301.html) | Configuração do Samba | `testparm -s` sem erros; recarregue via `smbcontrol all reload-config` e teste acesso com smbclient. |
| [301.3](301.html) | Manutenção e backup | Liste arquivos do backup; faça restauração em VM isolada conforme `samba-tool domain backup restore --help`; nunca na rede do domínio original. |
| [301.4](301.html) | Troubleshooting Samba | Produza um relatório com hipótese, comando, resultado e correção; restabeleça log level normal. |
| [302.1](302.html) | Controlador de domínio AD | Resolva SRV, obtenha ticket Kerberos e valide replicação de um usuário de teste. Compare SYSVOL nos dois DCs; planeje replicação controlada com rsync/robocopy e preservação de ACLs. |
| [302.2](302.html) | DNS do Active Directory | `host teste.ad.pangolim.test 192.168.56.10`; confira `samba_dnsupdate --verbose` se necessário. |
| [302.3](302.html) | Usuários, grupos e Kerberos | Valide associação do grupo, UPN, SID e ticket. Simule delegação em OU exclusiva via RSAT, com usuário sem privilégio global. |
| [302.4](302.html) | Servidor membro e Winbind | `net ads testjoin`, `wbinfo -t`, `wbinfo -i "PANGOLIM\aluno"`, `getent passwd "PANGOLIM\aluno"`. |
| [302.5](302.html) | Contas locais Samba | Teste com smbclient antes e após desativar a conta; Linux local não necessariamente fica desativado. |
| [303.1](303.html) | Configuração de compartilhamentos | Teste escrita autorizada, leitura e negação; documente `testparm -s`, `getfacl` e resultado de cada conta. |
| [303.2](303.html) | Segurança de arquivos e ACL | Crie arquivo/subdiretório, compare ACL herdada e efetiva, teste usuário não autorizado. |
| [303.3](303.html) | DFS | Acesse `\\fs01\dfs\equipe` de Windows; confirme que o destino é o share esperado. |
| [303.4](303.html) | Impressão Samba/CUPS | Envie página de teste, acompanhe fila e logs; revise permissões de spool e [print$], drivers x64 e SePrintOperatorPrivilege. |
| [304.1](304.html) | Autenticação Linux NSS/PAM/SSSD | Teste login permitido e negado mantendo console administrativo; `kinit`, `klist`, `kdestroy`; confirme home criado pela política. |
| [304.2](304.html) | Clientes Linux CIFS | Teste leitura/escrita conforme conta, desmonte e remova credenciais de teste. Se persistir em fstab use `_netdev,nofail,x-systemd.automount` conforme ambiente. |
| [304.3](304.html) | Clientes Windows e GPO | Verifique política aplicada à OU correta; teste mapeamento, compartilhamento e impressão conforme grupo. |
| [305.1](305.html) | Instalação e replicação FreeIPA | `ipactl status`, `kinit admin`, `ipa ping`, `ipa topologysegment-find domain`, `id usuario` no cliente após criação. |
| [305.2](305.html) | Entidades e autorização FreeIPA | Confira `ipa user-show aluno`, `id aluno`, ticket e decisão HBAC; consulte `ipa-getkeytab --help` e proteja arquivo de chaves. |
| [305.3](305.html) | Trust FreeIPA e AD | Teste resolução de identidade AD via `id aluno@ad.pangolim.test` no cliente IPA e acesso via HBAC explícita; documente sentido do trust. |
| [305.4](305.html) | NFSv4, ACL e Kerberos | `nfsstat -m`, `findmnt`, `id`, `klist`; compare leitura/escrita e teste ACL com `nfs4_getfacl`/`nfs4_setfacl` quando suportado. |

## Registro de evidência

Para cada sessão, guarde data real, tempo, objetivo, versão, comandos sem segredos, saída sanitizada, falha encontrada e correção. Anote a origem da documentação e mantenha evidências pessoais em repositório privado.

