import { Link } from 'react-router-dom'
import { useDados } from '../../context/DataContext'

const ROTULOS_ABA = {
  escolas: 'Escolas',
  desempenho: 'Desempenho IDEB',
  corpo_docente: 'Corpo Docente',
}

export default function FonteDadosAviso() {
  const { fontes } = useDados()
  const abasModelo = Object.entries(fontes)
    .filter(([, f]) => f.origem === 'modelo')
    .map(([aba]) => ROTULOS_ABA[aba])

  if (abasModelo.length === 0) return null

  return (
    <div className="aviso-caixa" style={{ marginBottom: 20 }}>
      <strong>Dados de demonstração em uso:</strong> {abasModelo.join(', ')} ainda{' '}
      {abasModelo.length > 1 ? 'estão' : 'está'} usando a planilha-modelo extraída da fonte
      original. Vá em{' '}
      <Link to="/importar" style={{ fontWeight: 600 }}>
        Importar dados
      </Link>{' '}
      para substituir por arquivos preenchidos.
    </div>
  )
}
