import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import PrioridadeBadge from '../UI/PrioridadeBadge'
import StatusMetaBadge from '../UI/StatusMetaBadge'
import EstadoVazio from '../UI/EstadoVazio'
import { formatarIdeb, formatarPercentual } from '../../utils/format'

const COLUNAS = [
  { chave: 'ideb2025', rotulo: 'IDEB 2025' },
  { chave: 'frequenciaSigeam', rotulo: 'Frequência' },
  { chave: 'nomeEscola', rotulo: 'Escola' },
  { chave: 'municipio', rotulo: 'Município' },
]

export default function RankingTable({ escolas, onSelecionar, limite, mostrarLinkDetalhe = true }) {
  const [ordenarPor, setOrdenarPor] = useState('ideb2025')
  const [direcao, setDirecao] = useState('asc')

  const ordenadas = useMemo(() => {
    const copia = [...escolas]
    copia.sort((a, b) => {
      const va = a[ordenarPor]
      const vb = b[ordenarPor]
      if (va === null && vb === null) return 0
      if (va === null) return 1
      if (vb === null) return -1
      if (typeof va === 'string') {
        return direcao === 'asc' ? va.localeCompare(vb, 'pt-BR') : vb.localeCompare(va, 'pt-BR')
      }
      return direcao === 'asc' ? va - vb : vb - va
    })
    return limite ? copia.slice(0, limite) : copia
  }, [escolas, ordenarPor, direcao, limite])

  function alternarOrdenacao(chave) {
    if (ordenarPor === chave) {
      setDirecao((d) => (d === 'asc' ? 'desc' : 'asc'))
    } else {
      setOrdenarPor(chave)
      setDirecao('asc')
    }
  }

  if (escolas.length === 0) {
    return (
      <EstadoVazio titulo="Nenhuma escola encontrada">
        Ajuste os filtros no painel lateral para ampliar o resultado.
      </EstadoVazio>
    )
  }

  return (
    <div className="tabela-wrap">
      <table className="tabela-editorial">
        <thead>
          <tr>
            <th>#</th>
            {COLUNAS.map((c) => (
              <th
                key={c.chave}
                onClick={() => alternarOrdenacao(c.chave)}
                style={{ cursor: 'pointer' }}
                title="Ordenar"
              >
                {c.rotulo} {ordenarPor === c.chave ? (direcao === 'asc' ? '↑' : '↓') : ''}
              </th>
            ))}
            <th>Etapa</th>
            <th>Status da meta</th>
            <th>Prioridade</th>
            {mostrarLinkDetalhe && <th></th>}
          </tr>
        </thead>
        <tbody>
          {ordenadas.map((e, i) => (
            <tr key={e.id} onClick={() => onSelecionar?.(e)}>
              <td className="posicao-ranking">{i + 1}</td>
              <td>
                <span className="ideb-numero">{formatarIdeb(e.ideb2025)}</span>
              </td>
              <td>{formatarPercentual(e.frequenciaSigeam, 1)}</td>
              <td>
                <div className="nome-escola-cel">
                  <strong>{e.nomeEscola}</strong>
                  <span>INEP {e.codInep} · {e.coordenadoria}</span>
                </div>
              </td>
              <td>{e.municipio}</td>
              <td>{e.etapa}</td>
              <td>
                <StatusMetaBadge status={e.statusMeta} />
              </td>
              <td>
                <PrioridadeBadge prioridade={e.prioridade} />
              </td>
              {mostrarLinkDetalhe && (
                <td>
                  <Link
                    to={`/escola/${e.id}`}
                    className="botao pequeno fantasma"
                    onClick={(evt) => evt.stopPropagation()}
                  >
                    Ver ficha →
                  </Link>
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
