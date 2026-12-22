import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { bloco, lerCss } from "@/test/css";
import { MolduraOnboarding, PainelOnboarding } from "./MolduraOnboarding";

describe("MolduraOnboarding", () => {
  it("o painel é um aside com a marca e a narrativa, antes do conteúdo no main; não há barra de topo", () => {
    const { container } = render(
      <MolduraOnboarding
        testId="moldura"
        painel={<PainelOnboarding titulo="Seu CRM pronto para vender" descricao="Dá para parar." testIdMarca="marca-x" />}
      >
        <p>conteúdo</p>
      </MolduraOnboarding>,
    );
    expect(screen.getByTestId("moldura")).toHaveAttribute("data-identidade", "via");
    const painel = screen.getByRole("complementary", { name: "Seu CRM pronto para vender" });
    expect(painel.tagName).toBe("ASIDE");
    expect(within(painel).getByTestId("marca-x")).toBeInTheDocument();
    expect(within(painel).getByText("Dá para parar.")).toBeInTheDocument();
    const conteudo = screen.getByRole("main");
    expect(within(conteudo).getByText("conteúdo")).toBeInTheDocument();
    expect(painel.compareDocumentPosition(conteudo) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(container.querySelector("header")).toBeNull();
  });

  it("recolhido, o painel sai do alcance do teclado e do leitor de tela", () => {
    const { container } = render(<PainelOnboarding titulo="t" descricao="d" recolhido />);
    const painel = container.querySelector("aside");
    expect(painel).toHaveAttribute("data-recolhe");
    expect(painel).toHaveAttribute("aria-hidden", "true");
    expect(painel).toHaveAttribute("inert");
  });

  it("CSS: o painel navy fica preso à esquerda só a partir de 1024 px; abaixo, segue no fluxo; o conteúdo tem 40 px de lado no cinza 50", () => {
    const css = lerCss("components/setup/MolduraOnboarding.module.css");
    const [faixa, largo] = css.split("@media (min-width: 1024px)");
    expect(largo).toBeDefined();
    // Na faixa compacta nada fica preso no topo.
    expect(faixa).not.toMatch(/position:\s*(sticky|fixed)/);
    expect(bloco(largo, ".painel")).toMatch(/position: sticky;[\s\S]*background: linear-gradient\(165deg, var\(--via-navy-deep\)/);
    expect(bloco(largo, ".pagina")).toContain("grid-template-columns: var(--via-painel-onboarding) minmax(0, 1fr)");
    expect(bloco(largo, ".palco")).toContain("padding-inline: var(--via-space-10, 40px)");
    expect(bloco(faixa, ".palco")).toContain("background: var(--via-gray-50)");
    // A página nunca rola de lado.
    expect(bloco(faixa, ".pagina")).toContain("overflow-x: clip");
  });
});
