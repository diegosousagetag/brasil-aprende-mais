import { useMemo, useRef, useState } from 'react'
import { useMalhaMunicipal } from '../../hooks/useMalhaMunicipal'
import { calcularBBox, criarEscala, geometriaParaPathD, centroideGeometria, dispersarPontos } from '../../utils/geo'
import { classificarPrioridade, formatarIdeb, FAIXAS_PRIORIDADE } from '../../utils/format'
import EstadoVazio from '../UI/EstadoVazio'

const LARGURA = 820
const ALTURA = 640
const RAIO_MARCADOR = 4.2
const RAIO_DISPERSAO = 9

export default function TerritorialMap({ escolas, onSelecionar, escolaEmFoco }) {
  const { carregando, erro, geojson } = useMalhaMunicipal()
  const [dica, setDica] = useState(null) // { escola, x, y }
  const containerRef = useRef(null)

  const escala = useMemo(() => {
    if (!geojson) return null
    const bbox = calcularBBox(geojson.features)
    return criarEscala(bbox, LARGURA, ALTURA, 20)
  }, [geojson])

  const escolasPorMunicipio = useMemo(() => {
    const mapa = new Map()
    for (const e of escolas) {
      if (e.municipioIbgeId === null) continue
      if (!mapa.has(e.municipioIbgeId)) mapa.set(e.municipioIbgeId, [])
      mapa.get(e.municipioIbgeId).push(e)
    }
    return mapa
  }, [escolas])

  const semGeorreferenciamento = useMemo(
    () => escolas.filter((e) => e.municipioIbgeId === null),
    [escolas]
  )

  function moverDica(evt, escola) {
    const rect = containerRef.current.getBoundingClientRect()
    setDica({ escola, x: evt.clientX - rect.left, y: evt.clientY - rect.top })
  }

  if (erro) {
    return (
      <EstadoVazio titulo="Não foi possível carregar a malha territorial">
        {erro}. Verifique a conexão ou confirme se{' '}
        <code>public/data/am_municipios.geojson</code> está presente no build.
      </EstadoVazio>
    )
  }

  if (carregando || !escala) {
    return <EstadoVazio titulo="Carregando malha territorial…">Aguarde um instante.</EstadoVazio>
  }

  return (
    <div>
      <div className="mapa-wrap" ref={containerRef}>
        <svg
          className="mapa-svg"
          viewBox={`0 0 ${LARGURA} ${ALTURA}`}
          role="img"
          aria-label="Mapa territorial das escolas mapeadas no Amazonas"
        >
          <g>
            {geojson.features.map((feature) => {
              const idIbge = Number(feature.properties.codarea)
              const escolasDoMunicipio = escolasPorMunicipio.get(idIbge) || []
              const semEscola = escolasDoMunicipio.length === 0
              let corPreenchimento = 'var(--neutro-suave)'
              if (!semEscola) {
                const validas = escolasDoMunicipio.filter((e) => e.ideb2025 !== null)
                if (validas.length) {
                  const media = validas.reduce((s, e) => s + e.ideb2025, 0) / validas.length
                  corPreenchimento = classificarPrioridade(media).cor
                }
              }
              return (
                <path
                  key={idIbge}
                  d={geometriaParaPathD(feature.geometry, escala)}
                  className={`municipio-contorno${semEscola ? ' sem-escola' : ''}`}
                  fill={semEscola ? undefined : corPreenchimento}
                  fillOpacity={semEscola ? 1 : 0.42}
                />
              )
            })}
          </g>
          <g>
            {geojson.features.map((feature) => {
              const idIbge = Number(feature.properties.codarea)
              const escolasDoMunicipio = escolasPorMunicipio.get(idIbge) || []
              if (escolasDoMunicipio.length === 0) return null
              const centroPixel = escala(centroideGeometria(feature.geometry))
              const pontos = dispersarPontos(centroPixel, escolasDoMunicipio.length, RAIO_DISPERSAO)
              return escolasDoMunicipio.map((e, i) => (
                <circle
                  key={e.id}
                  cx={pontos[i][0]}
                  cy={pontos[i][1]}
                  r={escolaEmFoco === e.id ? RAIO_MARCADOR + 1.5 : RAIO_MARCADOR}
                  fill={e.prioridade.cor}
                  className={`marcador-escola${escolaEmFoco === e.id ? ' em-foco' : ''}`}
                  onMouseEnter={(evt) => moverDica(evt, e)}
                  onMouseMove={(evt) => moverDica(evt, e)}
                  onMouseLeave={() => setDica(null)}
                  onClick={() => onSelecionar?.(e)}
                />
              ))
            })}
          </g>
        </svg>

        {dica && (
          <div className="tooltip-mapa" style={{ left: dica.x, top: dica.y }}>
            <div className="nome">{dica.escola.nomeEscola}</div>
            <div className="linha">
              <span>{dica.escola.municipio}</span>
              <span>{dica.escola.etapa}</span>
            </div>
            <div className="linha">
              <span>IDEB 2025</span>
              <strong>{formatarIdeb(dica.escola.ideb2025)}</strong>
            </div>
          </div>
        )}
      </div>

      <div className="mapa-legenda">
        {FAIXAS_PRIORIDADE.filter((f) => f.chave !== 'sem_dado').map((f) => (
          <span className="item" key={f.chave}>
            <span className="amostra" style={{ background: f.cor }} />
            {f.rotulo} ({f.chave === 'critica' ? '< 3,0' : f.chave === 'atencao' ? '3,0–3,9' : f.chave === 'alerta' ? '4,0–4,9' : '≥ 5,0'})
          </span>
        ))}
        <span className="item texto-fraco">
          Município colorido = média do IDEB das escolas mapeadas. Pontos = escolas, agrupadas no
          centro geográfico do município (sem coordenada individual na planilha de origem).
        </span>
      </div>

      {semGeorreferenciamento.length > 0 && (
        <div className="aviso-caixa tom-info" style={{ marginTop: 10 }}>
          {semGeorreferenciamento.length} escola(s) com nome de município não reconhecido na malha
          oficial do IBGE e por isso não aparecem no mapa (conferir grafia na planilha importada).
        </div>
      )}
    </div>
  )
}
