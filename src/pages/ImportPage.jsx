import PageHeader from '../components/Layout/PageHeader'
import ImportCard from '../components/Import/ImportCard'
import { useDados } from '../context/DataContext'

const DEFINICOES = [
  {
    aba: 'escolas',
    titulo: 'Escolas',
    urlModelo: '/dados-modelo/escolas.csv',
    descricao:
      'Identificação, rede, coordenadoria, infraestrutura (biblioteca, laboratório, transporte, conectividade, obras) e frequência escolar (PERC_FREQ_SIGEAM). Uma linha por CÓD_INEP + ETAPA_ENSINO.',
    colunasObrigatorias: ['COD_INEP', 'NOME_ESCOLA', 'ETAPA_ENSINO', 'MUNICIPIO'],
  },
  {
    aba: 'desempenho',
    titulo: 'Desempenho IDEB',
    urlModelo: '/dados-modelo/desempenho-ideb.csv',
    descricao:
      'Nota do IDEB por edição, meta pactuada junto ao Inep e volume de matrículas/turmas. O status "Meta atingida/não atingida" é calculado automaticamente a partir do IDEB e da meta. Junta-se às Escolas por CÓD_INEP + ETAPA_ENSINO.',
    colunasObrigatorias: ['COD_INEP', 'ETAPA_ENSINO', 'IDEB_2025'],
  },
  {
    aba: 'corpo_docente',
    titulo: 'Corpo Docente',
    urlModelo: '/dados-modelo/corpo-docente.csv',
    descricao:
      'Continuidade docente (Português/Matemática), tempo de gestão e apoio pedagógico. Junta-se às Escolas por CÓD_INEP + ETAPA_ENSINO.',
    colunasObrigatorias: ['COD_INEP', 'ETAPA_ENSINO'],
  },
]

export default function ImportPage() {
  const { fontes, importarAba, restaurarModelo, restaurarTudo } = useDados()

  return (
    <div>
      <PageHeader
        dateline="Painel editorial · Fonte de dados"
        titulo="Importar dados"
        descricao="Substitua a planilha-modelo pelos arquivos reais preenchidos pela equipe. O painel inteiro (mapa, ranking, corpo docente e evidências) é recalculado assim que uma aba é importada — sem precisar recarregar a página."
        acoes={
          <button className="botao pequeno fantasma" onClick={restaurarTudo}>
            ↺ Restaurar as 3 abas para o modelo
          </button>
        }
      />

      <div className="aviso-caixa tom-info" style={{ marginBottom: 20 }}>
        <strong>Como funciona:</strong> cada aba é lida como CSV (separador <code>;</code>, decimal
        com vírgula) ou JSON (lista de objetos com as mesmas colunas). Os arquivos ficam salvos no
        navegador (localStorage) — ao publicar em produção, o ideal é gerar esses três arquivos a
        partir da planilha oficial e enviá-los aqui uma vez por atualização de ciclo.
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
        {DEFINICOES.map((def) => (
          <ImportCard
            key={def.aba}
            titulo={def.titulo}
            descricao={def.descricao}
            aba={def.aba}
            urlModelo={def.urlModelo}
            colunasObrigatorias={def.colunasObrigatorias}
            statusAtual={fontes[def.aba]}
            aoImportar={importarAba}
            aoRestaurar={restaurarModelo}
          />
        ))}
      </div>
    </div>
  )
}
