# Case Técnico MarTech DP6 — Implementação via GTM

Implementação do case técnico MarTech da DP6 utilizando Google Tag Manager, Google Analytics 4 e eventos enviados por meio do `dataLayer`.

Esta é uma implementação alternativa à versão realizada diretamente com `gtag.js`. Nesta versão, o JavaScript é responsável por identificar as interações e enviar os dados para o `dataLayer`; o GTM lê essas informações e dispara as tags de evento do GA4.

## Tecnologias utilizadas

- HTML5
- CSS3
- JavaScript
- Google Tag Manager
- Google Analytics 4
- Git e GitHub
- GitHub Pages

## Identificadores

- Container GTM: `GTM-PJW2MQW6`
- ID de métricas GA4: `G-096NHNN8Q2`

## Arquitetura da implementação

O fluxo de medição utilizado foi:

```text
Interação do usuário
        ↓
JavaScript identifica a interação
        ↓
Evento enviado ao dataLayer
        ↓
Acionador personalizado do GTM
        ↓
Tag de evento do GA4
        ↓
Requisição collect?v=2
```

O arquivo `js/tagueamento.js` não utiliza chamadas diretas a `gtag()`. Todas as interações personalizadas são enviadas primeiro para o `dataLayer`.

## Eventos implementados

| Página | Interação | Evento GA4 |
|---|---|---|
| Todas | Visualização de página | `page_view` |
| Todas | Clique em Entre em Contato | `click` |
| Todas | Clique em Download PDF | `file_download` |
| Análise | Clique no card Lorem | `click` |
| Análise | Clique no card Ipsum | `click` |
| Análise | Clique no card Dolor | `click` |
| Sobre | Primeira interação com o formulário | `form_start` |
| Sobre | Envio do formulário | `form_submit` |
| Sobre | Exibição do popup de sucesso | `view_form_success` |

## Eventos globais do menu

### Entre em Contato

```javascript
{
  event: 'click',
  page_location: window.location.href,
  element_name: 'entre_em_contato',
  element_group: 'menu'
}
```

### Download PDF

```javascript
{
  event: 'file_download',
  page_location: window.location.href,
  element_name: 'download_pdf',
  element_group: 'menu'
}
```

## Cards da página de análise

Os três cards utilizam o evento `click` e o grupo `ver_mais`.

| Card | `element_name` | `element_group` |
|---|---|---|
| Lorem | `lorem` | `ver_mais` |
| Ipsum | `ipsum` | `ver_mais` |
| Dolor | `dolor` | `ver_mais` |

Uma única tag GA4 e um único acionador do GTM atendem aos três cards. O valor de `element_name` é obtido dinamicamente pelo atributo `data-id` do card.

## Eventos do formulário

### `form_start`

Disparado somente na primeira alteração de um campo por carregamento da página.

Parâmetros:

- `page_location`
- `form_id`
- `form_name`
- `form_destination`

### `form_submit`

Disparado no envio do formulário, tanto pelo botão quanto pela tecla Enter.

Parâmetros:

- `page_location`
- `form_id`
- `form_name`
- `form_destination`
- `form_submit_text`

### `view_form_success`

Disparado somente quando o popup com o título `Contato enviado` fica realmente visível.

Parâmetros:

- `page_location`
- `form_id`
- `form_name`

A exibição do popup é identificada por um `MutationObserver`, que monitora a classe `lightbox-open` no elemento `body`.

## Variáveis da camada de dados

| Variável GTM | Nome no `dataLayer` |
|---|---|
| `DLV - page_location` | `page_location` |
| `DLV - element_name` | `element_name` |
| `DLV - element_group` | `element_group` |
| `DLV - form_id` | `form_id` |
| `DLV - form_name` | `form_name` |
| `DLV - form_destination` | `form_destination` |
| `DLV - form_submit_text` | `form_submit_text` |

Todas as variáveis utilizam a versão 2 da camada de dados.

## Acionadores personalizados

- `CE - click - menu - entre_em_contato`
- `CE - file_download - menu - download_pdf`
- `CE - click - ver_mais`
- `CE - form_start - form_contato`
- `CE - form_submit - form_contato`
- `CE - view_form_success - form_contato`

## Tags

- `GA4 - Google Tag - Base`
- `GA4 - Evento - click - entre_em_contato`
- `GA4 - Evento - file_download - download_pdf`
- `GA4 - Evento - click - ver_mais`
- `GA4 - Evento - form_start`
- `GA4 - Evento - form_submit`
- `GA4 - Evento - view_form_success`

## Container exportado

A versão publicada do container GTM está disponível em:

```text
gtm/GTM-PJW2MQW6_v1.0.0.json
```

O arquivo contém as tags, os acionadores e as variáveis utilizados na implementação.

### Como importar

1. Criar ou acessar um container Web no Google Tag Manager.
2. Abrir `Administrador`.
3. Selecionar `Importar contêiner`.
4. Escolher o arquivo JSON presente na pasta `gtm`.
5. Selecionar um espaço de trabalho novo ou existente.
6. Selecionar `Mesclar`.
7. Revisar as alterações antes de confirmar.
8. Atualizar o ID de métricas, caso seja necessário utilizar outra propriedade GA4.

> Antes de importar em um container existente, revise cuidadosamente as tags, os acionadores e as variáveis para evitar conflitos.

## Instalação do GTM

O snippet principal do GTM foi instalado dentro do `<head>` das três páginas:

- `index.html`
- `analise.html`
- `sobre.html`

O bloco `<noscript>` foi instalado imediatamente após a abertura do `<body>`.

## Execução local

Na pasta do projeto, execute:

```bash
python3 -m http.server 5501
```

Depois acesse:

```text
http://localhost:5501/index.html
```

Caso a porta esteja ocupada, utilize outra porta e ajuste a URL do modo Preview do GTM.

## Processo de validação

A implementação foi validada utilizando:

- Preview do Google Tag Manager
- Google Tag Assistant
- Console do navegador
- DevTools Network
- Requisições `collect?v=2`

Em cada evento foram conferidos:

- Nome do evento, representado por `en`
- ID de métricas, representado por `tid`
- URL da página, representada por `dl`
- Parâmetros personalizados, representados por `ep.*`
- Tags disparadas e não disparadas
- Valores das variáveis da camada de dados

O acesso à propriedade do Google Analytics não é necessário para essa validação, pois os eventos e parâmetros podem ser conferidos diretamente nas requisições enviadas pelo navegador.

## Observações

- O `form_start` dispara apenas uma vez por carregamento da página.
- O `form_submit` é monitorado no elemento `<form>`.
- O `view_form_success` depende da exibição real do popup.
- Os eventos do menu funcionam nas três páginas.
- Os cards utilizam delegação de eventos.
- Os links internos utilizam caminhos relativos para compatibilidade com o GitHub Pages.
- O container foi validado antes da publicação.

## Links do projeto

- Site publicado: <https://emeverton.github.io/case-martech-gtm/>
- Repositório: <https://github.com/emeverton/case-martech-gtm>
- Versão alternativa com `gtag.js`: <https://github.com/emeverton/case-dp6-martech>

## Autor

Everton

- LinkedIn: <https://www.linkedin.com/in/everton_s_ferreira/>
- GitHub: <https://github.com/emeverton>