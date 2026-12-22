import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Switch } from "./switch";

// A varredura do hover de 19/11: o interruptor desligado tinha 1,6:1 parado.
describe("Switch", () => {
  it("desligado fica no tom da borda de campo (3,1:1 sobre o branco), e o hover escurece", () => {
    render(<Switch aria-label="Ligar" />);
    const el = screen.getByRole("switch", { name: "Ligar" });
    expect(el).toHaveAttribute("data-state", "unchecked");
    expect(el.className).toContain("data-[state=unchecked]:bg-[color:var(--via-borda-campo)]");
    expect(el.className).toContain("enabled:data-[state=unchecked]:hover:bg-[color:var(--via-tinta-3)]");
    expect(el.className).not.toContain("data-[state=unchecked]:bg-input");
  });

  it("no toque, a área de clique tem 40 px de altura (24 do desenho e 8 invisíveis em cima e embaixo)", () => {
    render(<Switch aria-label="Ligar" />);
    const el = screen.getByRole("switch", { name: "Ligar" });
    expect(el.className).toContain("h-6");
    for (const classe of ["relative", "before:absolute", "before:inset-x-0", "before:-inset-y-2"]) {
      expect(el.className.split(" ")).toContain(classe);
    }
  });
});
