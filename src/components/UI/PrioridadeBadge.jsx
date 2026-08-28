export default function PrioridadeBadge({ prioridade }) {
  if (!prioridade) return null
  return (
    <span className={`pilula tom-${prioridade.chave}`}>
      <span className="ponto" />
      {prioridade.rotulo}
    </span>
  )
}
