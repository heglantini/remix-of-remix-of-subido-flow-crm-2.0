import { useEffect, useLayoutEffect, useRef, useState, type FormEvent } from "react";
import { flushSync } from "react-dom";
import { useNavigate } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
import { Mail, UserRound } from "lucide-react";

import { useAuth } from "@/hooks/useAuth";

import { CartaoConta, classesConta as s, RegrasDaSenha } from "./CartaoConta";
import { ConfiraEmail } from "./ConfiraEmail";
import { registrarEnvio } from "./confirmacao";
import { AbasAcesso, AvisoAcesso, BotaoAcesso, CampoAcesso, CampoSenhaAcesso, LinkAcesso } from "./controles";
import { traduzirErroConta, type ErroConta } from "./erros";
import {
  conferirSenha,
  detalheContaCriada,
  emailValido,
  ERRO_EMAIL_FORMATO,
  esquemaCriar,
  primeiroProblema,
  type CampoFormulario,
} from "./validacao";

const ID_REGRAS = "su-pass-regras";
/** Quanto tempo o botão mostra "Conta criada" antes de abrir a configuração inicial. */
export const ESPERA_CONTA_CRIADA_MS = 700;

const ID_CAMPO: Record<CampoFormulario, string> = {
  nome: "su-name",
  email: "su-email",
  senha: "su-pass",
  confirmar: "su-pass2",
};

function focar(id: string) {
  setTimeout(() => {
    const el = document.getElementById(id);
    if (el && !(el as HTMLInputElement).disabled) el.focus({ preventScroll: true });
  }, 60);
}

interface Props {
  /** Instância sem ninguém: esta conta vira a administradora (o banco já faz isso). */
  primeiroAcesso?: boolean;
  /** A aba "Entrar" (e o "Ir para Entrar" do Confira seu e-mail): troca a tela dentro do /auth. */
  aoEntrar?: () => void;
  /** Liga enquanto a conta é criada: o /auth não redireciona sozinho no meio do envio. */
  aoSegurar?: (segurando: boolean) => void;
  /** O e-mail que veio do Entrar (a senha nunca vem junto). */
  emailInicial?: string;
  /** Avisa o /auth do e-mail digitado, para o Entrar abrir com ele. */
  aoMudarEmail?: (email: string) => void;
  /** A pessoa acabou de trocar de aba: o pílula desliza e o foco fica na aba. */
  abaTrocada?: boolean;
}

/**
 * Criar conta. `signUp` → a conta sem sessão (`confirmarEmail`) ou sem aprovação conhecida
 * mostra "Confira seu e-mail"; senão, `isApproved === true` vai para /setup e `false` para
 * /pending-approval. Conta aprovada: o botão vira "Conta criada" com o check e, 700 ms depois,
 * a rota troca para /setup.
 */
export function SignupForm({
  primeiroAcesso = false,
  aoEntrar,
  aoSegurar,
  emailInicial = "",
  aoMudarEmail,
  abaTrocada = false,
}: Props) {
  const { signUp } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [nome, setNome] = useState("");
  const [email, setEmail] = useState(emailInicial);
  const [senha, setSenha] = useState("");
  const [confirmar, setConfirmar] = useState("");
  const [emailTocado, setEmailTocado] = useState(false);
  const [criando, setCriando] = useState(false);
  const [criada, setCriada] = useState(false);
  const [erro, setErro] = useState<ErroConta | null>(null);
  const [erroCampo, setErroCampo] = useState<{ campo: CampoFormulario; mensagem: string } | null>(null);
  /** A conta espera o link: o e-mail e se ela também espera a aprovação de um admin. */
  const [confirmarEmail, setConfirmarEmail] = useState<{ email: string; precisaAprovacao: boolean } | null>(null);

  const montado = useRef(true);
  const titulo = useRef<HTMLHeadingElement>(null);
  const campoSenha = useRef<HTMLInputElement>(null);

  useEffect(() => {
    montado.current = true;
    return () => {
      montado.current = false;
    };
  }, []);

  // A lista da senha também descreve o campo, junto com o erro: quem usa leitor de tela ouve o que
  // falta e por que o botão ainda não liga. O campo só liga o erro ao
  // `aria-describedby`, e o React só reescreve o atributo quando o erro muda: depois de cada
  // render, a lista volta para o atributo.
  useLayoutEffect(() => {
    const el = campoSenha.current;
    if (!el) return;
    const ids = (el.getAttribute("aria-describedby") ?? "").split(/\s+/).filter((id) => id && id !== ID_REGRAS);
    el.setAttribute("aria-describedby", [...ids, ID_REGRAS].join(" "));
  });

  const emailOk = emailValido(email);
  const erroFormatoEmail = email.trim().length > 0 && !emailOk && (emailTocado || senha.length > 0);
  const bloqueada = !(nome.trim() && emailOk && conferirSenha(senha).ok && confirmar.length > 0) || criando;

  const irPara = (destino: string) => navigate(destino, { replace: true });

  const limparErro = (campo: CampoFormulario) => {
    if (erroCampo?.campo === campo) setErroCampo(null);
    if (erro && (erro.campo === campo || !erro.campo)) setErro(null);
  };

  const onSubmit = async (ev?: FormEvent) => {
    ev?.preventDefault();
    if (bloqueada) return;
    const parsed = esquemaCriar.safeParse({ fullName: nome, email, password: senha, confirmPassword: confirmar });
    if (!parsed.success) {
      const p = primeiroProblema(parsed.error);
      setErroCampo(p);
      focar(ID_CAMPO[p.campo]);
      return;
    }
    setCriando(true);
    setErro(null);
    setErroCampo(null);
    aoSegurar?.(true);

    // O nome e o e-mail vão aparados (o zod já aparou): um espaço no fim não vira "domínio não permitido".
    const { fullName, email: emailLimpo } = parsed.data;
    let resposta: Awaited<ReturnType<typeof signUp>>;
    try {
      resposta = await signUp(fullName, emailLimpo, senha);
    } catch (falha) {
      resposta = { error: falha instanceof Error && falha.message ? falha.message : "falha" };
    }
    if (!montado.current) return;

    if (resposta.error) {
      const problema = traduzirErroConta(resposta.error, "criar");
      setCriando(false);
      setErro(problema);
      aoSegurar?.(false);
      if (problema.campo) focar(problema.campo === "email" ? ID_CAMPO.email : ID_CAMPO.senha);
      return;
    }
    // A conta existe: a instância já não está vazia. Sem isto, quem sai em até 5 min (o
    // staleTime do primeiro acesso) volta ao /auth em "Crie a conta de administrador".
    queryClient.setQueryData(["primeiro-acesso"], false);
    // A conta nasceu sem sessão (a confirmação de e-mail está ligada no projeto): sem o link,
    // ninguém entra, aprovado ou não. Vale antes da aprovação; quem também espera o admin vê os
    // dois passos no mesmo cartão. `isApproved` sem valor (o perfil não deu para ler) cai aqui também.
    if (resposta.confirmarEmail || resposta.isApproved === undefined) {
      registrarEnvio(emailLimpo);
      aoMudarEmail?.(emailLimpo);
      setCriando(false);
      setConfirmarEmail({ email: emailLimpo, precisaAprovacao: resposta.isApproved === false });
      aoSegurar?.(false);
      return;
    }
    if (resposta.isApproved === false) {
      irPara("/pending-approval");
      return;
    }

    // Deu certo: o botão confirma ("Conta criada", com o check) e a configuração inicial abre
    // logo depois. A sessão já existe: ir não depende desta tela continuar montada.
    flushSync(() => setCriada(true));
    setTimeout(() => irPara("/setup"), ESPERA_CONTA_CRIADA_MS);
  };

  if (confirmarEmail) {
    return (
      <ConfiraEmail
        email={confirmarEmail.email}
        origem="criar"
        precisaAprovacao={confirmarEmail.precisaAprovacao}
        envio={{ ok: true }}
        aoVoltar={() => aoEntrar?.()}
      />
    );
  }

  const erroDe = (campo: CampoFormulario) => (erroCampo?.campo === campo ? erroCampo.mensagem : undefined);
  const erroEmail = erroFormatoEmail
    ? ERRO_EMAIL_FORMATO
    : (erroDe("email") ?? (erro?.campo === "email" && !erro.acao ? erro.mensagem : undefined));
  const erroSenha = erroDe("senha") ?? (erro?.campo === "senha" ? erro.mensagem : undefined);
  const erroGeral = erro && (!erro.campo || erro.acao) ? erro : null;
  const anuncio = criada ? `${detalheContaCriada(nome)}. Preparando o seu espaço…` : criando ? "Criando sua conta…" : "";

  return (
    <CartaoConta
      idTitulo="criar-titulo"
      refTitulo={titulo}
      eyebrow={primeiroAcesso ? "Primeiro acesso" : "Criar conta"}
      titulo={primeiroAcesso ? "Crie a conta de administrador" : "Crie sua conta"}
      subtitulo={
        primeiroAcesso
          ? "É a primeira conta deste Flow CRM e vai administrar a plataforma. Depois você conecta o canal de atendimento."
          : "Depois você conecta o canal de atendimento e a assistente deixa o Flow CRM pronto com você."
      }
      anuncio={anuncio}
      abas={
        aoEntrar ? (
          <AbasAcesso
            ativa="criar"
            aoTrocar={aoEntrar}
            rotuloCriar={primeiroAcesso ? "Criar administrador" : "Criar conta"}
            travadas={criando || criada}
            trocou={abaTrocada}
          />
        ) : null
      }
      className="auth-form-box register"
    >
      <form className={s.form} onSubmit={onSubmit} noValidate>
        <CampoAcesso
          id={ID_CAMPO.nome}
          data-testid="auth-nome"
          rotulo="Seu nome"
          icone={<UserRound size={18} strokeWidth={2} />}
          type="text"
          autoComplete="name"
          value={nome}
          onChange={(e) => {
            setNome(e.target.value);
            limparErro("nome");
          }}
          placeholder="Como você quer ser chamado"
          erro={erroDe("nome")}
        />
        <CampoAcesso
          id={ID_CAMPO.email}
          data-testid="auth-email"
          rotulo="E-mail"
          icone={<Mail size={18} strokeWidth={2} />}
          type="email"
          autoComplete="email"
          inputMode="email"
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            aoMudarEmail?.(e.target.value);
            limparErro("email");
          }}
          onBlur={() => setEmailTocado(true)}
          placeholder="voce@empresa.com.br"
          erro={erroEmail}
        />
        <CampoSenhaAcesso
          ref={campoSenha}
          id={ID_CAMPO.senha}
          data-testid="auth-senha"
          rotulo="Senha"
          autoComplete="new-password"
          value={senha}
          onChange={(e) => {
            setSenha(e.target.value);
            limparErro("senha");
          }}
          placeholder="Crie uma senha"
          erro={erroSenha}
        />
        <RegrasDaSenha senha={senha} id={ID_REGRAS} />
        <CampoSenhaAcesso
          id={ID_CAMPO.confirmar}
          data-testid="auth-confirmar"
          rotulo="Confirme a senha"
          rotuloMostrar="Mostrar a confirmação da senha"
          rotuloOcultar="Ocultar a confirmação da senha"
          autoComplete="new-password"
          value={confirmar}
          onChange={(e) => {
            setConfirmar(e.target.value);
            limparErro("confirmar");
          }}
          placeholder="Digite a senha de novo"
          erro={erroDe("confirmar")}
        />
        {erroGeral ? (
          <AvisoAcesso
            tom="erro"
            acao={
              erroGeral.acao === "entrar" && aoEntrar ? <LinkAcesso onClick={aoEntrar}>Entrar</LinkAcesso> : undefined
            }
          >
            {erroGeral.mensagem}
          </AvisoAcesso>
        ) : null}
        <BotaoAcesso
          type="submit"
          disabled={bloqueada && !criando && !criada}
          carregando={criando && !criada}
          feito={criada}
          data-testid="auth-criar"
        >
          {criada ? "Conta criada" : criando ? "Criando sua conta…" : "Criar conta"}
        </BotaoAcesso>
      </form>
    </CartaoConta>
  );
}
