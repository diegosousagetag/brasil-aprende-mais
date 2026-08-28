import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import PageHeader from '../components/Layout/PageHeader'
import FilterPanel from '../components/Filters/FilterPanel'
import SchoolModal from '../components/School/SchoolModal'
import EstadoVazio from '../components/UI/EstadoVazio'
import Kpi from '../components/UI/Kpi'
import { useDados } from '../context/DataContext'
import { useFiltros, aplicarFiltros } from '../context/FiltersContext'
import { formatarNumero, formatarPercentual } from '../utils/format'

function percentualSimNulo(escolas, campo) {
  const respondidas = escolas.filter((e) => e[campo] !== null)
  if (respondidas.length === 0) return null
  const positivas = respondidas.filter((e) => e[campo] === true)
  return (positivas.length / respondidas.length) * 100
}

export default function CorpoDocentePage() {
  const { escolas } = useDados()
  const { filtros } = useFiltros()
  const [escolaSelecionada, setEscolaSelecionada] = useState(null)

  const escolasFiltradas = useMemo(() => aplicarFiltros(escolas, filtros), [escolas, filtros])

  const indicadores = useMemo(() => {
    const semPortugues = percentualSimNulo(escolasFiltradas, 'faltouProfPortugues')
    const semMatematica = percentualSimNulo(escolasFiltradas, 'faltouProfMatematica')
    const comPedagogo = percentualSimNulo(escolasFiltradas, 'possuiPedagogoApoio')
    const temposValidos = escolasFiltradas.filter((e) => e.tempoGestorAnos !== null)
    const tempoMedio = temposValidos.length
      ? temposValidos.reduce((s, e) => s + e.tempoGestorAnos, 0) / temposValidos.length
      : null
    const semNenhumIndicador = escolasFiltradas.every(
      (e) =>
        e.faltouProfPortugues === null &&
        e.faltouProfMatematica === null &&
        e.tempoGestorAnos === null &&
        e.possuiPedagogoApoio === null
    )
    return { semPortugues, semMatematica, comPedagogo, tempoMedio, semNenhumIndicador }
  }, [escolasFiltradas])

  return (
    <div>
      <PageHeader
        dateline="Painel editorial · Corpo docente e gestão"
        titulo="Corpo docente"
        descricao="Indicadores de continuidade docente e apoio pedagógico, cruzados por CÓD_INEP com o desempenho no IDEB 2025."
      />

      <div className="layout-com-filtros">
        <div className="cartao painel-filtros-cartao">
          <div className="cartao-corpo">
            <FilterPanel />
          </div>
        </div>

        <div>
          {indicadores.semNenhumIndicador && (
            <div className="aviso-caixa" style={{ marginBottom: 18 }}>
              <strong>Nenhum indicador de corpo docente preenchido para este recorte.</strong> A
              aba "Corpo Docente" da planilha de origem chegou sem valores lançados. Importe a
              planilha preenchida em{' '}
              <Link to="/importar" style={{ fontWeight: 600 }}>
                Importar dados
              </Link>{' '}
              para habilitar estes indicadores.
            </div>
          )}

          <div className="grade-kpi">
            <Kpi
              rotulo="Sem professor(a) de Português +1 mês"
              valor={indicadores.semPortugues === null ? '— sem dado' : formatarPercentual(indicadores.semPortugues)}
            />
            <Kpi
              rotulo="Sem professor(a) de Matemática +1 mês"
              valor={indicadores.semMatematica === null ? '— sem dado' : formatarPercentual(indicadores.semMatematica)}
              tom="dourado"
            />
            <Kpi
              rotulo="Escolas com pedagogo(a)/apoio"
              valor={indicadores.comPedagogo === null ? '— sem dado' : formatarPercentual(indicadores.comPedagogo)}
              tom="verde"
            />
            <Kpi
              rotulo="Tempo médio do(a) gestor(a) na escola"
              valor={indicadores.tempoMedio === null ? '— sem dado' : `${formatarNumero(Math.round(indicadores.tempoMedio * 10) / 10)} anos`}
              tom="azul"
            />
          </div>

          <div className="cartao">
            <div className="cartao-titulo">
              <h3>Escolas no recorte ({formatarNumero(escolasFiltradas.length)})</h3>
            </div>
            <div className="cartao-corpo scroll-tabela-alta" style={{ paddingTop: 6 }}>
              {escolasFiltradas.length === 0 ? (
                <EstadoVazio titulo="Nenhuma escola encontrada">Ajuste os filtros.</EstadoVazio>
              ) : (
                <div className="tabela-wrap">
                  <table className="tabela-editorial">
                    <thead>
                      <tr>
                        <th>Escola</th>
                        <th>Município</th>
                        <th>Sem Port. +1m</th>
                        <th>Sem Mat. +1m</th>
                        <th>Tempo gestor(a)</th>
                        <th>Pedagogo(a)/apoio</th>
                      </tr>
                    </thead>
                    <tbody>
                      {escolasFiltradas.map((e) => (
                        <tr key={e.id} onClick={() => setEscolaSelecionada(e)}>
                          <td>
                            <div className="nome-escola-cel">
                              <strong>{e.nomeEscola}</strong>
                              <span>INEP {e.codInep} · {e.etapa}</span>
                            </div>
                          </td>
                          <td>{e.municipio}</td>
                          <td>{e.faltouProfPortugues === null ? '—' : e.faltouProfPortugues ? 'Sim' : 'Não'}</td>
                          <td>{e.faltouProfMatematica === null ? '—' : e.faltouProfMatematica ? 'Sim' : 'Não'}</td>
                          <td>{e.tempoGestorAnos === null ? '—' : `${formatarNumero(e.tempoGestorAnos)} anos`}</td>
                          <td>{e.possuiPedagogoApoio === null ? '—' : e.possuiPedagogoApoio ? 'Sim' : 'Não'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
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
