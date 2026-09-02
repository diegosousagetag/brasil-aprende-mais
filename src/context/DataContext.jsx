import { createContext, useContext, useEffect, useMemo, useState, useCallback } from 'react'
import { buscarCsv } from '../utils/csv'
import { paraNumeroPtBr, classificarPrioridade, classificarStatusMeta, chaveEscola } from '../utils/format'
import { buscarMunicipioPorNome } from '../data/municipiosIBGE'

const DataContext = createContext(null)

const URLS_MODELO = {
  escolas: '/dados-modelo/escolas.csv',
  desempenho: '/dados-modelo/desempenho-ideb.csv',
  corpo_docente: '/dados-modelo/corpo-docente.csv',
}

const CHAVES_LOCALSTORAGE = {
  escolas: 'brasil-aprende-mais:escolas',
  desempenho: 'brasil-aprende-mais:desempenho',
  corpo_docente: 'brasil-aprende-mais:corpo_docente',
}

function lerImportacaoSalva(aba) {
  try {
    const bruto = window.localStorage.getItem(CHAVES_LOCALSTORAGE[aba])
    if (!bruto) return null
    return JSON.parse(bruto)
  } catch {
    return null
  }
}

function salvarImportacao(aba, linhas, nomeArquivo) {
  try {
    window.localStorage.setItem(
      CHAVES_LOCALSTORAGE[aba],
      JSON.stringify({ linhas, nomeArquivo, importadoEm: new Date().toISOString() })
    )
  } catch {
    // localStorage indisponível (modo privado, quota etc.) — segue apenas em memória
  }
}

function limparImportacao(aba) {
  try {
    window.localStorage.removeItem(CHAVES_LOCALSTORAGE[aba])
  } catch {
    /* noop */
  }
}

const SIM = new Set(['sim', 's', 'true', '1', 'x'])
function paraBooleanoOuNulo(valor) {
  const texto = (valor ?? '').toString().trim().toLowerCase()
  if (texto === '') return null
  return SIM.has(texto)
}

export function DataProvider({ children }) {
  const [fontes, setFontes] = useState({
    escolas: { linhas: [], origem: 'carregando', nomeArquivo: null, importadoEm: null },
    desempenho: { linhas: [], origem: 'carregando', nomeArquivo: null, importadoEm: null },
    corpo_docente: { linhas: [], origem: 'carregando', nomeArquivo: null, importadoEm: null },
  })
  const [carregando, setCarregando] = useState(true)
  const [erroCarga, setErroCarga] = useState(null)

  const carregarAba = useCallback(async (aba) => {
    const salvo = lerImportacaoSalva(aba)
    if (salvo) {
      return { linhas: salvo.linhas, origem: 'importado', nomeArquivo: salvo.nomeArquivo, importadoEm: salvo.importadoEm }
    }
    const resultado = await buscarCsv(URLS_MODELO[aba])
    return { linhas: resultado.data, origem: 'modelo', nomeArquivo: null, importadoEm: null }
  }, [])

  const recarregarTudo = useCallback(async () => {
    setCarregando(true)
    setErroCarga(null)
    try {
      const [escolas, desempenho, corpoDocente] = await Promise.all([
        carregarAba('escolas'),
        carregarAba('desempenho'),
        carregarAba('corpo_docente'),
      ])
      setFontes({ escolas, desempenho, corpo_docente: corpoDocente })
    } catch (erro) {
      setErroCarga(erro.message || 'Falha ao carregar os dados.')
    } finally {
      setCarregando(false)
    }
  }, [carregarAba])

  useEffect(() => {
    recarregarTudo()
  }, [recarregarTudo])

  const importarAba = useCallback((aba, linhas, nomeArquivo) => {
    salvarImportacao(aba, linhas, nomeArquivo)
    setFontes((atual) => ({
      ...atual,
      [aba]: { linhas, origem: 'importado', nomeArquivo, importadoEm: new Date().toISOString() },
    }))
  }, [])

  const restaurarModelo = useCallback(async (aba) => {
    limparImportacao(aba)
    const resultado = await buscarCsv(URLS_MODELO[aba])
    setFontes((atual) => ({
      ...atual,
      [aba]: { linhas: resultado.data, origem: 'modelo', nomeArquivo: null, importadoEm: null },
    }))
  }, [])

  const restaurarTudo = useCallback(async () => {
    Object.keys(URLS_MODELO).forEach(limparImportacao)
    await recarregarTudo()
  }, [recarregarTudo])

  // --- junção das três abas por CÓD_INEP + ETAPA/ENSINO ---------------------
  const escolas = useMemo(() => {
    const mapaDesempenho = new Map()
    for (const linha of fontes.desempenho.linhas) {
      const chave = chaveEscola(linha.COD_INEP, linha.ETAPA_ENSINO)
      mapaDesempenho.set(chave, linha)
    }
    const mapaDocente = new Map()
    for (const linha of fontes.corpo_docente.linhas) {
      const chave = chaveEscola(linha.COD_INEP, linha.ETAPA_ENSINO)
      mapaDocente.set(chave, linha)
    }

    return fontes.escolas.linhas
      .filter((linha) => linha.COD_INEP)
      .map((linha) => {
        const chave = chaveEscola(linha.COD_INEP, linha.ETAPA_ENSINO)
        const desempenho = mapaDesempenho.get(chave) || {}
        const docente = mapaDocente.get(chave) || {}
        const ideb2025 = paraNumeroPtBr(desempenho.IDEB_2025)
        const metaPactuadaInep = paraNumeroPtBr(desempenho.META_PACTUADA_INEP)
        const municipioIbge = buscarMunicipioPorNome(linha.MUNICIPIO)

        return {
          id: chave,
          codInep: linha.COD_INEP,
          etapa: linha.ETAPA_ENSINO,
          nomeEscola: linha.NOME_ESCOLA,
          municipio: linha.MUNICIPIO,
          municipioIbgeId: municipioIbge ? municipioIbge.id : null,
          coordenadoria: linha.COORDENADORIA,
          rede: linha.REDE || 'ESTADUAL',
          localizacaoTerritorio: linha.LOCALIZACAO_TERRITORIO || null,
          tipoAcessoTransporte: linha.TIPO_ACESSO_TRANSPORTE || null,
          conectividadeInternet: linha.CONECTIVIDADE_INTERNET || null,
          possuiBiblioteca: paraBooleanoOuNulo(linha.POSSUI_BIBLIOTECA),
          possuiLabInformatica: paraBooleanoOuNulo(linha.POSSUI_LAB_INFORMATICA),
          atingidaEstiagemCheia: paraBooleanoOuNulo(linha.ATINGIDA_POR_ESTIAGEM_CHEIA_2025),
          passouReforma: paraBooleanoOuNulo(linha.PASSOU_POR_REFORMA_2025),
          observacoesContextuais: linha.OBSERVACOES_CONTEXTUAIS || null,
          frequenciaSigeam: paraNumeroPtBr(linha.PERC_FREQ_SIGEAM),

          ideb2025,
          metaPactuadaInep,
          qtdMatriculas: paraNumeroPtBr(desempenho.QTD_MATRICULAS),
          qtdTurmas: paraNumeroPtBr(desempenho.QTD_TURMAS),

          faltouProfPortugues: paraBooleanoOuNulo(docente.FALTOU_PROF_PORTUGUES_MAIS_1MES_2025),
          faltouProfMatematica: paraBooleanoOuNulo(docente.FALTOU_PROF_MATEMATICA_MAIS_1MES_2025),
          tempoGestorAnos: paraNumeroPtBr(docente.TEMPO_GESTOR_ANOS_2025),
          possuiPedagogoApoio: paraBooleanoOuNulo(docente.POSSUI_PEDAGOGO_APOIO_2025),

          prioridade: classificarPrioridade(ideb2025),
          statusMeta: classificarStatusMeta(ideb2025, metaPactuadaInep),
        }
      })
  }, [fontes])

  const valor = useMemo(
    () => ({
      escolas,
      fontes,
      carregando,
      erroCarga,
      importarAba,
      restaurarModelo,
      restaurarTudo,
    }),
    [escolas, fontes, carregando, erroCarga, importarAba, restaurarModelo, restaurarTudo]
  )

  return <DataContext.Provider value={valor}>{children}</DataContext.Provider>
}

export function useDados() {
  const ctx = useContext(DataContext)
  if (!ctx) throw new Error('useDados precisa ser usado dentro de <DataProvider>')
  return ctx
}
