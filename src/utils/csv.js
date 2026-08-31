import Papa from 'papaparse'

// Todos os modelos deste painel usam ";" como separador (padrão do Excel em
// pt-BR) e vírgula como separador decimal — ver public/dados-modelo/*.csv.
export function analisarCsv(textoOuArquivo) {
  return new Promise((resolve, reject) => {
    Papa.parse(textoOuArquivo, {
      header: true,
      delimiter: ';',
      skipEmptyLines: true,
      // O replace cobre o caso raro de um BOM (U+FEFF) sobrar no primeiro
      // cabeçalho — .trim() sozinho não remove esse caractere.
      transformHeader: (h) => h.replace(/^﻿/, '').trim().toUpperCase(),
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
  const setColunas = new Set(colunas.map((c) => c.trim().toUpperCase()))
  for (const [aba, chaves] of Object.entries(ASSINATURAS)) {
    if (chaves.some((chave) => setColunas.has(chave))) return aba
  }
  return null
}
