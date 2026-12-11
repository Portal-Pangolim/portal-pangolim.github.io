---
layout: default
description: "Instalação do Grafana no Rocky Linux 9, configuração do repositório e verificação inicial do serviço."
title: Instalação do Grafana no Rocky Linux 9
---

# Instalação do Grafana no Rocky Linux 9
{:.no_toc}

<div class="toc-title">Sumário</div>
* Sumário:
{:toc}

---
## Objetivo

Instalar o Grafana em um servidor Rocky Linux 9 para criação de dashboards e visualização de métricas.

---

## Ambiente

* Sistema Operacional: Rocky Linux 9
* Grafana: 13.x
* Porta padrão: 3000/TCP

---

## Adicionando o repositório oficial

Criar o arquivo de repositório:

```bash
cat > /etc/yum.repos.d/grafana.repo << 'EOF'
[grafana]
name=grafana
baseurl=https://rpm.grafana.com
repo_gpgcheck=1
enabled=1
gpgcheck=1
gpgkey=https://rpm.grafana.com/gpg.key
sslverify=1
sslcacert=/etc/pki/tls/certs/ca-bundle.crt
EOF
```

Validar o repositório:

```bash
dnf repolist | grep grafana
```

Saída esperada:

```text
grafana              grafana
```

---

## Instalando o Grafana

Instalar o pacote:

```bash
dnf install grafana -y
```

Verificar a versão:

```bash
grafana-server -v
```

Exemplo:

```text
Version 13.0.2
```

---

## Habilitando o serviço

Iniciar o Grafana e configurar inicialização automática:

```bash
systemctl enable --now grafana-server
```

Verificar o status:

```bash
systemctl status grafana-server
```

Ou:

```bash
systemctl is-active grafana-server
```

Saída esperada:

```text
active
```

---

## Verificando a porta de escuta

O Grafana utiliza a porta TCP 3000 por padrão.

Verificar:

```bash
ss -tlnp | grep 3000
```

Exemplo:

```text
LISTEN 0 4096 *:3000 *:*
```

---

## Configurando o Firewall

O valor vazio de `http_addr` faz o Grafana escutar em todas as interfaces (`0.0.0.0`). Se a implantação deve escutar em apenas uma interface, configure `http_addr` conforme a topologia; consulte a [documentação oficial de configuração do Grafana](https://grafana.com/docs/grafana/latest/setup-grafana/configure-grafana/). Mesmo com essa restrição, limite a origem permitida no firewall.

Verifique se o Firewalld está ativo e qual zona está associada à interface de entrada do servidor:

```bash
systemctl is-active firewalld
firewall-cmd --get-active-zones
```

Use a zona dessa interface e substitua a rede de exemplo `198.51.100.0/24` pela rede de administração autorizada ou pelo endereço do proxy reverso. O bloco `198.51.100.0/24` é reservado para documentação. Se TCP/3000 já estiver liberada como porta ampla na configuração permanente, confirme a regra e remova-a antes de adicionar a regra restrita:

```bash
ZONE="public" # Substitua pela zona da interface de entrada.
ADMIN_CIDR="198.51.100.0/24" # Substitua pela rede autorizada.
if firewall-cmd --zone="$ZONE" --permanent --query-port=3000/tcp >/dev/null; then
  firewall-cmd --zone="$ZONE" --permanent --remove-port=3000/tcp
fi
```

Crie e valide a regra de entrada restrita:

```bash
RULE="rule family=\"ipv4\" source address=\"$ADMIN_CIDR\" port port=\"3000\" protocol=\"tcp\" accept"
firewall-cmd --zone="$ZONE" --permanent --add-rich-rule="$RULE"
firewall-cmd --reload
firewall-cmd --zone="$ZONE" --query-rich-rule="$RULE"
```

A última consulta deve retornar `yes`. A regra rica vincula a porta TCP/3000 à origem autorizada e à zona indicada; não use `--add-port=3000/tcp` para expor o serviço a todas as origens da zona. Consulte a [documentação do Firewalld sobre `firewall-cmd`](https://firewalld.org/documentation/man-pages/firewall-cmd.html) e a [sintaxe de regras ricas](https://firewalld.org/documentation/man-pages/firewalld.richlanguage.html).

---

## Obtendo o IP do servidor

```bash
hostname -I
```

Ou:

```bash
ip -4 addr show
```

Exemplo:

```text
192.0.2.10
```

---

## Acessando o Grafana

Abrir no navegador:

```text
http://IP_DO_SERVIDOR:3000
```

Exemplo:

```text
http://192.0.2.10:3000
```

---

## Credenciais padrão

Primeiro acesso:

```text
Usuário: admin
Senha: admin
```

Após o login, o Grafana solicitará a alteração da senha.

---

## Comandos úteis

### Verificar status
{:.no_toc}
```bash
systemctl status grafana-server
```

### Reiniciar serviço
{:.no_toc}
```bash
systemctl restart grafana-server
```

### Parar serviço
{:.no_toc}
```bash
systemctl stop grafana-server
```

### Iniciar serviço
{:.no_toc}
```bash
systemctl start grafana-server
```

### Ver logs
{:.no_toc}
```bash
journalctl -u grafana-server -f
```

---

## Troubleshooting

### Serviço não inicia
{:.no_toc}
Verificar logs:

```bash
journalctl -xeu grafana-server
```

---

### Porta 3000 não responde
{:.no_toc}
Verificar escuta:

```bash
ss -tlnp | grep 3000
```

Verificar firewall:

```bash
ZONE="public" # Substitua pela zona da interface de entrada do Grafana.
firewall-cmd --zone="$ZONE" --list-ports
firewall-cmd --zone="$ZONE" --list-rich-rules
```

`--list-ports` não exibe regras ricas; confira as duas saídas para localizar uma abertura ampla e a regra de origem restrita.

---

### Acesso recusado pelo navegador
{:.no_toc}
Verificar se o serviço está ativo:

```bash
systemctl is-active grafana-server
```

Verificar conectividade de rede:

```bash
ping IP_DO_SERVIDOR
```

---

## Resultado esperado

Ao final da instalação, o Grafana estará acessível na porta 3000 somente a partir da rede de administração autorizada ou do proxy reverso configurado:

```text
http://IP_DO_SERVIDOR:3000
```

Pronto para integração com Zabbix, Prometheus, InfluxDB, PostgreSQL, MySQL e outras fontes de dados.
