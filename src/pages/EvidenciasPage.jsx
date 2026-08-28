import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import PageHeader from '../components/Layout/PageHeader'
import SchoolModal from '../components/School/SchoolModal'
import EstadoVazio from '../components/UI/EstadoVazio'
import { useDados } from '../context/DataContext'
import { calcularCompletude } from '../utils/completude'
import { formatarPercentual } from '../utils/format'

export default function EvidenciasPage() {
  const { escolas } = useDados()
  const [escolaSelecionada, setEscolaSelecionada] = useState(null)

  const completude = useMemo(() => calcularCompletude(escolas), [escolas])
  const comObservacao = useMemo(
    () => escolas.filter((e) => e.observacoesContextuais),
    [escolas]
  )

  return (
    <div>
      <PageHeader
        dateline="Painel editorial · Auditoria de evidências"
        titulo="Evidências"
        descricao="Registro de casos qualitativos observados na planilha de origem e um raio-x da completude dos dados — o que já está pronto para orientar decisão, e o que ainda depende de importação."
      />

      <div className="cartao" style={{ marginBottom: 22 }}>
        <div className="cartao-titulo">
          <h3>Casos mapeados</h3>
        </div>
        <div className="cartao-corpo">
          {comObservacao.length === 0 ? (
            <EstadoVazio titulo="Nenhuma observação contextual registrada">
              Nenhuma escola do recorte atual traz observação qualitativa na coluna
              OBSERVACOES_CONTEXTUAIS.
            </EstadoVazio>
          ) : (
            <ul className="lista-simples">
              {comObservacao.map((e) => (
                <li key={e.id} className="aviso-caixa tom-critico" style={{ cursor: 'pointer' }} onClick={() => setEscolaSelecionada(e)}>
                  <strong>{e.nomeEscola}</strong> · {e.municipio} · INEP {e.codInep}
                  <div style={{ marginTop: 4 }}>{e.observacoesContextuais}</div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      <div className="cartao">
        <div className="cartao-titulo">
          <h3>Completude dos dados por campo</h3>
        </div>
        <div className="cartao-corpo">
          <p className="texto-fraco" style={{ marginTop: 0 }}>
            Muitas colunas de contexto e de corpo docente chegaram em branco na planilha original.
            Isso não foi preenchido artificialmente: o painel mostra a lacuna para orientar a
            próxima rodada de coleta. Vá em{' '}
            <Link to="/importar" style={{ fontWeight: 600 }}>
              Importar dados
            </Link>{' '}
            assim que a planilha estiver completa.
          </p>
          <ul className="lista-simples">
            {completude.map((c) => (
              <li key={c.chave}>
                <div className="flex-linha espaco-entre" style={{ marginBottom: 4 }}>
                  <span style={{ fontSize: 13.5 }}>
                    {c.rotulo} <span className="texto-fraco" style={{ fontSize: 11.5 }}>· aba {c.aba}</span>
                  </span>
                  <span className="texto-mono" style={{ fontSize: 12.5 }}>
                    {c.preenchidos}/{c.total} · {formatarPercentual(c.percentual, 0)}
                  </span>
                </div>
                <div className="barra-progresso">
                  <span style={{ width: `${c.percentual}%` }} />
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {escolaSelecionada && (
        <SchoolModal escola={escolaSelecionada} onFechar={() => setEscolaSelecionada(null)} />
      )}
    </div>
  )
}
