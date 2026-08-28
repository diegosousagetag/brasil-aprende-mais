import { useEffect, useState } from 'react'

let cachePromessa = null

// Carrega uma única vez (mesmo com múltiplos componentes montados) o GeoJSON
// oficial do IBGE com os limites municipais do Amazonas.
function carregarMalha() {
  if (!cachePromessa) {
    cachePromessa = fetch('/data/am_municipios.geojson')
      .then((r) => {
        if (!r.ok) throw new Error(`HTTP ${r.status}`)
        return r.json()
      })
  }
  return cachePromessa
}

export function useMalhaMunicipal() {
  const [estado, setEstado] = useState({ carregando: true, erro: null, geojson: null })

  useEffect(() => {
    let ativo = true
    carregarMalha()
      .then((geojson) => {
        if (ativo) setEstado({ carregando: false, erro: null, geojson })
      })
      .catch((erro) => {
        if (ativo) setEstado({ carregando: false, erro: erro.message, geojson: null })
      })
    return () => {
      ativo = false
    }
  }, [])

  return estado
}
