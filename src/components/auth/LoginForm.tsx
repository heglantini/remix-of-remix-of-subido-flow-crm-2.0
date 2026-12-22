import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { useNavigate } from "react-router-dom";
import { Mail } from "lucide-react";
import { z } from "zod";

import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";

import { CartaoConta, classesConta as s } from "./CartaoConta";
import { ConfiraEmail } from "./ConfiraEmail";
import { esperaRestante, reenviarConfirmacao, type Reenvio } from "./confirmacao";
import { AbasAcesso, AvisoAcesso, BotaoAcesso, CampoAcesso, CampoSenhaAcesso, LinkAcesso } from "./controles";
import { traduzirErroConta, type ErroConta } from "./erros";
import { emailValido, ERRO_EMAIL_FORMATO, esquemaEntrar, primeiroProblema } from "./validacao";

const emailSchema = z.string().trim().email().max(255);

function focar(id: string) {
  setTimeout(() => {
    const el = document.getElementById(id);
    if (el && !(el as HTMLInputElement).disabled) el.focus({ preventScroll: true });
  }, 60);
}

interface Props {
  /** A aba "Criar conta": troca a tela dentro do mesmo /auth. Sem ela, a tela não tem abas. */
  aoCriarConta?: () => void;
  /** Liga enquanto a pessoa entra: o /auth não redireciona sozinho no meio do envio. */
  aoSegurar?: (segurando: boolean) => void;
  /** O e-mail que veio do Criar conta (a senha nunca vem junto). */
  emailInicial?: string;
  /** Avisa o /auth do e-mail digitado, para o Criar conta abrir com ele. */
  aoMudarEmail?: (email: string) => void;
  /** A pessoa acabou de trocar de aba: o pílula desliza e o foco fica na aba. */
  abaTrocada?: boolean;
}

/**
 * Entrar. A lógica é a de sempre (`signIn` → `isApproved === false` vai para
 * /pending-approval; senão, "/", que abre a tela inicial do modelo). O e-mail ainda não
 * confirmado (`emailNaoConfirmado`) não é erro: o link sai de novo e entra "Confira seu e-mail".
 * Enquanto entra, o botão gira com "Entrando…" e as abas ficam travadas.
 */
export function LoginForm({ aoCriarConta, aoSegurar, emailInicial = "", aoMudarEmail, abaTrocada = false }: Props) {
  const { signIn } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState(emailInicial);
  const [password, setPassword] = useState("");
  const [emailTocado, setEmailTocado] = useState(false);
  const [entrando, setEntrando] = useState(false);
  const [erro, setErro] = useState<ErroConta | null>(null);
  const [erroCampo, setErroCampo] = useState<{ campo: "email" | "senha"; mensagem: string } | null>(null);
  const [enviandoLink, setEnviandoLink] = useState(false);
  const [avisoLink, setAvisoLink] = useState<{ tom: "sucesso" | "erro"; texto: ReactNode; anuncio?: string } | null>(
    null,
  );
  /** O e-mail ainda não foi confirmado: "Confira seu e-mail" no lugar do formulário. */
  const [confira, setConfira] = useState<{ email: string; envio: Reenvio } | null>(null);
  const montado = useRef(true);

  useEffect(() => {
    montado.current = true;
    return () => {
      montado.current = false;
    };
  }, []);

  const emailOk = emailValido(email);
  const erroFormatoEmail = email.trim().length > 0 && !emailOk && (emailTocado || password.length > 0);
  const bloqueada = !(emailOk && password.length > 0) || entrando;

  const irPara = (destino: string) => navigate(destino, { replace: true });

  const onForgotPassword = async () => {
    // Enquanto envia, o link fica `aria-disabled` (não `disabled`): o foco continua nele.
    if (enviandoLink || entrando) return;
    setAvisoLink(null);
    const parsed = emailSchema.safeParse(email);
    if (!parsed.success) {
      setErroCampo({ campo: "email", mensagem: "Escreva o seu e-mail aqui para receber o link de senha nova." });
      focar("login-email");
      return;
    }
    setEnviandoLink(true);
    const { error } = await supabase.auth.resetPasswordForEmail(parsed.data, {
      redirectTo: `${window.location.origin}/auth/reset-password`,
    });
    if (!montado.current) return;
    setEnviandoLink(false);
    if (error) {
      setAvisoLink({ tom: "erro", texto: "Não deu para enviar o link agora. Confira o e-mail e tente de novo em instantes." });
      return;
    }
    setAvisoLink({
      tom: "sucesso",
      texto: (
        <>
          Enviamos um link para <b>{parsed.data}</b>. Abra o link para criar uma senha nova.
        </>
      ),
      // O aviso entra na tela já com o texto: quem anuncia é a região da tela, já montada.
      anuncio: `Enviamos um link para ${parsed.data}. Abra o link para criar uma senha nova.`,
    });
  };

  const onSubmit = async (e?: FormEvent) => {
    e?.preventDefault();
    if (bloqueada) return;
    setAvisoLink(null);
    const parsed = esquemaEntrar.safeParse({ email, password });
    if (!parsed.success) {
      const p = primeiroProblema(parsed.error);
      const campo = p.campo === "senha" ? "senha" : "email";
      setErroCampo({ campo, mensagem: p.mensagem });
      focar(campo === "senha" ? "login-password" : "login-email");
      return;
    }
    setEntrando(true);
    setErro(null);
    setErroCampo(null);
    aoSegurar?.(true);

    let resposta: Awaited<ReturnType<typeof signIn>>;
    try {
      resposta = await signIn(parsed.data.email, password);
    } catch (falha) {
      resposta = { error: falha instanceof Error && falha.message ? falha.message : "falha" };
    }
    if (!montado.current) return;

    if (resposta.emailNaoConfirmado) {
      // Não é erro de quem digitou: o link sai de novo (se não saiu um há pouco, nesta aba) e
      // "Confira seu e-mail" entra no lugar do formulário.
      const alvo = parsed.data.email;
      const espera = esperaRestante(alvo);
      const envio: Reenvio = espera > 0 ? { ok: false, segundos: espera } : await reenviarConfirmacao(alvo);
      if (!montado.current) return;
      setEntrando(false);
      aoSegurar?.(false);
      setConfira({ email: alvo, envio });
      return;
    }

    if (resposta.error) {
      const problema = traduzirErroConta(resposta.error, "entrar");
      setEntrando(false);
      setErro(problema);
      aoSegurar?.(false);
      if (problema.campo) focar(problema.campo === "email" ? "login-email" : "login-password");
      return;
    }
    // Aprovado ou não, quem decide a rota é o is_approved real (o /auth segue segurando):
    // o botão continua em "Entrando…" até a tela seguinte abrir.
    irPara(resposta.isApproved === false ? "/pending-approval" : "/");
  };

  const erroEmail = erroFormatoEmail
    ? ERRO_EMAIL_FORMATO
    : erroCampo?.campo === "email"
      ? erroCampo.mensagem
      : erro?.campo === "email"
        ? erro.mensagem
        : undefined;
  const erroSenha =
    erroCampo?.campo === "senha" ? erroCampo.mensagem : erro?.campo === "senha" ? erro.mensagem : undefined;
  const erroGeral = erro && !erro.campo ? erro : null;

  if (confira) {
    return (
      <ConfiraEmail
        email={confira.email}
        origem="entrar"
        envio={confira.envio}
        aoVoltar={() => {
          // De volta ao formulário, com o e-mail e a senha que já estavam: depois do link, é só entrar.
          setConfira(null);
          focar("login-password");
        }}
      />
    );
  }

  return (
    <CartaoConta
      idTitulo="entrar-titulo"
      eyebrow="Entrar"
      titulo="Entre na sua conta"
      subtitulo="Contatos, negócios e conversas da sua equipe, no mesmo lugar."
      anuncio={entrando ? "Entrando…" : enviandoLink ? "Enviando o link…" : (avisoLink?.anuncio ?? "")}
      abas={
        aoCriarConta ? <AbasAcesso ativa="entrar" aoTrocar={aoCriarConta} travadas={entrando} trocou={abaTrocada} /> : null
      }
      className="auth-form-box login"
    >
      <form className={s.form} onSubmit={onSubmit} noValidate>
        <CampoAcesso
          id="login-email"
          data-testid="auth-email"
          rotulo="E-mail"
          icone={<Mail size={18} strokeWidth={2} />}
          type="email"
          autoComplete="email"
          inputMode="email"
          value={email}
          onChange={(ev) => {
            setEmail(ev.target.value);
            aoMudarEmail?.(ev.target.value);
            if (erro) setErro(null);
            if (erroCampo?.campo === "email") setErroCampo(null);
          }}
          onBlur={() => setEmailTocado(true)}
          placeholder="voce@empresa.com.br"
          erro={erroEmail}
        />
        <CampoSenhaAcesso
          id="login-password"
          data-testid="auth-senha"
          rotulo="Senha"
          autoComplete="current-password"
          value={password}
          onChange={(ev) => {
            setPassword(ev.target.value);
            if (erro) setErro(null);
            if (erroCampo?.campo === "senha") setErroCampo(null);
          }}
          placeholder="Sua senha"
          erro={erroSenha}
        />
        {erroGeral ? <AvisoAcesso tom="erro">{erroGeral.mensagem}</AvisoAcesso> : null}
        <BotaoAcesso
          type="submit"
          disabled={bloqueada && !entrando}
          carregando={entrando}
          data-testid="auth-entrar"
        >
          {entrando ? "Entrando…" : "Entrar"}
        </BotaoAcesso>
        <LinkAcesso
          onClick={() => void onForgotPassword()}
          disabled={entrando}
          aria-disabled={enviandoLink || undefined}
          carregando={enviandoLink}
          data-testid="auth-esqueci"
        >
          {enviandoLink ? "Enviando o link…" : "Esqueceu a senha?"}
        </LinkAcesso>
        {avisoLink ? (
          <div className={s.rodape}>
            <AvisoAcesso tom={avisoLink.tom}>{avisoLink.texto}</AvisoAcesso>
          </div>
        ) : null}
      </form>
    </CartaoConta>
  );
}
