import type { ReactNode } from "react";
import { useAuth } from "@/hooks/useAuth";
import { CabecalhoDaTela, Pagina } from "@/components/via";

/**
 * Configurações é só de admin (app_role), como antes da casca. A rota de layout já
 * passou pelo `ProtectedRoute` (sessão, aprovação, setup), então aqui só o papel conta.
 * Quem é da equipe vê o aviso dentro da casca, do tamanho do conteúdo (sem a altura
 * da tela inteira, que sobrava como rolagem dentro do `<main>`), com o cabeçalho de
 * toda tela interna (o eyebrow Conta e o título).
 */
export function SoAdmin({ children }: { children: ReactNode }) {
  const { role } = useAuth();
  if (role === "admin") return <>{children}</>;
  return (
    <div data-testid="acesso-restrito">
      <Pagina largura="leitura">
        <CabecalhoDaTela titulo="Acesso restrito" />
        <p className="text-sm" style={{ color: "var(--via-text-muted)" }}>
          Só quem administra a conta abre as Configurações. Se precisar mudar algo aqui, fale com um admin.
        </p>
      </Pagina>
    </div>
  );
}
