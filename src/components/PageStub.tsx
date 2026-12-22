import type { LucideIcon } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { CabecalhoDaTela, Pagina } from "@/components/via";

interface PageStubProps {
  title: string;
  /** O que esta tela vai fazer quando o sprint dela chegar. */
  description: string;
  sprint: string;
  /** Fica no menu: no cabeçalho do DS o título não leva ícone. */
  icon: LucideIcon;
}

/**
 * Shell de página ainda não implementada. Existe para que a navegação do Sprint 1
 * resolva todas as rotas sem 404 e para deixar explícito em que sprint cada tela entra.
 * Cada stub é substituído pela página real no sprint indicado.
 */
export function PageStub({ title, description, sprint }: PageStubProps) {
  return (
    <AppShell>
      <Pagina largura="leitura">
        <CabecalhoDaTela titulo={title} resumo={description} />
        <p className="text-sm" style={{ color: "var(--via-text-muted)" }}>
          Esta tela entra no {sprint}.
        </p>
      </Pagina>
    </AppShell>
  );
}
