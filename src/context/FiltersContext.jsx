import { createContext, useContext, useMemo, useState, useCallback } from 'react'
import { normalizarBusca } from '../utils/format'

const FiltersContext = createContext(null)

export const FILTROS_PADRAO = {
  busca: '',
  municipios: [], // vazio = todos
  etapas: [], // vazio = todas
  redes: [], // vazio = todas
  prioridades: [], // vazio = todas
  statusMeta: [], // vazio = todos
  idebMin: 0,
  idebMax: 10,
}

export function FiltersProvider({ children }) {
  const [filtros, setFiltros] = useState(FILTROS_PADRAO)

  const atualizarFiltro = useCallback((campo, valor) => {
    setFiltros((atual) => ({ ...atual, [campo]: valor }))
  }, [])

  const alternarValorLista = useCallback((campo, valor) => {
    setFiltros((atual) => {
      const lista = atual[campo]
      const jaTem = lista.includes(valor)
      return {
        ...atual,
        [campo]: jaTem ? lista.filter((v) => v !== valor) : [...lista, valor],
      }
    })
  }, [])

  const limparFiltros = useCallback(() => setFiltros(FILTROS_PADRAO), [])

  const filtrosAtivos = useMemo(() => {
    let n = 0
    if (filtros.busca.trim()) n++
    if (filtros.municipios.length) n++
    if (filtros.etapas.length) n++
    if (filtros.redes.length) n++
    if (filtros.prioridades.length) n++
    if (filtros.statusMeta.length) n++
    if (filtros.idebMin > FILTROS_PADRAO.idebMin || filtros.idebMax < FILTROS_PADRAO.idebMax) n++
    return n
  }, [filtros])

  const valor = useMemo(
    () => ({ filtros, atualizarFiltro, alternarValorLista, limparFiltros, filtrosAtivos }),
    [filtros, atualizarFiltro, alternarValorLista, limparFiltros, filtrosAtivos]
  )

  return <FiltersContext.Provider value={valor}>{children}</FiltersContext.Provider>
}

export function useFiltros() {
  const ctx = useContext(FiltersContext)
  if (!ctx) throw new Error('useFiltros precisa ser usado dentro de <FiltersProvider>')
  return ctx
}

export function aplicarFiltros(escolas, filtros) {
  const buscaNormalizada = normalizarBusca(filtros.busca)

  return escolas.filter((e) => {
    if (buscaNormalizada) {
      const alvo = normalizarBusca(`${e.nomeEscola} ${e.municipio} ${e.codInep}`)
      if (!alvo.includes(buscaNormalizada)) return false
    }
    if (filtros.municipios.length && !filtros.municipios.includes(e.municipio)) return false
    if (filtros.etapas.length && !filtros.etapas.includes(e.etapa)) return false
    if (filtros.redes.length && !filtros.redes.includes(e.rede)) return false
    if (filtros.prioridades.length && !filtros.prioridades.includes(e.prioridade.chave)) return false
    if (filtros.statusMeta.length && !filtros.statusMeta.includes(e.statusMeta.chave)) return false
    if (e.ideb2025 !== null) {
      if (e.ideb2025 < filtros.idebMin || e.ideb2025 > filtros.idebMax) return false
    } else if (filtros.idebMin > FILTROS_PADRAO.idebMin || filtros.idebMax < FILTROS_PADRAO.idebMax) {
      // sem dado de IDEB: só aparece quando a faixa não foi restringida
      return false
    }
    return true
  })
}
