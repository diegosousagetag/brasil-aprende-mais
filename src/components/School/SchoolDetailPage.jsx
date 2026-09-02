import { useEffect, useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import PageHeader from '../Layout/PageHeader'
import PrioridadeBadge from '../UI/PrioridadeBadge'
import StatusMetaBadge from '../UI/StatusMetaBadge'
import Kpi from '../UI/Kpi'
import EstadoVazio from '../UI/EstadoVazio'
import { useDados } from '../../context/DataContext'
import { formatarIdeb, formatarNumero, formatarPercentual, LIMIAR_IDEB_PAINEL } from '../../utils/format'
import { gerarSugestoesPlanoAcao } from '../../utils/planoAcao'

const CICLOS_IDEB = [2019, 2021, 2023, 2025]

function CampoInfo({ rotulo, valor }) {
  return (
    <div>
      <div className="rotulo-editorial" style={{ marginBottom: 3 }}>
        {rotulo}
      </div>
      <div>{valor === null || valor === undefined || valor === '' ? '— não informado' : valor}</div>
    </div>
  )
}

function HistoricoIdeb({ escola }) {
  const alturaMax = 96
  return (
    <div>
      <div className="flex-linha gap-12" style={{ alignItems: 'flex-end', height: alturaMax + 24 }}>
        {CICLOS_IDEB.map((ano) => {
          const valor = ano === 2025 ? escola.ideb2025 : null
          const altura = valor !== null ? Math.max((valor / 10) * alturaMax, 6) : alturaMax * 0.18
          return (
            <div key={ano} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6, flex: 1 }}>
              <div
                title={valor === null ? 'Sem dado — importar ciclo anterior' : formatarIdeb(valor)}
                style={{
                  width: '100%',
                  maxWidth: 40,
                  height: altura,
                  borderRadius: 3,
                  background: valor !== null ? escola.prioridade.cor : 'transparent',
                  border: valor === null ? '1px dashed var(--regra-forte)' : 'none',
                }}
              />
              <span className="texto-mono" style={{ fontSize: 11, color: 'var(--tinta-fraca)' }}>
                {ano}
              </span>
            </div>
          )
        })}
      </div>
      <p className="texto-fraco" style={{ fontSize: 12.5, marginTop: 8 }}>
        Apenas o ciclo 2025 está presente na planilha de origem. Importe os ciclos anteriores em{' '}
        <Link to="/importar">Importar dados</Link> para completar a série histórica.
      </p>
    </div>
  )
}

export default function SchoolDetailPage() {
  const { id } = useParams()
  const { escolas } = useDados()
  const escola = useMemo(() => escolas.find((e) => e.id === id), [escolas, id])

  const chaveRascunho = `brasil-aprende-mais:plano-acao:${id}`
  const [rascunho, setRascunho] = useState('')
  const [salvoEm, setSalvoEm] = useState(null)

  useEffect(() => {
    try {
      const bruto = window.localStorage.getItem(chaveRascunho)
      if (bruto) {
        const dados = JSON.parse(bruto)
        setRascunho(dados.texto || '')
        setSalvoEm(dados.salvoEm || null)
      } else {
        setRascunho('')
        setSalvoEm(null)
      }
    } catch {
      /* localStorage indisponível */
    }
  }, [chaveRascunho])

  function salvarRascunho() {
    const agora = new Date().toISOString()
    try {
      window.localStorage.setItem(chaveRascunho, JSON.stringify({ texto: rascunho, salvoEm: agora }))
      setSalvoEm(agora)
    } catch {
      /* localStorage indisponível — segue apenas na sessão atual */
    }
  }

  if (!escola) {
    return (
      <div>
        <Link to="/ranking" className="botao pequeno fantasma" style={{ marginBottom: 16 }}>
          ← Voltar ao ranking
        </Link>
        <EstadoVazio titulo="Escola não encontrada">
          O código informado não corresponde a nenhuma escola carregada no painel.
        </EstadoVazio>
      </div>
    )
  }

  const distancia = escola.ideb2025 === null ? null : LIMIAR_IDEB_PAINEL - escola.ideb2025
  const sugestoes = gerarSugestoesPlanoAcao(escola)

  return (
    <div>
      <Link to="/ranking" className="botao pequeno fantasma" style={{ marginBottom: 12 }}>
        ← Voltar ao ranking
      </Link>

      <PageHeader
        dateline={`INEP ${escola.codInep} · ${escola.etapa} · ${escola.rede}`}
        titulo={escola.nomeEscola}
        descricao={`${escola.municipio} · Coordenadoria ${escola.coordenadoria}`}
        acoes={
          <div className="flex-linha gap-8" style={{ flexWrap: 'wrap' }}>
            <PrioridadeBadge prioridade={escola.prioridade} />
            <StatusMetaBadge status={escola.statusMeta} />
          </div>
        }
      />

      <div className="grade-kpi">
        <Kpi rotulo="IDEB 2025" valor={formatarIdeb(escola.ideb2025)} />
        <Kpi
          rotulo="Meta pactuada Inep"
          valor={escola.metaPactuadaInep === null ? '— não informada' : formatarIdeb(escola.metaPactuadaInep)}
          tom="dourado"
        />
        <Kpi
          rotulo="Frequência (SIGEAM)"
          valor={formatarPercentual(escola.frequenciaSigeam, 1)}
          tom="verde"
        />
        <Kpi
          rotulo={`Distância p/ referência do painel (${LIMIAR_IDEB_PAINEL.toFixed(1).replace('.', ',')})`}
          valor={distancia === null ? '—' : distancia > 0 ? `-${distancia.toFixed(1).replace('.', ',')}` : '+' + Math.abs(distancia).toFixed(1).replace('.', ',')}
          tom="azul"
        />
        <Kpi
          rotulo="Matrículas / turmas informadas"
          valor={`${escola.qtdMatriculas === null ? '—' : formatarNumero(escola.qtdMatriculas)} / ${escola.qtdTurmas === null ? '—' : formatarNumero(escola.qtdTurmas)}`}
          tom="neutro"
        />
      </div>

      <div className="grade-duas-colunas">
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          <div className="cartao">
            <div className="cartao-titulo">
              <h3>Histórico do IDEB</h3>
            </div>
            <div className="cartao-corpo">
              <HistoricoIdeb escola={escola} />
            </div>
          </div>

          <div className="cartao">
            <div className="cartao-titulo">
              <h3>Infraestrutura e contexto</h3>
            </div>
            <div className="cartao-corpo">
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 14 }}>
                <CampoInfo rotulo="Localização/território" valor={escola.localizacaoTerritorio} />
                <CampoInfo rotulo="Tipo de acesso/transporte" valor={escola.tipoAcessoTransporte} />
                <CampoInfo rotulo="Conectividade de internet" valor={escola.conectividadeInternet} />
                <CampoInfo rotulo="Possui biblioteca" valor={escola.possuiBiblioteca === null ? null : escola.possuiBiblioteca ? 'Sim' : 'Não'} />
                <CampoInfo rotulo="Possui laboratório de informática" valor={escola.possuiLabInformatica === null ? null : escola.possuiLabInformatica ? 'Sim' : 'Não'} />
                <CampoInfo rotulo="Atingida por estiagem/cheia (2025)" valor={escola.atingidaEstiagemCheia === null ? null : escola.atingidaEstiagemCheia ? 'Sim' : 'Não'} />
                <CampoInfo rotulo="Passou por reforma (2025)" valor={escola.passouReforma === null ? null : escola.passouReforma ? 'Sim' : 'Não'} />
              </div>
            </div>
          </div>

          <div className="cartao">
            <div className="cartao-titulo">
              <h3>Corpo docente e gestão</h3>
            </div>
            <div className="cartao-corpo">
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 14 }}>
                <CampoInfo
                  rotulo="Sem professor(a) de Português +1 mês"
                  valor={escola.faltouProfPortugues === null ? null : escola.faltouProfPortugues ? 'Sim' : 'Não'}
                />
                <CampoInfo
                  rotulo="Sem professor(a) de Matemática +1 mês"
                  valor={escola.faltouProfMatematica === null ? null : escola.faltouProfMatematica ? 'Sim' : 'Não'}
                />
                <CampoInfo
                  rotulo="Tempo do(a) gestor(a) na escola"
                  valor={escola.tempoGestorAnos === null ? null : `${formatarNumero(escola.tempoGestorAnos)} anos`}
                />
                <CampoInfo
                  rotulo="Possui pedagogo(a)/apoio pedagógico"
                  valor={escola.possuiPedagogoApoio === null ? null : escola.possuiPedagogoApoio ? 'Sim' : 'Não'}
                />
              </div>
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          {escola.observacoesContextuais && (
            <div className="aviso-caixa tom-critico">
              <strong>Observação contextual:</strong> {escola.observacoesContextuais}
            </div>
          )}

          <div className="cartao">
            <div className="cartao-titulo">
              <h3>Plano de ação — sugestões</h3>
            </div>
            <div className="cartao-corpo">
              <p className="texto-fraco" style={{ marginTop: 0, fontSize: 12.5 }}>
                Gerado automaticamente a partir dos indicadores desta ficha. É um ponto de partida,
                não um plano oficial — valide com a coordenadoria pedagógica.
              </p>
              <ul className="lista-simples">
                {sugestoes.map((s, i) => (
                  <li key={i} className={`aviso-caixa tom-${s.tom === 'critico' ? 'critico' : s.tom === 'alerta' ? '' : 'info'}`}>
                    {s.texto}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="cartao">
            <div className="cartao-titulo">
              <h3>Rascunho do plano de ação</h3>
            </div>
            <div className="cartao-corpo" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <textarea
                value={rascunho}
                onChange={(e) => setRascunho(e.target.value)}
                placeholder="Registre aqui as ações combinadas com a escola e a coordenadoria…"
                rows={7}
                style={{
                  width: '100%',
                  resize: 'vertical',
                  padding: 10,
                  fontFamily: 'inherit',
                  fontSize: 13.5,
                  border: '1px solid var(--regra-forte)',
                  borderRadius: 4,
                  background: 'var(--papel)',
                  color: 'var(--tinta)',
                }}
              />
              <div className="flex-linha espaco-entre">
                <span className="texto-fraco" style={{ fontSize: 11.5 }}>
                  {salvoEm ? `Salvo em ${new Date(salvoEm).toLocaleString('pt-BR')} (só neste navegador)` : 'Ainda não salvo'}
                </span>
                <button className="botao pequeno primario" onClick={salvarRascunho}>
                  Salvar rascunho
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
