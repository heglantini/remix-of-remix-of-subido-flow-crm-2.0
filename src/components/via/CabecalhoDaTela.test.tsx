import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { CabecalhoDaTela } from "./CabecalhoDaTela";
import { EyebrowDaTela } from "./eyebrow";

describe("CabecalhoDaTela", () => {
  it("o título é o h1 da tela, com o resumo ao lado, as ações à direita e as ferramentas embaixo", () => {
    const { container } = render(
      <CabecalhoDaTela titulo="Contatos" resumo="12 contatos" acoes={<button type="button">Novo contato</button>}>
        <input aria-label="Buscar" />
      </CabecalhoDaTela>,
    );
    const cabecalho = container.firstElementChild as HTMLElement;
    expect(within(cabecalho).getByRole("heading", { level: 1, name: "Contatos" })).toBeInTheDocument();
    expect(within(cabecalho).getByText("12 contatos")).toBeInTheDocument();
    expect(within(cabecalho).getByRole("button", { name: "Novo contato" })).toBeInTheDocument();
    expect(within(cabecalho).getByRole("textbox", { name: "Buscar" })).toBeInTheDocument();
  });

  it("o título leva o testid pedido, para a e2e achar o nome da ficha", () => {
    render(<CabecalhoDaTela titulo="Ana Souza" testIdTitulo="contact-detail-nome" />);
    expect(screen.getByTestId("contact-detail-nome")).toHaveTextContent("Ana Souza");
    expect(screen.getByTestId("contact-detail-nome").tagName).toBe("H1");
  });

  it("sem ferramentas, não sobra linha vazia", () => {
    const { container } = render(<CabecalhoDaTela titulo="Dashboard" />);
    const cabecalho = container.firstElementChild as HTMLElement;
    expect(cabecalho.children).toHaveLength(1);
  });

  it("não é header: a tela não tem barra de topo, nem quando o título rola para fora da vista", () => {
    const { container } = render(<CabecalhoDaTela titulo="Usuários" />);
    expect(container.querySelector("header")).toBeNull();
    expect(screen.queryByRole("banner")).not.toBeInTheDocument();
    expect(container.firstElementChild?.tagName).toBe("DIV");
  });

  it("entra na coreografia da tela: a linha do título primeiro, as ferramentas depois", () => {
    const { container } = render(
      <CabecalhoDaTela titulo="Dashboard">
        <span>filtros</span>
      </CabecalhoDaTela>,
    );
    const blocos = container.querySelectorAll("[data-entrada]");
    expect(blocos).toHaveLength(2);
    expect((blocos[0] as HTMLElement).style.getPropertyValue("--via-ordem")).toBe("0");
    expect((blocos[1] as HTMLElement).style.getPropertyValue("--via-ordem")).toBe("1");
  });

  it("o eyebrow vem da casca (o grupo da tela no menu), acima do título", () => {
    render(
      <EyebrowDaTela.Provider value="Vendas">
        <CabecalhoDaTela titulo="Contatos" />
      </EyebrowDaTela.Provider>,
    );
    const eyebrow = screen.getByTestId("cabecalho-eyebrow");
    expect(eyebrow).toHaveTextContent("Vendas");
    const titulo = screen.getByRole("heading", { level: 1, name: "Contatos" });
    expect(eyebrow.compareDocumentPosition(titulo) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    // o eyebrow não é título: a tela continua com um h1 só
    expect(screen.getAllByRole("heading")).toHaveLength(1);
  });

  it("a prop eyebrow ganha da casca, e null tira o eyebrow", () => {
    const { unmount } = render(
      <EyebrowDaTela.Provider value="Vendas">
        <CabecalhoDaTela titulo="Ficha" eyebrow="Atendimento" />
      </EyebrowDaTela.Provider>,
    );
    expect(screen.getByTestId("cabecalho-eyebrow")).toHaveTextContent("Atendimento");
    unmount();
    render(
      <EyebrowDaTela.Provider value="Vendas">
        <CabecalhoDaTela titulo="Ficha" eyebrow={null} />
      </EyebrowDaTela.Provider>,
    );
    expect(screen.queryByTestId("cabecalho-eyebrow")).not.toBeInTheDocument();
  });

  it("fora da casca e sem a prop, não há eyebrow", () => {
    render(<CabecalhoDaTela titulo="Dashboard" />);
    expect(screen.queryByTestId("cabecalho-eyebrow")).not.toBeInTheDocument();
  });
});
