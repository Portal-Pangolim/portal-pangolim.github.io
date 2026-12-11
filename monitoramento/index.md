---
layout: default
title: Monitoramento
description: Zabbix, Grafana, métricas, alertas e observabilidade.
---

<h1 class="page-title">
  <svg class="title-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>
  </svg>
  Monitoramento
</h1>

---

## Introdução

Monitoramento é a prática de coletar métricas, gerar alertas e visualizar o estado da infraestrutura para detectar problemas antes que afetem os usuários.

Esta seção apresenta a instalação do Zabbix e o uso do Grafana para visualização.

---

## Conteúdo

Comece pela coleta de métricas com o Zabbix e depois explore a visualização no Grafana.

### Zabbix

<div class="wiki-topic-list">

  <a class="wiki-topic" href="{{ 'monitoramento/instalacao-zabbix-server.html' | relative_url }}">
    <span class="wiki-topic-title">Instalação do Zabbix Server</span>
    <span class="wiki-topic-description">Instalação e configuração inicial do servidor Zabbix.</span>
  </a>

  <a class="wiki-topic" href="{{ 'monitoramento/instalacao-zabbix-agent-linux.html' | relative_url }}">
    <span class="wiki-topic-title">Instalação do Zabbix Agent Linux</span>
    <span class="wiki-topic-description">Instalação e configuração do Zabbix Agent em um host Linux monitorado.</span>
  </a>

  <a class="wiki-topic" href="{{ 'monitoramento/instalacao-zabbix-agent-windows.html' | relative_url }}">
    <span class="wiki-topic-title">Instalação do Zabbix Agent Windows</span>
    <span class="wiki-topic-description">Instalação e configuração inicial do Zabbix Agent no Windows.</span>
  </a>

  <a class="wiki-topic" href="{{ 'monitoramento/zabbix/hsc-mailinspector.html' | relative_url }}">
    <span class="wiki-topic-title">HSC MailInspector</span>
    <span class="wiki-topic-description">Monitoramento com Zabbix Agent 2; cadastro dos itens e homologação no Zabbix Web pendentes.</span>
  </a>

</div>

### Visualização

<div class="wiki-topic-list">

  <a class="wiki-topic" href="{{ 'monitoramento/grafana.html' | relative_url }}">
    <span class="wiki-topic-title">Grafana</span>
    <span class="wiki-topic-description">Dashboards e visualização de métricas.</span>
  </a>

</div>

---

> Esta seção reúne conceitos, instalações e procedimentos relacionados a monitoramento.
