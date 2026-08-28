// Auditoria de completude de dados: para cada campo relevante, calcula quantas
// escolas têm valor preenchido. Isso transforma uma limitação real da
// planilha de origem (muitas colunas de contexto/corpo docente vieram em
// branco) num indicador honesto de "o que falta importar", em vez de
// simplesmente inventar números.
export const CAMPOS_AUDITADOS = [
  { chave: 'ideb2025', rotulo: 'IDEB 2025', aba: 'Desempenho IDEB' },
  { chave: 'localizacaoTerritorio', rotulo: 'Localização/Território', aba: 'Escolas' },
  { chave: 'tipoAcessoTransporte', rotulo: 'Tipo de acesso/transporte', aba: 'Escolas' },
  { chave: 'conectividadeInternet', rotulo: 'Conectividade de internet', aba: 'Escolas' },
  { chave: 'possuiBiblioteca', rotulo: 'Possui biblioteca', aba: 'Escolas' },
  { chave: 'possuiLabInformatica', rotulo: 'Possui laboratório de informática', aba: 'Escolas' },
  { chave: 'atingidaEstiagemCheia', rotulo: 'Atingida por estiagem/cheia (2025)', aba: 'Escolas' },
  { chave: 'passouReforma', rotulo: 'Passou por reforma (2025)', aba: 'Escolas' },
  { chave: 'metaPactuadaInep', rotulo: 'Meta pactuada Inep', aba: 'Desempenho IDEB' },
  { chave: 'qtdMatriculas', rotulo: 'Quantidade de matrículas', aba: 'Desempenho IDEB' },
  { chave: 'qtdTurmas', rotulo: 'Quantidade de turmas', aba: 'Desempenho IDEB' },
  { chave: 'faltouProfPortugues', rotulo: 'Falta de professor(a) de Português', aba: 'Corpo Docente' },
  { chave: 'faltouProfMatematica', rotulo: 'Falta de professor(a) de Matemática', aba: 'Corpo Docente' },
  { chave: 'tempoGestorAnos', rotulo: 'Tempo do(a) gestor(a) na escola', aba: 'Corpo Docente' },
  { chave: 'possuiPedagogoApoio', rotulo: 'Possui pedagogo(a)/apoio pedagógico', aba: 'Corpo Docente' },
]

export function calcularCompletude(escolas) {
  const total = escolas.length || 1
  return CAMPOS_AUDITADOS.map((campo) => {
    const preenchidos = escolas.filter((e) => {
      const v = e[campo.chave]
      return v !== null && v !== undefined && v !== ''
    }).length
    return { ...campo, preenchidos, total, percentual: (preenchidos / total) * 100 }
  })
}
