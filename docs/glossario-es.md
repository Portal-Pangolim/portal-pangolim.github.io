# Glosario portugués–español

| Portugués | Español neutro | Criterio de uso |
|---|---|---|
| nó de controle | nodo de control | Ansible; host desde el que se ejecutan las tareas. |
| nó gerenciado | nodo administrado | Ansible; host gestionado por el nodo de control. |
| inventário | inventario | Ansible; no traducir nombres de grupos o variables. |
| playbook | playbook | Conservar el término técnico de Ansible. |
| interface de linha de comando | interfaz de línea de comandos (CLI) | Usar CLI después de la primera mención. |
| registro de imagens | registro de imágenes | Servicio que almacena repositorios de imágenes. |
| repositório de imagens | repositorio de imágenes | Conjunto de imágenes dentro de un registro. |
| contêiner | contenedor | Docker; preservar los nombres de comandos. |
| imagem de contêiner | imagen de contenedor | Docker; no confundir con un contenedor en ejecución. |
| volume | volumen | Docker; almacenamiento persistente. |
| solução de problemas | solución de problemas | Usar como equivalente de troubleshooting. |
| imagem Docker | imagen de Docker | Denominación general; no cambiar `docker image` ni los comandos. |
| tag de imagem | etiqueta de imagen | Tag asignado a una imagen; traducir la prosa y conservar los valores de ejemplo. |
| registry privado de imagens | registro privado de imágenes | Mantener `registry` cuando forme parte de un nombre de producto o comando. |
| build de imagem | construcción de imagen | En prosa se puede usar “construir una imagen”; conservar `docker build` como comando. |
| rede Docker | red Docker | Comunicación entre contenedores. |
| autenticação | autenticación | Conservar los comandos y métodos concretos. |
| implantação (deploy) | despliegue | Acción de publicar una aplicación o cambio. |
| reversão (rollback) | reversión | Volver a una versión anterior; no traducir nombres de comandos. |
| segredo (credencial) | secreto (credencial) | Valores sensibles que no deben aparecer en registros o repositorios. |
| versão | versión | Para versiones de CLI y despliegues. |
| integração contínua | integración continua (CI) | Conservar la sigla CI en títulos y referencias técnicas. |
| entrega contínua | entrega continua (CD) | Distinguir de despliegue continuo cuando el contexto los separa. |
| pipeline | pipeline | Término común en CI/CD; no traducir nombres de claves o variables. |
| artefato de compilação | artefacto de compilación | Resultado versionado de una etapa de compilación. |
| compilação | compilación | Proceso de build; mantener los comandos `build` literales. |
| implantação contínua | despliegue continuo | Mantener la distinción entre entrega y despliegue. |
| fato do Ansible (fact) | dato de Ansible (fact) | No traducir `ansible_facts` ni los nombres de variables. |
| precedência de variáveis | precedencia de variables | Orden de aplicación de variables de Ansible. |
| template Jinja2 | plantilla Jinja2 | Conservar las expresiones y variables dentro del template. |
| compartilhamento NFS | recurso compartido NFS | Mantener la diferencia entre el recurso exportado y la acción de compartir. |
| exportação NFS | exportación NFS | Término usado para la ruta publicada por el servidor. |
| montagem | montaje | NFS; conservar `mount` y `umount` como comandos. |
| ponto de montagem | punto de montaje | Directorio local donde se monta el recurso compartido. |
| mapeamento de identidade | mapeo de identidad | NFS; mantener UID/GID y nombres de herramientas. |
| identidade anônima | identidad anónima | No confundirla con el usuario autorizado del servidor. |
| permissão de escrita | permiso de escritura | NFS; distinguir la opción `rw` de los permisos del sistema de archivos. |
| diretório exportado | directorio exportado | Ruta publicada por una exportación NFS. |
| resolução de problemas | solución de problemas | Alternativa natural a troubleshooting en títulos y prosa. |
| monitoramento | monitorización | Usar de forma consistente en instrucciones y metadatos. |
| coleta de métricas | recopilación de métricas | Distinguir del proceso de consulta de cada agente. |
| coletor | colector | Componente que obtiene datos y actualiza la caché local. |
| item do Zabbix | ítem de Zabbix | Elemento configurable; conservar el nombre exacto de las claves. |
| host do Zabbix | host de Zabbix | Objeto administrado en Zabbix; conservar `Hostname` como parámetro. |
| monitoramento passivo | monitorización pasiva | Distinguir de las comprobaciones activas del agente. |
| cache | caché | Valor almacenado localmente; respetar los nombres de archivos y variables. |
| limite operacional | límite operativo | Definido con el equipo responsable, no arbitrariamente. |
| validação DNSSEC | validación DNSSEC | Mantener DNSSEC como nombre de la extensión de seguridad. |
| resolução de nomes | resolución de nombres | Redes; distinguirla de la consulta a un servidor DNS. |
| nome curto | nombre corto | Nombre de host sin dominio completo; no asumir que se resuelve por mDNS. |
| chave pública | clave pública | SSH; preservar el contenido y los comandos de instalación. |
| chave privada | clave privada | SSH; nunca incluir credenciales reales en ejemplos. |
| certificado autoassinado | certificado autofirmado | TLS/SSL; distinguirlo de uno emitido por una CA. |
| autoridade certificadora (AC) | autoridad certificadora (CA) | Conservar el nombre y la sigla usados por cada herramienta. |
| relatório de homologação | informe de validación | Documento de resultados de pruebas; no confundir con aprobación de producción. |
| cluster Nutanix | clúster Nutanix | Conservar el nombre del producto y diferenciarlo del sitio Prism Central. |
| máquina virtual (VM) | máquina virtual (VM) | Mantener VM en referencias técnicas y nombres de producto. |
| hiperconvergência | hiperconvergencia | Arquitectura de cómputo, almacenamiento y red integrados. |
| vDisk | vDisk | Mantener el nombre de producto usado por Nutanix. |
| máquina virtual de control (CVM) | máquina virtual de control (CVM) | Conservar CVM y distinguirla de una VM de aplicación. |
| contêiner de armazenamento | contenedor de almacenamiento | Nutanix; distinguir este objeto del contenedor de aplicaciones. |
| folha de estilo em cascata (CSS) | hoja de estilos en cascada (CSS) | Expandir la sigla en la primera mención; conservar CSS. |
| seletor CSS | selector CSS | No traducir nombres de propiedades, selectores ni valores de código. |
| cascata CSS | cascada CSS | Prioridad y resolución de declaraciones en CSS. |
| formulário HTML | formulario HTML | Conservar atributos y valores de ejemplo. |
| rótulo (HTML) | etiqueta (HTML) | Elemento `label`; diferenciar del texto visible de la etiqueta. |
| atributo HTML | atributo HTML | Mantener intactos los nombres exactos de atributos. |
| registro COBOL | registro COBOL | Grupo de datos que representa una estructura de registros; no confundir con un archivo. |
| arquivo sequencial | archivo secuencial | COBOL; mantener las cláusulas y nombres de archivos del código. |
| cláusula VALUE | cláusula VALUE | COBOL; conservar el nombre de la cláusula tal como aparece en el código. |
| item de grupo | elemento de grupo | COBOL; distinguirlo de un elemento elemental. |
| item elementar | elemento elemental | COBOL; campo que no se subdivide en elementos subordinados. |
| ponto decimal | punto decimal | COBOL; distinguirlo de los símbolos de inserción en una cláusula PICTURE. |
| vírgula de inserção | coma de inserción | COBOL; conservar los símbolos de la cláusula PICTURE. |
| encaminhamento DNS | reenvío DNS | Proceso de remitir consultas a otro servidor DNS; no traducir las claves de configuración de BIND. |
| forwarder | reenviador | DNS; puede indicarse el término inglés en la primera mención cuando coincida con la interfaz. |
| zona DNS | zona DNS | Mantener los nombres de zonas y archivos de configuración. |
| registro DNS | registro DNS | Distinguir del registro de actividad o log del sistema. |
| descoberta de hosts | descubrimiento de hosts | Nmap; mantener el alcance autorizado y distinguirlo del análisis de puertos. |
| varredura de portas | análisis de puertos | Nmap; usar de forma consistente en instrucciones y nombres de secciones. |
| estado de porta | estado de puerto | Conservar los estados literales de Nmap (`open`, `closed`, `filtered`, etc.). |
| linha de base | línea base | Comparación de referencia para validar cambios y correcciones. |
| crase | acento grave / comilla invertida | Carácter de delimitación de código en línea y de bloques cercados; elegir la forma según el contexto. |
| código inline | código en línea | Fragmento corto de código integrado en una frase o celda. |
| bloco de código cercado | bloque de código cercado | Bloque Markdown delimitado por cercas de acentos graves o tildes. |
| linha separadora (tabela Markdown) | fila separadora (tabla Markdown) | Separa el encabezado de las filas de datos. |
| servidor autoritativo | servidor autoritativo | DNS; responder autoritativo del dominio, no confundir con un reenviador. |
| DNS dividido | DNS dividido | Configuración que ofrece respuestas distintas según el origen de la consulta. |
| lista de controle de acesso (ACL) | lista de control de acceso (ACL) | Squid; conservar ACL en directivas y ejemplos de configuración. |
| proxy de cache | proxy de caché | Squid; mantener `cache_dir`, tamaños y rutas exactamente como aparecen en el código. |
| locale | configuración regional (locale) | WildFly; conservar `LANG` y las variables `LC_*` sin cambios. |
| heap de Java | heap de Java | Mantener el término de la JVM; no confundir el heap con la pila de llamadas. |
| trilha de auditoria | pista de auditoría | CITSmart; conservar sin cambios los nombres exactos de las opciones del producto. |

| pilha de protocolos | pila de protocolos | TCP/IP; conjunto ordenado de capas y protocolos. |
| endereço IP | dirección IP | Mantener IPv4 e IPv6, direcciones y prefijos CIDR exactamente. |
| máscara de sub-rede | máscara de subred | Determina qué bits identifican la red y el host. |
| sub-rede | subred | Segmento lógico identificado por una dirección y su prefijo. |
| gateway padrão | puerta de enlace predeterminada | Router usado para alcanzar destinos fuera de la subred local. |
| broadcast | difusión (broadcast) | Transmisión a todos los hosts de la subred; conservar `broadcast` en campos o nombres literales. |
| encapsulamento | encapsulamiento | Envoltura de datos con la información de control de cada capa. |
| desencapsulamento | desencapsulamiento | Retirada de la información de control al recibir datos en cada capa. |
| roteamento | enrutamiento | Selección del camino que siguen los paquetes entre redes. |
| rota padrão | ruta predeterminada | Ruta usada cuando no hay una ruta más específica. |
| unidade de dados de protocolo (PDU) | unidad de datos de protocolo (PDU) | Nombre de los datos transportados en una capa concreta. |
| endereço MAC | dirección MAC | Identificador de capa de enlace; conservar la dirección y su formato. |
| quadro Ethernet | trama Ethernet | Unidad de datos de la capa de enlace Ethernet. |
| VLAN | VLAN | Red de área local virtual; preservar VLAN y los ID numéricos. |
| MTU | MTU | Unidad máxima de transmisión; conservar valores y unidades del ejemplo. |
