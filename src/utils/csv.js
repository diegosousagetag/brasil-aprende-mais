import Papa from 'papaparse'

// Normaliza um cabeçalho de coluna para o formato canônico usado neste
// painel (ex.: COD_INEP, ETAPA_ENSINO). Planilhas reais costumam variar a
// pontuação e manter acentos ("CÓD_INEP", "ETAPA/ENSINO", "PERC. FREQ.
// SIGEAM"), então: remove um BOM perdido, tira os acentos (NFD), troca
// qualquer sequência de caracteres não alfanuméricos por "_" e maiuscula.
export function normalizarCabecalho(h) {
  return (h || '')
    .replace(/^﻿/, '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '')
}

// Todos os modelos deste painel usam ";" como separador (padrão do Excel em
// pt-BR) e vírgula como separador decimal — ver public/dados-modelo/*.csv.
export function analisarCsv(textoOuArquivo) {
  return new Promise((resolve, reject) => {
    Papa.parse(textoOuArquivo, {
      header: true,
      delimiter: ';',
      skipEmptyLines: true,
      transformHeader: normalizarCabecalho,
      transform: (v) => (typeof v === 'string' ? v.trim() : v),
      complete: (resultado) => resolve(resultado),
      error: (erro) => reject(erro),
    })
  })
}

export async function buscarCsv(url) {
  const resposta = await fetch(url)
  if (!resposta.ok) {
    throw new Error(`Não foi possível carregar ${url} (HTTP ${resposta.status})`)
  }
  const texto = await resposta.text()
  return analisarCsv(texto)
}

// Detecta o tipo de aba (escolas | desempenho | corpo_docente) a partir do
// cabeçalho de um CSV/JSON importado, comparando com as colunas-chave de cada
// modelo. Usado pelo componente de importação para orientar o usuário quando
// o arquivo é solto sem indicação explícita da aba.
const ASSINATURAS = {
  escolas: ['NOME_ESCOLA', 'MUNICIPIO', 'REDE'],
  desempenho: ['IDEB_2025'],
  corpo_docente: ['POSSUI_PEDAGOGO_APOIO_2025', 'TEMPO_GESTOR_ANOS_2025'],
}

export function identificarAba(colunas) {
  const setColunas = new Set(colunas.map(normalizarCabecalho))
  for (const [aba, chaves] of Object.entries(ASSINATURAS)) {
    if (chaves.some((chave) => setColunas.has(chave))) return aba
  }
  return null
}
