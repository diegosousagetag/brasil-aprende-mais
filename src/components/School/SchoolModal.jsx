import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import PrioridadeBadge from '../UI/PrioridadeBadge'
import StatusMetaBadge from '../UI/StatusMetaBadge'
import { formatarIdeb, formatarNumero, formatarPercentual, LIMIAR_IDEB_PAINEL } from '../../utils/format'

function CampoIndicador({ rotulo, valor }) {
  return (
    <div>
      <div className="rotulo-editorial" style={{ marginBottom: 3 }}>
        {rotulo}
      </div>
      <div>{valor === null || valor === undefined || valor === '' ? '— não informado' : valor}</div>
    </div>
  )
}

export default function SchoolModal({ escola, onFechar }) {
  useEffect(() => {
    function aoTeclar(e) {
      if (e.key === 'Escape') onFechar()
    }
    window.addEventListener('keydown', aoTeclar)
    return () => window.removeEventListener('keydown', aoTeclar)
  }, [onFechar])

  if (!escola) return null

  const distancia = escola.ideb2025 === null ? null : LIMIAR_IDEB_PAINEL - escola.ideb2025

  return (
    <div className="modal-fundo" onClick={onFechar}>
      <div className="modal-caixa" onClick={(e) => e.stopPropagation()}>
        <div className="modal-cabecalho">
          <div>
            <div className="dateline">
              INEP {escola.codInep} · {escola.etapa}
            </div>
            <h3 style={{ fontSize: 20 }}>{escola.nomeEscola}</h3>
            <div className="texto-fraco" style={{ marginTop: 4, fontSize: 13 }}>
              {escola.municipio} · {escola.coordenadoria} · Rede {escola.rede}
            </div>
          </div>
          <button className="botao-fechar" onClick={onFechar} aria-label="Fechar">
            ×
          </button>
        </div>

        <div className="modal-corpo">
          <div className="flex-linha gap-12" style={{ flexWrap: 'wrap' }}>
            <div className="kpi" style={{ flex: '1 1 140px' }}>
              <div className="rotulo-editorial">IDEB 2025</div>
              <div className="valor">{formatarIdeb(escola.ideb2025)}</div>
              <div className="legenda">
                {distancia === null
                  ? 'Sem dado disponível'
                  : distancia > 0
                    ? `${distancia.toFixed(1).replace('.', ',')} abaixo da referência do painel (${LIMIAR_IDEB_PAINEL.toFixed(1)})`
                    : 'Acima da referência do painel'}
              </div>
            </div>
            <div className="kpi" style={{ flex: '1 1 140px' }}>
              <div className="rotulo-editorial">Frequência (SIGEAM)</div>
              <div className="valor">{formatarPercentual(escola.frequenciaSigeam, 1)}</div>
            </div>
            <div style={{ flex: '1 1 140px', display: 'flex', flexDirection: 'column', gap: 8 }}>
              <div className="rotulo-editorial">Classificação</div>
              <PrioridadeBadge prioridade={escola.prioridade} />
            </div>
            <div style={{ flex: '1 1 140px', display: 'flex', flexDirection: 'column', gap: 8 }}>
              <div className="rotulo-editorial">Status da meta</div>
              <StatusMetaBadge status={escola.statusMeta} />
            </div>
          </div>

          <hr className="regra" />

          <div>
            <div className="rotulo-editorial" style={{ marginBottom: 10 }}>
              Corpo docente e gestão
            </div>
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
                gap: 12,
              }}
            >
              <CampoIndicador
                rotulo="Sem professor de Português há +1 mês (2025)"
                valor={escola.faltouProfPortugues === null ? null : escola.faltouProfPortugues ? 'Sim' : 'Não'}
              />
              <CampoIndicador
                rotulo="Sem professor de Matemática há +1 mês (2025)"
                valor={escola.faltouProfMatematica === null ? null : escola.faltouProfMatematica ? 'Sim' : 'Não'}
              />
              <CampoIndicador
                rotulo="Tempo do(a) gestor(a) na escola"
                valor={escola.tempoGestorAnos === null ? null : `${formatarNumero(escola.tempoGestorAnos)} anos`}
              />
              <CampoIndicador
                rotulo="Possui pedagogo(a)/apoio pedagógico"
                valor={escola.possuiPedagogoApoio === null ? null : escola.possuiPedagogoApoio ? 'Sim' : 'Não'}
              />
            </div>
          </div>

          {escola.observacoesContextuais && (
            <div className="aviso-caixa">
              <strong>Observação contextual:</strong> {escola.observacoesContextuais}
            </div>
          )}

          <Link to={`/escola/${escola.id}`} className="botao primario" onClick={onFechar}>
            Abrir ficha completa da escola →
          </Link>
        </div>
      </div>
    </div>
  )
}
