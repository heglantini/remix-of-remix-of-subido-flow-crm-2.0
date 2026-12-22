import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Marca } from "./Marca";

describe("Marca", () => {
  it("é a logo SUBIDO AI, vetorial, com o nome para o leitor de tela", () => {
    render(<Marca />);
    const logo = screen.getByTestId("marca");
    expect(logo.tagName.toLowerCase()).toBe("svg");
    expect(logo).toHaveAttribute("role", "img");
    expect(logo).toHaveAttribute("aria-label", "subido AI");
    expect(within(logo as unknown as HTMLElement).getByTitle("subido AI")).toBeInTheDocument();
    // Nada da marca antiga: nem o arquivo, nem o nome.
    expect(document.querySelector("img")).toBeNull();
    expect(document.body).not.toHaveTextContent(/Viver de IA/);
  });

  it("a altura vem do className e o testId fica na raiz", () => {
    render(<Marca className="h-6 w-auto sm:h-7" testId="setup-marca" />);
    expect(screen.getByTestId("setup-marca")).toHaveClass("h-6", "w-auto", "sm:h-7");
  });

  it("com o produto, o nome dele fica sob a logo", () => {
    render(<Marca produto="Flow CRM" testId="studio-marca" />);
    const marca = screen.getByTestId("studio-marca");
    expect(marca).toHaveTextContent("Flow CRM");
    expect(within(marca).getByRole("img", { name: "subido AI" })).toBeInTheDocument();
  });
});
