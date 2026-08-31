import { useEffect, useState } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import Sidebar from './Sidebar'
import Footer from './Footer'
import ThemeToggle from '../UI/ThemeToggle'

export default function AppShell() {
  const [menuAberto, setMenuAberto] = useState(false)
  const location = useLocation()

  // Fecha o menu ao trocar de rota (ex.: clique num item de navegação no mobile)
  useEffect(() => {
    setMenuAberto(false)
  }, [location.pathname])

  // Trava o scroll do conteúdo atrás enquanto o menu mobile está aberto
  useEffect(() => {
    document.body.style.overflow = menuAberto ? 'hidden' : ''
    return () => {
      document.body.style.overflow = ''
    }
  }, [menuAberto])

  return (
    <div className={`app-shell${menuAberto ? ' menu-aberto' : ''}`}>
      <header className="barra-mobile">
        <button
          type="button"
          className="botao-menu"
          aria-label={menuAberto ? 'Fechar menu' : 'Abrir menu'}
          aria-expanded={menuAberto}
          onClick={() => setMenuAberto((v) => !v)}
        >
          <span />
          <span />
          <span />
        </button>
        <span className="barra-mobile-marca">Brasil Aprende+</span>
        <ThemeToggle compacto />
      </header>

      {menuAberto && <div className="fundo-menu" onClick={() => setMenuAberto(false)} />}

      <Sidebar />

      <main className="conteudo-principal">
        <Outlet />
        <Footer />
      </main>
    </div>
  )
}
