import { useMemo, useState } from 'react'
import PageHeader from '../components/Layout/PageHeader'
import FilterPanel from '../components/Filters/FilterPanel'
import TerritorialMap from '../components/Map/TerritorialMap'
import SchoolModal from '../components/School/SchoolModal'
import { useDados } from '../context/DataContext'
import { useFiltros, aplicarFiltros } from '../context/FiltersContext'
import { formatarNumero } from '../utils/format'

export default function MapaPage() {
  const { escolas } = useDados()
  const { filtros } = useFiltros()
  const [escolaSelecionada, setEscolaSelecionada] = useState(null)

  const escolasFiltradas = useMemo(() => aplicarFiltros(escolas, filtros), [escolas, filtros])

  return (
    <div>
      <PageHeader
        dateline="Painel editorial · Território"
        titulo="Mapa territorial"
        descricao="Limites municipais oficiais do IBGE (malha 2024) para o Amazonas. Como a planilha de origem não traz coordenada por escola, os pontos são agrupados no centro geográfico do município — passe o mouse para identificar cada escola."
      />

      <div className="layout-com-filtros">
        <div className="cartao painel-filtros-cartao">
          <div className="cartao-corpo">
            <FilterPanel />
          </div>
        </div>

        <div className="cartao">
          <div className="cartao-titulo">
            <h3>{formatarNumero(escolasFiltradas.length)} escolas no recorte</h3>
          </div>
          <div className="cartao-corpo">
            <TerritorialMap
              escolas={escolasFiltradas}
              onSelecionar={setEscolaSelecionada}
              escolaEmFoco={escolaSelecionada?.id}
            />
          </div>
        </div>
      </div>

      {escolaSelecionada && (
        <SchoolModal escola={escolaSelecionada} onFechar={() => setEscolaSelecionada(null)} />
      )}
    </div>
  )
}
