import { useMemo, useState } from 'react'
import PageHeader from '../components/Layout/PageHeader'
import FilterPanel from '../components/Filters/FilterPanel'
import RankingTable from '../components/Ranking/RankingTable'
import SchoolModal from '../components/School/SchoolModal'
import { useDados } from '../context/DataContext'
import { useFiltros, aplicarFiltros } from '../context/FiltersContext'
import { LIMIAR_IDEB_PAINEL, formatarNumero } from '../utils/format'

export default function RankingPage() {
  const { escolas } = useDados()
  const { filtros } = useFiltros()
  const [escolaSelecionada, setEscolaSelecionada] = useState(null)
  const [somenteAbaixoLimiar, setSomenteAbaixoLimiar] = useState(true)

  const escolasFiltradas = useMemo(() => aplicarFiltros(escolas, filtros), [escolas, filtros])

  const escolasRanking = useMemo(() => {
    if (!somenteAbaixoLimiar) return escolasFiltradas
    return escolasFiltradas.filter((e) => e.ideb2025 !== null && e.ideb2025 < LIMIAR_IDEB_PAINEL)
  }, [escolasFiltradas, somenteAbaixoLimiar])

  return (
    <div>
      <PageHeader
        dateline="Painel editorial · Priorização"
        titulo="Ranking de escolas"
        descricao={`Escolas ordenadas pela nota do IDEB 2025, da mais crítica para a mais próxima da referência do painel (${LIMIAR_IDEB_PAINEL.toFixed(1).replace('.', ',')}).`}
        acoes={
          <label className="item-checkbox" style={{ fontSize: 13, fontWeight: 600 }}>
            <input
              type="checkbox"
              checked={somenteAbaixoLimiar}
              onChange={(e) => setSomenteAbaixoLimiar(e.target.checked)}
            />
            Somente IDEB {'<'} {LIMIAR_IDEB_PAINEL.toFixed(1).replace('.', ',')}
          </label>
        }
      />

      <div className="layout-com-filtros">
        <div className="cartao painel-filtros-cartao">
          <div className="cartao-corpo">
            <FilterPanel />
          </div>
        </div>

        <div className="cartao">
          <div className="cartao-titulo">
            <h3>{formatarNumero(escolasRanking.length)} escolas</h3>
          </div>
          <div className="cartao-corpo scroll-tabela-alta" style={{ paddingTop: 6 }}>
            <RankingTable escolas={escolasRanking} onSelecionar={setEscolaSelecionada} />
          </div>
        </div>
      </div>

      {escolaSelecionada && (
        <SchoolModal escola={escolaSelecionada} onFechar={() => setEscolaSelecionada(null)} />
      )}
    </div>
  )
}
