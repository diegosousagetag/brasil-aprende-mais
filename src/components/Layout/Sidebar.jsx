import { NavLink } from 'react-router-dom'
import { useDados } from '../../context/DataContext'
import ThemeToggle from '../UI/ThemeToggle'

const ITENS_NAV = [
  { to: '/', rotulo: 'Visão geral', icone: '◆', fim: true },
  { to: '/mapa', rotulo: 'Mapa territorial', icone: '⬢' },
  { to: '/ranking', rotulo: 'Ranking de escolas', icone: '▤' },
  { to: '/corpo-docente', rotulo: 'Corpo docente', icone: '◫' },
  { to: '/evidencias', rotulo: 'Evidências', icone: '▣' },
]

export default function Sidebar() {
  const { escolas } = useDados()
  const total = escolas.length

  return (
    <aside className="barra-lateral">
      <div className="marca">
        <div className="selo">
          <span className="selo-icone">BA</span>
          <div>
            <h1>Brasil Aprende+</h1>
          </div>
        </div>
        <span className="subtitulo">Painel Editorial · Rede Estadual · AM</span>
      </div>

      <nav className="nav-secao">
        <div className="nav-secao-titulo">Painel</div>
        <ul className="nav-lista">
          {ITENS_NAV.map((item) => (
            <li key={item.to}>
              <NavLink
                to={item.to}
                end={item.fim}
                className={({ isActive }) => `nav-link${isActive ? ' ativo' : ''}`}
              >
                <span className="icone">{item.icone}</span>
                {item.rotulo}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>

      <nav className="nav-secao">
        <div className="nav-secao-titulo">Dados</div>
        <ul className="nav-lista">
          <li>
            <NavLink to="/importar" className={({ isActive }) => `nav-link${isActive ? ' ativo' : ''}`}>
              <span className="icone">⇪</span>
              Importar dados
            </NavLink>
          </li>
        </ul>
      </nav>

      <div className="rodape-lateral">
        <ThemeToggle />
        <div className="flex-linha espaco-entre" style={{ margin: '14px 0 6px' }}>
          <span>Registros carregados</span>
          <strong className="texto-mono">{total}</strong>
        </div>
        Dados: Escolas · Corpo Docente · Desempenho IDEB, relacionados por CÓD_INEP. Ano de
        referência 2025.
      </div>
    </aside>
  )
}
