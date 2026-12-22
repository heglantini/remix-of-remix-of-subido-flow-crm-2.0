import { useEffect, useState } from "react";

import { LoginStage, type StageCard } from "./LoginStage";

/** A partir daqui o palco aparece ao lado do formulário (o mesmo corte do `auth.css`). */
export const TELA_LARGA = "(min-width: 1024px)";

export const PALCO_TITULO = "Do primeiro contato à venda fechada.";
export const PALCO_LEAD = "A IA atende no WhatsApp, cada negócio anda no funil e a equipe vê quanto falta para a meta do mês.";

/** Números decorativos (o palco é `aria-hidden`): plausíveis e redondos, nunca dado real. */
export const PALCO_CARTOES: [StageCard, StageCard, StageCard] = [
  { rotulo: "Vendas fechadas · 30 dias", valor: 482.6, formato: "moeda-mil", sub: "18,4% vs. mês anterior", delta: true },
  { rotulo: "Conversas atendidas pela IA", valor: 11920, formato: "inteiro", sub: "WhatsApp · últimos 90 dias" },
  { rotulo: "Etapas do funil", valor: 6, formato: "inteiro", sub: "Com a meta do mês em cada uma" },
];

function telaLarga(): boolean {
  return typeof window !== "undefined" && !!window.matchMedia?.(TELA_LARGA).matches;
}

/**
 * O palco do Flow CRM nas telas de acesso: o `LoginStage` do kit com a promessa do produto.
 * Só monta em tela larga: abaixo de 1024 px ele não aparece, e não vale rodar a animação.
 */
export function PalcoFlow() {
  const [larga, setLarga] = useState(telaLarga);

  useEffect(() => {
    const consulta = window.matchMedia?.(TELA_LARGA);
    if (!consulta) return;
    const mudou = () => setLarga(consulta.matches);
    mudou();
    consulta.addEventListener?.("change", mudou);
    return () => consulta.removeEventListener?.("change", mudou);
  }, []);

  if (!larga) return null;
  return <LoginStage titulo={PALCO_TITULO} lead={PALCO_LEAD} cards={PALCO_CARTOES} />;
}
