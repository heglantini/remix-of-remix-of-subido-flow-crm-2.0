import type { ReactNode } from "react";

import { Marca } from "@/components/Marca";
import "@/styles/ds/auth.css";

import { PalcoFlow } from "./PalcoFlow";

/**
 * Moldura das telas de acesso no DS SUBIDO (entrar, criar conta, redefinir senha, aguardando
 * aprovação): a coluna da esquerda com a marca e o conteúdo, e o palco navy animado à direita
 * em telas largas. A mesma do My Dashboard.
 *
 * O conteúdo (eyebrow, título, texto, abas e formulário) vem pronto nos `children`, no
 * `CartaoConta`: o título muda com a tela (Entrar, Confira seu e-mail…) sem a moldura remontar.
 * Abaixo de 1024 px o palco some, e a marca SUBIDO AI com o nome do produto fica no topo.
 */
export function AuthShell({
  produto = "Flow CRM",
  palco = <PalcoFlow />,
  children,
  testId,
}: {
  /** Nome do produto em caps, sob o logo (no celular, onde o palco some). */
  produto?: string;
  /** O palco da direita (o LoginStage com os textos do produto). */
  palco?: ReactNode;
  children?: ReactNode;
  testId?: string;
}) {
  return (
    // Fica no tema claro mesmo com o app em escuro: o palco e o formulário são
    // desenhados para fundo claro (DS: contraste AA).
    <div className="lsf-root" data-theme="light" data-testid={testId}>
      <main className="lsf-main">
        <div className="lsf-col">
          <div className="lsf-lockup">
            <Marca produto={produto} className="h-6 w-auto" testId="auth-marca" />
          </div>
          {children}
        </div>
      </main>
      <aside className="lsf-aside">{palco}</aside>
    </div>
  );
}
