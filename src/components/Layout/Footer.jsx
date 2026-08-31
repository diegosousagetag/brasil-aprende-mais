// A arte oficial vem em tons de azul claro sobre fundo transparente, por
// isso o rodapé usa um azul-marinho fixo (ver .rodape-app em theme.css) —
// assim a logo fica legível tanto no tema claro quanto no escuro do painel.
export default function Footer() {
  return (
    <footer className="rodape-app">
      <img
        className="rodape-app-logo"
        src="https://avam.seduc.am.gov.br/img/copyright.svg"
        alt="Secretaria de Estado de Educação e Desporto do Amazonas — todos os direitos reservados"
        loading="lazy"
      />
    </footer>
  )
}
