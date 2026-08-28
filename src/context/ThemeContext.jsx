import { createContext, useCallback, useContext, useEffect, useState } from 'react'

const ThemeContext = createContext(null)
const CHAVE_ARMAZENAMENTO = 'ba-tema'

function prefereEscuroDoSistema() {
  return typeof window !== 'undefined' && window.matchMedia?.('(prefers-color-scheme: dark)').matches
}

function lerTemaSalvo() {
  if (typeof window === 'undefined') return 'sistema'
  try {
    return localStorage.getItem(CHAVE_ARMAZENAMENTO) || 'sistema'
  } catch {
    return 'sistema'
  }
}

/**
 * 'sistema' segue prefers-color-scheme do SO; 'light'/'dark' fixam a escolha
 * do usuário (persistida) e sobrepõem a preferência do sistema via
 * data-theme no <html>, conforme os seletores em styles/theme.css.
 */
export function ThemeProvider({ children }) {
  const [tema, setTema] = useState(lerTemaSalvo)

  useEffect(() => {
    const raiz = document.documentElement
    if (tema === 'sistema') {
      raiz.removeAttribute('data-theme')
    } else {
      raiz.setAttribute('data-theme', tema)
    }
    try {
      localStorage.setItem(CHAVE_ARMAZENAMENTO, tema)
    } catch {
      // localStorage indisponível (modo privado, cookies bloqueados etc.)
    }
  }, [tema])

  const alternarTema = useCallback(() => {
    setTema((atual) => {
      const escuroAtivo = atual === 'dark' || (atual === 'sistema' && prefereEscuroDoSistema())
      return escuroAtivo ? 'light' : 'dark'
    })
  }, [])

  return (
    <ThemeContext.Provider value={{ tema, setTema, alternarTema }}>{children}</ThemeContext.Provider>
  )
}

export function useTema() {
  const ctx = useContext(ThemeContext)
  if (!ctx) throw new Error('useTema precisa ser usado dentro de <ThemeProvider>')
  return ctx
}
