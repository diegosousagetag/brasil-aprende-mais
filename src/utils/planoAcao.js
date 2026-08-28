// Gera sugestões de ação a partir das condições observadas da escola. É um
// ponto de partida heurístico (baseado nos indicadores disponíveis), não um
// plano de ação oficial — o texto deixa isso explícito na interface.
export function gerarSugestoesPlanoAcao(escola) {
  const sugestoes = []

  if (escola.ideb2025 !== null && escola.ideb2025 < 3) {
    sugestoes.push({
      tom: 'critico',
      texto:
        'IDEB abaixo de 3,0: priorizar intervenção pedagógica intensiva e acompanhamento quinzenal pela coordenadoria regional.',
    })
  } else if (escola.ideb2025 !== null && escola.ideb2025 < 5) {
    sugestoes.push({
      tom: 'alerta',
      texto: 'IDEB abaixo da referência do painel (5,0): incluir na rodada de monitoramento trimestral.',
    })
  }

  if (escola.faltouProfPortugues === true) {
    sugestoes.push({
      tom: 'critico',
      texto: 'Regularizar a lotação de professor(a) de Língua Portuguesa — vacância superior a 1 mês em 2025.',
    })
  }
  if (escola.faltouProfMatematica === true) {
    sugestoes.push({
      tom: 'critico',
      texto: 'Regularizar a lotação de professor(a) de Matemática — vacância superior a 1 mês em 2025.',
    })
  }
  if (escola.possuiPedagogoApoio === false) {
    sugestoes.push({ tom: 'alerta', texto: 'Alocar apoio pedagógico dedicado à unidade.' })
  }
  if (escola.tempoGestorAnos !== null && escola.tempoGestorAnos < 1) {
    sugestoes.push({
      tom: 'info',
      texto: 'Gestão recente na unidade: prever mentoria/onboarding junto à coordenadoria.',
    })
  }
  if (escola.atingidaEstiagemCheia === true) {
    sugestoes.push({
      tom: 'alerta',
      texto: 'Escola atingida por estiagem/cheia em 2025: mapear plano de contingência de calendário letivo.',
    })
  }
  if (escola.possuiBiblioteca === false) {
    sugestoes.push({ tom: 'info', texto: 'Unidade sem biblioteca: avaliar viabilidade de sala de leitura.' })
  }
  if (escola.possuiLabInformatica === false) {
    sugestoes.push({ tom: 'info', texto: 'Unidade sem laboratório de informática: avaliar inclusão digital alternativa.' })
  }
  if (escola.observacoesContextuais) {
    sugestoes.push({
      tom: 'critico',
      texto: 'Escola já sinalizada em investigação de baixas médias: priorizar visita técnica presencial.',
    })
  }

  if (sugestoes.length === 0) {
    sugestoes.push({
      tom: 'info',
      texto:
        'Nenhum indicador de risco adicional identificado com os dados disponíveis. Aprofunde o diagnóstico assim que a aba Corpo Docente for importada com valores reais.',
    })
  }

  return sugestoes
}
