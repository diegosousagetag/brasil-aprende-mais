import { useRef, useState } from 'react'
import { analisarCsv, identificarAba, normalizarCabecalho } from '../../utils/csv'

function formatarData(iso) {
  if (!iso) return null
  return new Date(iso).toLocaleString('pt-BR')
}

// Decodifica o arquivo tentando UTF-8 primeiro; se os bytes não forem UTF-8
// válido, cai para Windows-1252 (o "ANSI" que o Excel em pt-BR usa por
// padrão ao salvar como CSV). `arquivo.text()` sempre assume UTF-8 e, nesse
// caso, substitui cada acento por "�" (U+FFFD) de forma irreversível — por
// isso decodificamos os bytes brutos manualmente em vez de usar esse atalho.
async function lerTextoComEncodingAutomatico(arquivo) {
  const bytes = await arquivo.arrayBuffer()
  try {
    return new TextDecoder('utf-8', { fatal: true }).decode(bytes)
  } catch {
    return new TextDecoder('windows-1252').decode(bytes)
  }
}

async function lerArquivoComoLinhas(arquivo) {
  const texto = await lerTextoComEncodingAutomatico(arquivo)
  if (arquivo.name.toLowerCase().endsWith('.json')) {
    const conteudo = JSON.parse(texto)
    const linhas = Array.isArray(conteudo) ? conteudo : conteudo.data || conteudo.linhas
    if (!Array.isArray(linhas)) throw new Error('JSON precisa ser uma lista de registros (array).')
    return linhas.map((linha) => {
      const normalizado = {}
      for (const [chave, valor] of Object.entries(linha)) {
        normalizado[normalizarCabecalho(chave)] = typeof valor === 'string' ? valor.trim() : valor
      }
      return normalizado
    })
  }
  const resultado = await analisarCsv(texto)
  return resultado.data
}

export default function ImportCard({ titulo, descricao, aba, colunasObrigatorias, statusAtual, urlModelo, aoImportar, aoRestaurar }) {
  const inputRef = useRef(null)
  const [pre, setPre] = useState(null) // { linhas, colunas, faltando, nomeArquivo }
  const [erro, setErro] = useState(null)
  const [processando, setProcessando] = useState(false)

  async function aoSelecionarArquivo(evt) {
    const arquivo = evt.target.files?.[0]
    if (!arquivo) return
    setErro(null)
    setProcessando(true)
    try {
      const linhas = await lerArquivoComoLinhas(arquivo)
      if (linhas.length === 0) throw new Error('O arquivo não tem nenhuma linha de dados.')
      const colunas = Object.keys(linhas[0])
      const faltando = colunasObrigatorias.filter((c) => !colunas.includes(c))
      const abaDetectada = identificarAba(colunas)
      const abaDivergente = abaDetectada && abaDetectada !== aba ? abaDetectada : null
      setPre({ linhas, colunas, faltando, nomeArquivo: arquivo.name, abaDivergente })
    } catch (e) {
      setErro(e.message || 'Não foi possível ler o arquivo.')
      setPre(null)
    } finally {
      setProcessando(false)
    }
  }

  function confirmar() {
    if (!pre) return
    aoImportar(aba, pre.linhas, pre.nomeArquivo)
    setPre(null)
    if (inputRef.current) inputRef.current.value = ''
  }

  function cancelar() {
    setPre(null)
    setErro(null)
    if (inputRef.current) inputRef.current.value = ''
  }

  return (
    <div className="cartao">
      <div className="cartao-titulo">
        <h3>{titulo}</h3>
        <span className={`pilula tom-${statusAtual.origem === 'importado' ? 'adequada' : 'alerta'}`}>
          <span className="ponto" />
          {statusAtual.origem === 'importado' ? 'Dados importados' : 'Planilha-modelo'}
        </span>
      </div>
      <div className="cartao-corpo" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <p className="texto-fraco" style={{ margin: 0 }}>
          {descricao}
        </p>

        <div className="texto-mono texto-fraco" style={{ fontSize: 12 }}>
          {statusAtual.linhas.length} linha(s) carregada(s)
          {statusAtual.origem === 'importado' && (
            <>
              {' '}
              · arquivo <strong>{statusAtual.nomeArquivo}</strong> · importado em{' '}
              {formatarData(statusAtual.importadoEm)}
            </>
          )}
        </div>

        <div className="flex-linha gap-8" style={{ flexWrap: 'wrap' }}>
          <a href={urlModelo} download className="botao pequeno">
            ⬇ Baixar modelo (.csv)
          </a>
          <label className="botao pequeno primario" style={{ cursor: 'pointer' }}>
            ⇪ Selecionar arquivo (.csv/.json)
            <input
              ref={inputRef}
              type="file"
              accept=".csv,.json"
              onChange={aoSelecionarArquivo}
              style={{ display: 'none' }}
            />
          </label>
          {statusAtual.origem === 'importado' && (
            <button className="botao pequeno fantasma" onClick={() => aoRestaurar(aba)}>
              ↺ Restaurar modelo
            </button>
          )}
        </div>

        {processando && <span className="texto-fraco" style={{ fontSize: 12.5 }}>Lendo arquivo…</span>}

        {erro && <div className="aviso-caixa tom-critico">{erro}</div>}

        {pre && (
          <div className="aviso-caixa tom-info" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div>
              <strong>{pre.nomeArquivo}</strong> · {pre.linhas.length} linha(s) · {pre.colunas.length} coluna(s)
            </div>
            {pre.abaDivergente && (
              <div>
                ⚠ Este arquivo parece pertencer à aba <strong>{pre.abaDivergente.replace('_', ' ')}</strong>,
                não a esta. Confira antes de aplicar.
              </div>
            )}
            {pre.faltando.length > 0 && (
              <div>
                ⚠ Colunas obrigatórias ausentes: <strong>{pre.faltando.join(', ')}</strong>. A
                importação ainda pode ser aplicada, mas esses campos ficarão sem valor.
              </div>
            )}
            <div className="tabela-wrap" style={{ maxHeight: 160 }}>
              <table className="tabela-editorial" style={{ fontSize: 11.5 }}>
                <thead>
                  <tr>
                    {pre.colunas.slice(0, 6).map((c) => (
                      <th key={c}>{c}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {pre.linhas.slice(0, 4).map((linha, i) => (
                    <tr key={i}>
                      {pre.colunas.slice(0, 6).map((c) => (
                        <td key={c}>{String(linha[c] ?? '')}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="flex-linha gap-8">
              <button className="botao pequeno primario" onClick={confirmar}>
                Aplicar e atualizar painel
              </button>
              <button className="botao pequeno fantasma" onClick={cancelar}>
                Cancelar
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
