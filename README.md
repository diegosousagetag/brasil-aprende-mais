# Brasil Aprende+ — Painel de Priorização Escolar

Painel editorial ("Atlas Editorial") para priorizar escolas da rede estadual do
Amazonas a partir do IDEB 2025, cruzado com dados de corpo docente e
infraestrutura. Construído em **React + Vite**, front-end estático, pronto
para publicar na **Vercel**.

> **Nota sobre esta entrega:** o ambiente onde este projeto foi montado não
> tinha Node.js/npm instalados, então **o build não pôde ser executado ou
> verificado localmente aqui**. O código foi escrito à mão, com cuidado com a
> sintaxe, mas o primeiro passo ao abrir o projeto deve ser `npm install &&
> npm run dev` para confirmar que tudo compila — e reportar qualquer erro de
> digitação que tenha escapado à revisão manual.

## Como rodar

```bash
npm install
npm run dev       # ambiente de desenvolvimento (http://localhost:5173)
npm run build     # gera build de produção em dist/
npm run preview   # serve o build de produção localmente
```

## Deploy na Vercel

1. Suba este diretório para um repositório Git (GitHub/GitLab/Bitbucket).
2. Na Vercel: **New Project → Import** o repositório.
3. Framework preset: **Vite** (detecção automática). Build command
   `npm run build`, output directory `dist` (padrão).
4. `vercel.json` já inclui o rewrite de SPA (`/* → /index.html`) necessário
   para as rotas do React Router funcionarem em URLs diretas
   (ex.: `/escola/13018990__ef-anos-iniciais`).

Não há variáveis de ambiente nem backend — é 100% estático.

## Stack e decisões técnicas

- **React 18 + Vite 5**, sem TypeScript (reduz superfície de erro num projeto
  escrito sem poder compilar localmente) e sem Tailwind (CSS puro em
  `src/styles/theme.css`, um só arquivo de tokens de design — mais fácil de
  auditar sem pipeline de build extra).
- **react-router-dom** para as rotas (`/`, `/mapa`, `/ranking`,
  `/corpo-docente`, `/evidencias`, `/importar`, `/escola/:id`).
- **papaparse** para ler CSV (upload e planilhas-modelo).
- **Nenhuma biblioteca de mapas.** O mapa territorial é um SVG desenhado à
  mão a partir do GeoJSON oficial do IBGE (ver `src/utils/geo.js`): projeção
  de Mercator e centroide poligonal implementados sem dependência, para não
  depender de chave de API nem de pacotes pesados (Leaflet/Mapbox) que eu não
  poderia testar aqui.

## Modelo de dados e junção pelas 3 abas

O painel espera três fontes, relacionadas por **CÓD_INEP + ETAPA_ENSINO**
(uma escola pode ter mais de uma etapa, cada uma com seu próprio IDEB):

| Aba | Arquivo-modelo | Papel |
|---|---|---|
| Escolas | `public/dados-modelo/escolas.csv` | identificação, rede, coordenadoria, infraestrutura |
| Desempenho IDEB | `public/dados-modelo/desempenho-ideb.csv` | nota do IDEB, meta pactuada, matrículas/turmas |
| Corpo Docente | `public/dados-modelo/corpo-docente.csv` | vacância de professores, tempo de gestão, apoio pedagógico |

A junção acontece em `src/context/DataContext.jsx` (`useMemo` sobre as três
fontes, chave `chaveEscola(codInep, etapa)` de `src/utils/format.js`).

**Os três arquivos-modelo já vêm preenchidos com os dados reais extraídos dos
PDFs fornecidos** (`escola.pdf`, `Corpo Docente.pdf`, `Desempenho IDEB.pdf`):
201 registros de escola×etapa, nome, município, coordenadoria/CDE, rede e a
nota do IDEB 2025 de cada um. As colunas que já vinham em branco nos PDFs de
origem (transporte, conectividade, biblioteca, laboratório, estiagem/cheia,
reforma, matrículas, turmas, meta pactuada e todo o corpo docente) **foram
mantidas em branco** — o painel mostra "não informado" para elas, em vez de
inventar valores. A tela **Evidências** (`/evidencias`) audita exatamente
quanto de cada campo está preenchido.

## Importação de dados (substituir os dados mockados)

Duas formas:

1. **Pela interface** (`/importar`): cada aba tem um card com botão para
   baixar o modelo `.csv`, e um seletor de arquivo `.csv` ou `.json` (lista de
   objetos com as mesmas colunas). O painel inteiro é recalculado na hora — os
   dados importados ficam salvos no `localStorage` do navegador.
2. **Substituindo os arquivos-fonte**: sobrescreva
   `public/dados-modelo/{escolas,desempenho-ideb,corpo-docente}.csv` com a
   planilha real (mesmo cabeçalho, separador `;`, decimal com vírgula) e rode
   `npm run build` de novo. Essa é a via recomendada para publicar dados
   oficiais em produção — o "importar pela UI" é pensado para uso pontual/
   validação, não como banco de dados definitivo (fica só no navegador de
   quem importou).

Formato esperado (`;` como separador, decimal com vírgula — padrão Excel
pt-BR): ver os três arquivos em `public/dados-modelo/` como referência viva
do schema.

## Mapa territorial e dados geográficos

- `public/data/am_municipios.geojson`: malha municipal oficial do Amazonas,
  baixada da **API de malhas do IBGE**
  (`servicodados.ibge.gov.br/api/v3/malhas/estados/AM`, qualidade "mínima"
  para manter o arquivo leve — ~175 KB). Isso **é** dado geográfico oficial,
  não um mapa esquemático desenhado à mão.
- **O que não é oficial:** a planilha de origem não traz latitude/longitude
  por escola — só o nome do município. Por isso, cada escola é desenhada como
  um ponto disperso ao redor do centro geográfico do seu município
  (`dispersarPontos` em `src/utils/geo.js`), só para permitir clicar em cada
  uma individualmente sem sobrepor os pontos. **A posição exata do ponto
  dentro do município não tem significado geográfico.**
- **Para evoluir para geolocalização real por escola:** o Inep publica
  latitude/longitude por CÓD_INEP no Catálogo de Escolas / Censo Escolar.
  Bastaria acrescentar duas colunas (`LATITUDE`, `LONGITUDE`) ao modelo de
  `escolas.csv`, gerar o par com `projetarMercator`/`criarEscala` já
  existentes em `src/utils/geo.js`, e substituir a chamada a
  `dispersarPontos` por essas coordenadas reais quando presentes (fallback
  para o agrupamento por município quando ausentes).

## Detalhamento por escola

`/escola/:id` (`src/components/School/SchoolDetailPage.jsx`): ficha com IDEB
2025, meta pactuada (quando importada), infraestrutura, corpo docente,
observações contextuais, um **histórico do IDEB** (só o ciclo 2025 tem dado
real — os demais aparecem como espaços vazios convidando a importar ciclos
anteriores) e um **plano de ação**: sugestões geradas por regras simples a
partir dos indicadores da própria ficha (`src/utils/planoAcao.js`) mais um
rascunho de texto editável salvo no `localStorage` do navegador. Deixe claro
para quem usa o painel que essas sugestões **não são um plano oficial** — é
um ponto de partida.

## Limiares e classificação de prioridade

`LIMIAR_IDEB_PAINEL = 5,0` e as faixas Crítica/Atenção/Alerta/Adequada
(`src/utils/format.js`) são **uma escolha de triagem deste painel**, não uma
categoria oficial do Inep/MEC. Ajuste esses números no mesmo arquivo se a
Seduc/coordenadoria tiver um corte diferente.

## Estrutura de pastas

```
src/
  components/
    Layout/     shell, sidebar de navegação, cabeçalho de página
    Filters/    painel de filtros (município, prioridade, etapa, rede, faixa IDEB)
    Map/        mapa territorial (SVG + GeoJSON)
    Ranking/    tabela de ranking ordenável
    School/     modal de escola + página de detalhe/ficha
    Import/     card de importação de CSV/JSON
    UI/         badges, KPIs, estado vazio, aviso de fonte de dados
  context/      DataContext (join das 3 abas) e FiltersContext
  data/         crosswalk de municípios do IBGE
  hooks/        carregamento do GeoJSON
  pages/        as telas ligadas nas rotas
  utils/        csv, formatação pt-BR, geometria/projeção, completude, plano de ação
public/
  dados-modelo/ os 3 CSVs (seed = modelo de importação)
  data/         GeoJSON oficial do IBGE
```

## Limitações conhecidas / próximos passos

- Sem build local verificado (ver aviso no topo) — rode `npm run dev` antes
  de confiar cegamente no código.
- Sem histórico de IDEB anterior a 2025 nos dados de origem.
- Corpo docente e infraestrutura vieram 0% preenchidos nos PDFs fornecidos —
  ficam como "não informado" até a importação real.
- O painel não tem backend: toda importação fica no `localStorage` do
  navegador de quem importou (não é compartilhada entre usuários). Para um
  cenário multiusuário real, o próximo passo é trocar `DataContext` por uma
  API/planilha compartilhada (ex.: Google Sheets publicado, ou um banco
  simples atrás de uma função serverless da própria Vercel).
