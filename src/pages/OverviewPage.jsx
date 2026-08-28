import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import PageHeader from '../components/Layout/PageHeader'
import FilterPanel from '../components/Filters/FilterPanel'
import TerritorialMap from '../components/Map/TerritorialMap'
import RankingTable from '../components/Ranking/RankingTable'
import SchoolModal from '../components/School/SchoolModal'
import Kpi from '../components/UI/Kpi'
import FonteDadosAviso from '../components/UI/FonteDadosAviso'
import { useDados } from '../context/DataContext'
import { useFiltros, aplicarFiltros } from '../context/FiltersContext'
import { formatarIdeb, formatarNumero, formatarPercentual, LIMIAR_IDEB_PAINEL } from '../utils/format'

const CAMPOS_CORPO_DOCENTE = ['faltouProfPortugues', 'faltouProfMatematica', 'tempoGestorAnos', 'possuiPedagogoApoio']

export default function OverviewPage() {
  const { escolas, carregando } = useDados()
  const { filtros } = useFiltros()
  const [escolaSelecionada, setEscolaSelecionada] = useState(null)

  const escolasFiltradas = useMemo(() => aplicarFiltros(escolas, filtros), [escolas, filtros])

  const stats = useMemo(() => {
    const comIdeb = escolasFiltradas.filter((e) => e.ideb2025 !== null)
    const abaixoLimiar = comIdeb.filter((e) => e.ideb2025 < LIMIAR_IDEB_PAINEL)
    const media = comIdeb.length ? comIdeb.reduce((s, e) => s + e.ideb2025, 0) / comIdeb.length : null
    const municipios = new Set(escolasFiltradas.map((e) => e.municipio))

    const totalCampos = escolasFiltradas.length * CAMPOS_CORPO_DOCENTE.length
    const camposPreenchidos = escolasFiltradas.reduce(
      (soma, e) => soma + CAMPOS_CORPO_DOCENTE.filter((campo) => e[campo] !== null).length,
      0
    )
    const coberturaDocente = totalCampos ? (camposPreenchidos / totalCampos) * 100 : null

    return {
      total: escolasFiltradas.length,
      abaixoLimiar: abaixoLimiar.length,
      pctAbaixo: comIdeb.length ? (abaixoLimiar.length / comIdeb.length) * 100 : null,
      media,
      municipios: municipios.size,
      coberturaDocente,
    }
  }, [escolasFiltradas])

  return (
    <div>
      <PageHeader
        dateline="Painel editorial · Rede estadual do Amazonas · Ano de referência 2025"
        titulo="Visão geral"
        descricao="Panorama consolidado de desempenho no IDEB 2025, cruzado com dados de corpo docente e infraestrutura, para orientar a priorização de escolas."
      />

      <FonteDadosAviso />

      <div className="layout-com-filtros">
        <div className="cartao painel-filtros-cartao">
          <div className="cartao-corpo">
            <FilterPanel />
          </div>
        </div>

        <div>
          <div className="grade-kpi">
            <Kpi rotulo="Escolas no recorte" valor={carregando ? '…' : formatarNumero(stats.total)} legenda={`${stats.municipios} municípios`} />
            <Kpi
              rotulo={`IDEB 2025 abaixo de ${LIMIAR_IDEB_PAINEL.toFixed(1).replace('.', ',')}`}
              valor={carregando ? '…' : formatarNumero(stats.abaixoLimiar)}
              legenda={stats.pctAbaixo === null ? 'sem dado' : `${formatarPercentual(stats.pctAbaixo, 0)} das escolas com nota`}
              tom="dourado"
            />
            <Kpi rotulo="Média IDEB 2025 do recorte" valor={carregando ? '…' : formatarIdeb(stats.media)} tom="azul" />
            <Kpi
              rotulo="Cobertura de corpo docente"
              valor={carregando || stats.coberturaDocente === null ? '—' : formatarPercentual(stats.coberturaDocente, 0)}
              legenda={
                stats.coberturaDocente === 0
                  ? 'Nenhum indicador preenchido na fonte — ver Evidências'
                  : 'Dos 4 indicadores de corpo docente, por escola'
              }
              tom="neutro"
            />
          </div>

          <div className="grade-duas-colunas">
            <div className="cartao">
              <div className="cartao-titulo">
                <h3>Mapa territorial</h3>
                <Link to="/mapa" className="botao pequeno fantasma">Tela cheia →</Link>
              </div>
              <div className="cartao-corpo">
                <TerritorialMap
                  escolas={escolasFiltradas}
                  onSelecionar={setEscolaSelecionada}
                  escolaEmFoco={escolaSelecionada?.id}
                />
              </div>
            </div>

            <div className="cartao">
              <div className="cartao-titulo">
                <h3>Escolas prioritárias</h3>
                <Link to="/ranking" className="botao pequeno fantasma">Ranking completo →</Link>
              </div>
              <div className="cartao-corpo" style={{ paddingTop: 6 }}>
                <RankingTable
                  escolas={escolasFiltradas.filter((e) => e.ideb2025 !== null && e.ideb2025 < LIMIAR_IDEB_PAINEL)}
                  onSelecionar={setEscolaSelecionada}
                  limite={8}
                  mostrarLinkDetalhe={false}
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {escolaSelecionada && (
        <SchoolModal escola={escolaSelecionada} onFechar={() => setEscolaSelecionada(null)} />
      )}
    </div>
  )
}
