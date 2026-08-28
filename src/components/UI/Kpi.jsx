export default function Kpi({ rotulo, valor, legenda, tom }) {
  const classeTom = tom && tom !== 'acento' ? ` tom-${tom}` : ''
  return (
    <div className={`kpi${classeTom}`}>
      <div className="rotulo-editorial">{rotulo}</div>
      <div className="valor">{valor}</div>
      {legenda && <div className="legenda">{legenda}</div>}
    </div>
  )
}
