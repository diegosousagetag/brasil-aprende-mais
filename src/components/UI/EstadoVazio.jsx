export default function EstadoVazio({ titulo = 'Nada por aqui', children }) {
  return (
    <div className="estado-vazio">
      <strong>{titulo}</strong>
      {children && <div style={{ marginTop: 6 }}>{children}</div>}
    </div>
  )
}
