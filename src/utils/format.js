// Limiar de referência usado neste painel para priorizar escolas no ranking
// e nos filtros. Não é a meta pactuada oficial do Inep para cada escola —
// é o corte de triagem definido para o Brasil Aprende+ (ver README).
export const LIMIAR_IDEB_PAINEL = 5.0

export const FAIXAS_PRIORIDADE = [
  { chave: 'critica', rotulo: 'Crítica', min: -Infinity, max: 2.999, cor: '#a90c2c' },
  { chave: 'atencao', rotulo: 'Atenção', min: 3.0, max: 3.999, cor: '#c2571f' },
  { chave: 'alerta', rotulo: 'Alerta', min: 4.0, max: 4.999, cor: '#b7891f' },
  { chave: 'adequada', rotulo: 'Adequada', min: 5.0, max: Infinity, cor: '#0d8a51' },
  { chave: 'sem_dado', rotulo: 'Sem dado', min: null, max: null, cor: '#7c8fa0' },
]

export function classificarPrioridade(ideb) {
  if (ideb === null || ideb === undefined || Number.isNaN(ideb)) {
    return FAIXAS_PRIORIDADE.find((f) => f.chave === 'sem_dado')
  }
  return (
    FAIXAS_PRIORIDADE.find((f) => ideb >= f.min && ideb <= f.max) ||
    FAIXAS_PRIORIDADE.find((f) => f.chave === 'sem_dado')
  )
}

// Status de desempenho: compara o IDEB 2025 da escola com a meta pactuada
// junto ao Inep (ambos vêm da aba "Desempenho IDEB"). `tom` reaproveita as
// cores já existentes das pílulas de prioridade (adequada/crítica/sem dado).
export const STATUS_META = [
  { chave: 'atingiu', rotulo: 'Meta atingida', tom: 'adequada' },
  { chave: 'nao_atingiu', rotulo: 'Meta não atingida', tom: 'critica' },
  { chave: 'sem_dado', rotulo: 'Sem dado', tom: 'sem_dado' },
]

export function classificarStatusMeta(ideb, meta) {
  const idebValido = typeof ideb === 'number' && !Number.isNaN(ideb)
  const metaValida = typeof meta === 'number' && !Number.isNaN(meta)
  if (!idebValido || !metaValida) {
    return STATUS_META.find((s) => s.chave === 'sem_dado')
  }
  return STATUS_META.find((s) => s.chave === (ideb >= meta ? 'atingiu' : 'nao_atingiu'))
}

// A planilha de origem usa vírgula decimal (padrão pt-BR): "3,5" -> 3.5
export function paraNumeroPtBr(valor) {
  if (valor === null || valor === undefined) return null
  const texto = String(valor).trim()
  if (texto === '') return null
  const normalizado = texto.replace(/\./g, '').replace(',', '.')
  const numero = Number(normalizado)
  return Number.isFinite(numero) ? numero : null
}

export function formatarIdeb(ideb) {
  if (ideb === null || ideb === undefined || Number.isNaN(ideb)) return '—'
  return ideb.toLocaleString('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 })
}

export function formatarNumero(valor) {
  if (valor === null || valor === undefined || Number.isNaN(valor)) return '—'
  return valor.toLocaleString('pt-BR')
}

export function formatarPercentual(valor, casas = 0) {
  if (valor === null || valor === undefined || Number.isNaN(valor)) return '—'
  return `${valor.toLocaleString('pt-BR', { minimumFractionDigits: casas, maximumFractionDigits: casas })}%`
}

// Importante: o resultado vira parte de uma URL (/escola/:id), então qualquer
// caractere que não seja letra/número precisa virar "-" — inclusive a barra
// de "EF/ANOS INICIAIS", que senão quebraria o roteamento em dois segmentos.
export function slugify(texto) {
  return normalizarBusca(texto)
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

export function normalizarBusca(texto) {
  return (texto || '')
    .normalize('NFD')
    .split('')
    .filter((c) => {
      const cod = c.codePointAt(0)
      return cod < 0x0300 || cod > 0x036f
    })
    .join('')
    .toLowerCase()
    .trim()
}

export function chaveEscola(codInep, etapa) {
  return `${codInep}__${slugify(etapa)}`
}
