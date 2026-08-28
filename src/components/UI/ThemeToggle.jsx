import { useTema } from '../../context/ThemeContext'

function escuroEstaAtivo(tema) {
  if (tema === 'dark') return true
  if (tema === 'light') return false
  return typeof window !== 'undefined' && window.matchMedia?.('(prefers-color-scheme: dark)').matches
}

export default function ThemeToggle({ compacto = false }) {
  const { tema, alternarTema } = useTema()
  const escuro = escuroEstaAtivo(tema)
  const rotulo = escuro ? 'Tema claro' : 'Tema escuro'

  return (
    <button
      type="button"
      className={`botao-tema${compacto ? ' compacto' : ''}`}
      onClick={alternarTema}
      title={rotulo}
      aria-label={rotulo}
    >
      <span aria-hidden="true" className="botao-tema-icone">{escuro ? '☀' : '☾'}</span>
      {!compacto && <span>{rotulo}</span>}
    </button>
  )
}
