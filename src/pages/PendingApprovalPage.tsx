import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";

import { useAuth } from "@/hooks/useAuth";
import { AuthShell } from "@/components/auth/AuthShell";
import { CartaoConta, classesConta as s } from "@/components/auth/CartaoConta";
import { AvisoAcesso, BotaoAcesso, LinkAcesso } from "@/components/auth/controles";

/** O resultado do "Verificar de novo" sem aprovação: no aviso e na região de anúncio do cartão. */
const AINDA_NAO = "Ainda não foi aprovada. Peça a um administrador e verifique de novo.";

/**
 * Aguardando aprovação, na moldura de acesso do DS SUBIDO: uma ação ("Verificar de novo") e,
 * em texto, a saída para entrar com outra conta. A lógica é a de sempre.
 */
export default function PendingApprovalPage() {
  const { profile, isApproved, isActive, signOut, refreshProfile } = useAuth();
  const navigate = useNavigate();
  const [checking, setChecking] = useState(false);
  const [ainda, setAinda] = useState(false);
  const [saindo, setSaindo] = useState(false);
  const verificar = useRef<HTMLButtonElement>(null);

  // Quem já está aprovado não tem o que fazer aqui: sai sozinho, sem depender
  // do clique em "Verificar de novo". Cobre o resquício de corrida do login
  // e o caso de a aprovação chegar com a página aberta.
  useEffect(() => {
    if (profile && isApproved && isActive) navigate("/", { replace: true });
  }, [profile, isApproved, isActive, navigate]);

  const onCheck = async () => {
    setChecking(true);
    setAinda(false);
    await refreshProfile();
    const { supabase } = await import("@/integrations/supabase/client");
    const { data: { user } } = await supabase.auth.getUser();
    if (user) {
      const { data: p } = await supabase
        .from("profiles")
        .select("is_approved, is_active")
        .eq("id", user.id)
        .maybeSingle();
      setChecking(false);
      if (p?.is_approved && p?.is_active) {
        toast.success("Conta aprovada. Entrando…");
        navigate("/", { replace: true });
        return;
      }
    } else {
      setChecking(false);
    }
    setAinda(true);
    // O botão ficou travado enquanto verificava (e o foco saiu dele): o foco volta para ele.
    setTimeout(() => verificar.current?.focus({ preventScroll: true }), 0);
  };

  const primeiroNome = profile?.full_name?.trim().split(/\s+/)[0];

  return (
    <AuthShell>
      <CartaoConta
        idTitulo="pendente-titulo"
        eyebrow="Aguardando acesso"
        titulo="Sua conta está aguardando aprovação"
        subtitulo={`${primeiroNome ? `Olá, ${primeiroNome}! ` : ""}A conta foi criada. Assim que um administrador aprovar, você entra no Flow CRM.`}
        anuncio={checking ? "Verificando…" : ainda ? AINDA_NAO : ""}
        testId="pendente"
      >
        {ainda ? <AvisoAcesso tom="info">{AINDA_NAO}</AvisoAcesso> : null}
        <div className={s.acoes}>
          <BotaoAcesso
            ref={verificar}
            onClick={() => void onCheck()}
            carregando={checking}
            data-testid="pendente-verificar"
          >
            {checking ? "Verificando…" : "Verificar de novo"}
          </BotaoAcesso>
          <LinkAcesso
            onClick={() => {
              if (saindo) return;
              setSaindo(true);
              // Sem sessão, a rota protegida leva ao /auth; se o sair falhar, o link volta.
              Promise.resolve(signOut()).catch(() => setSaindo(false));
            }}
            aria-disabled={saindo || undefined}
            carregando={saindo}
            data-testid="pendente-sair"
          >
            {saindo ? "Saindo…" : "Sair e entrar com outra conta"}
          </LinkAcesso>
        </div>
      </CartaoConta>
    </AuthShell>
  );
}
