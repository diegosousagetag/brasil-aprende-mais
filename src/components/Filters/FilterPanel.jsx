import { useMemo, useState } from 'react'
import { useDados } from '../../context/DataContext'
import { useFiltros } from '../../context/FiltersContext'
import { FAIXAS_PRIORIDADE, STATUS_META, normalizarBusca } from '../../utils/format'

function opcoesUnicas(escolas, campo) {
  return Array.from(new Set(escolas.map((e) => e[campo]).filter(Boolean))).sort((a, b) =>
    a.localeCompare(b, 'pt-BR')
  )
}

export default function FilterPanel() {
  const { escolas } = useDados()
  const { filtros, atualizarFiltro, alternarValorLista, limparFiltros, filtrosAtivos } = useFiltros()
  const [buscaMunicipio, setBuscaMunicipio] = useState('')

  const municipios = useMemo(() => opcoesUnicas(escolas, 'municipio'), [escolas])
  const etapas = useMemo(() => opcoesUnicas(escolas, 'etapa'), [escolas])
  const redes = useMemo(() => opcoesUnicas(escolas, 'rede'), [escolas])
  const temSemDado = useMemo(() => escolas.some((e) => e.ideb2025 === null), [escolas])

  const municipiosVisiveis = useMemo(() => {
    if (!buscaMunicipio.trim()) return municipios
    const alvo = normalizarBusca(buscaMunicipio)
    return municipios.filter((m) => normalizarBusca(m).includes(alvo))
  }, [municipios, buscaMunicipio])

  const faixasPrioridadeVisiveis = temSemDado
    ? FAIXAS_PRIORIDADE
    : FAIXAS_PRIORIDADE.filter((f) => f.chave !== 'sem_dado')

  return (
    <div className="painel-filtros">
      <div className="grupo-filtro">
        <div className="grupo-filtro-titulo">
          <span className="rotulo-editorial">Busca</span>
        </div>
        <input
          type="text"
          className="campo-busca"
          placeholder="Escola, município ou código INEP…"
          value={filtros.busca}
          onChange={(e) => atualizarFiltro('busca', e.target.value)}
        />
      </div>

      <hr className="regra" />

      <div className="grupo-filtro">
        <div className="grupo-filtro-titulo">
          <span className="rotulo-editorial">Prioridade</span>
        </div>
        <div className="chips-prioridade">
          {faixasPrioridadeVisiveis.map((f) => (
            <button
              key={f.chave}
              type="button"
              className={`chip-prioridade${filtros.prioridades.includes(f.chave) ? ' selecionado' : ''}`}
              onClick={() => alternarValorLista('prioridades', f.chave)}
            >
              {f.rotulo}
            </button>
          ))}
        </div>
      </div>

      <hr className="regra" />

      <div className="grupo-filtro">
        <div className="grupo-filtro-titulo">
          <span className="rotulo-editorial">Status da meta</span>
        </div>
        <div className="chips-prioridade">
          {STATUS_META.map((s) => (
            <button
              key={s.chave}
              type="button"
              className={`chip-prioridade${filtros.statusMeta.includes(s.chave) ? ' selecionado' : ''}`}
              onClick={() => alternarValorLista('statusMeta', s.chave)}
            >
              {s.rotulo}
            </button>
          ))}
        </div>
      </div>

      <hr className="regra" />

      <div className="grupo-filtro">
        <div className="grupo-filtro-titulo">
          <span className="rotulo-editorial">Faixa de nota IDEB 2025</span>
          <span className="texto-mono texto-fraco" style={{ fontSize: 12 }}>
            {filtros.idebMin.toFixed(1)}–{filtros.idebMax.toFixed(1)}
          </span>
        </div>
        <div className="faixa-dupla">
          <input
            type="range"
            min={0}
            max={10}
            step={0.1}
            value={filtros.idebMin}
            onChange={(e) => {
              const v = Math.min(Number(e.target.value), filtros.idebMax)
              atualizarFiltro('idebMin', v)
            }}
          />
          <input
            type="range"
            min={0}
            max={10}
            step={0.1}
            value={filtros.idebMax}
            onChange={(e) => {
              const v = Math.max(Number(e.target.value), filtros.idebMin)
              atualizarFiltro('idebMax', v)
            }}
          />
          <div className="rotulos-extremos">
            <span>0,0</span>
            <span>10,0</span>
          </div>
        </div>
      </div>

      <hr className="regra" />

      <div className="grupo-filtro">
        <div className="grupo-filtro-titulo">
          <span className="rotulo-editorial">Etapa de ensino</span>
        </div>
        <div className="lista-checkbox" style={{ maxHeight: 'none' }}>
          {etapas.map((etapa) => (
            <label className="item-checkbox" key={etapa}>
              <input
                type="checkbox"
                checked={filtros.etapas.includes(etapa)}
                onChange={() => alternarValorLista('etapas', etapa)}
              />
              {etapa}
            </label>
          ))}
        </div>
      </div>

      <hr className="regra" />

      <div className="grupo-filtro">
        <div className="grupo-filtro-titulo">
          <span className="rotulo-editorial">Dependência administrativa</span>
        </div>
        <div className="lista-checkbox" style={{ maxHeight: 'none' }}>
          {redes.map((rede) => (
            <label className="item-checkbox" key={rede}>
              <input
                type="checkbox"
                checked={filtros.redes.includes(rede)}
                onChange={() => alternarValorLista('redes', rede)}
              />
              {rede}
            </label>
          ))}
        </div>
      </div>

      <hr className="regra" />

      <div className="grupo-filtro">
        <div className="grupo-filtro-titulo">
          <span className="rotulo-editorial">Município</span>
          <span className="texto-mono texto-fraco" style={{ fontSize: 11 }}>
            {filtros.municipios.length || 'todos'}
          </span>
        </div>
        <input
          type="text"
          className="campo-busca"
          placeholder="Filtrar lista de municípios…"
          value={buscaMunicipio}
          onChange={(e) => setBuscaMunicipio(e.target.value)}
        />
        <div className="lista-checkbox">
          {municipiosVisiveis.map((municipio) => (
            <label className="item-checkbox" key={municipio}>
              <input
                type="checkbox"
                checked={filtros.municipios.includes(municipio)}
                onChange={() => alternarValorLista('municipios', municipio)}
              />
              {municipio}
            </label>
          ))}
          {municipiosVisiveis.length === 0 && (
            <span className="texto-fraco" style={{ fontSize: 12.5 }}>
              Nenhum município encontrado.
            </span>
          )}
        </div>
      </div>

      {filtrosAtivos > 0 && (
        <button type="button" className="botao pequeno" onClick={limparFiltros}>
          Limpar filtros ({filtrosAtivos})
        </button>
      )}
    </div>
  )
}
