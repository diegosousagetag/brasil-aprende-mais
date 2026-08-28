export default function PageHeader({ dateline, titulo, descricao, acoes }) {
  return (
    <header className="cabecalho-pagina">
      <div>
        {dateline && <div className="dateline">{dateline}</div>}
        <h2>{titulo}</h2>
        {descricao && <p>{descricao}</p>}
      </div>
      {acoes && <div className="flex-linha gap-8">{acoes}</div>}
    </header>
  )
}
