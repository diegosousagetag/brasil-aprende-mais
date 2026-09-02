export default function StatusMetaBadge({ status }) {
  if (!status) return null
  return (
    <span className={`pilula tom-${status.tom}`}>
      <span className="ponto" />
      {status.rotulo}
    </span>
  )
}
