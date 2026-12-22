import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { ErrorBoundary } from "./ErrorBoundary";

function Quebra(): never {
  throw new Error("Cannot read properties of undefined (reading 'map')");
}

describe("ErrorBoundary", () => {
  let log: ReturnType<typeof vi.spyOn>;
  beforeEach(() => {
    log = vi.spyOn(console, "error").mockImplementation(() => {});
  });
  afterEach(() => log.mockRestore());

  it("diz o que aconteceu e o que fazer, sem a mensagem crua da exceção na tela", () => {
    render(
      <ErrorBoundary moduleName="Contatos">
        <Quebra />
      </ErrorBoundary>,
    );
    expect(screen.getByRole("heading", { name: "Algo deu errado em Contatos" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Tentar novamente/ })).toBeInTheDocument();
    expect(screen.queryByText(/Cannot read properties/)).not.toBeInTheDocument();
    // o detalhe técnico fica no console
    expect(log).toHaveBeenCalledWith("[ErrorBoundary]", expect.any(Error), expect.anything());
  });
});
