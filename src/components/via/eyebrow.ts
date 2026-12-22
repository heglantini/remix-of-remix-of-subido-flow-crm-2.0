import { createContext } from "react";

/**
 * O eyebrow das telas internas (DS SUBIDO): o nome do grupo da tela no menu (Vendas,
 * Atendimento, Conta...). A casca diz uma vez, pela rota (`eyebrowDoCaminho`); a prop
 * `eyebrow` do `CabecalhoDaTela` ganha deste valor.
 */
export const EyebrowDaTela = createContext<string | null>(null);
