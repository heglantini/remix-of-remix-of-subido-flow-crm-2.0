import {
  forwardRef,
  useEffect,
  useRef,
  useState,
  type ButtonHTMLAttributes,
  type InputHTMLAttributes,
  type ReactNode,
} from "react";
import { Check, CircleAlert, CircleCheck, Info, Loader2, Lock } from "lucide-react";

import { cn } from "@/lib/utils";

import { classesConta as s, entrada } from "./CartaoConta";

/*
 * Os controles das telas de acesso no DS SUBIDO: o campo com ícone (54 px, raio 14), o botão
 * navy em pílula de largura total, o aviso e as abas Entrar / Criar conta. O desenho é o do kit
 * (classes lsf-* de src/styles/ds/auth.css); o comportamento é o dos controles de antes:
 * rótulo sempre presente, erro ligado ao campo por `aria-describedby` e `aria-invalid`, e o
 * botão que carrega continua focável (`aria-disabled`, não `disabled`).
 */

export type PropsCampoAcesso = Omit<InputHTMLAttributes<HTMLInputElement>, "id"> & {
  id: string;
  rotulo: string;
  /** Ícone à esquerda, dentro da caixa (lucide, 18 px). */
  icone: ReactNode;
  erro?: string;
  /** Controle dentro da caixa, à direita (mostrar a senha). */
  sufixo?: ReactNode;
};

/** Campo de texto das telas de acesso. `data-campo` marca o grupo do campo. */
export const CampoAcesso = forwardRef<HTMLInputElement, PropsCampoAcesso>(function CampoAcesso(
  { id, rotulo, icone, erro, sufixo, className, ...entradaDoCampo },
  ref,
) {
  const idErro = `${id}-erro`;
  return (
    <div
      className={cn("lsf-field", s.campo, sufixo ? s.comAlternar : null, className)}
      data-campo
      data-invalido={erro ? "" : undefined}
    >
      <div className="lsf-label">
        <label htmlFor={id}>{rotulo}</label>
      </div>
      <div className="lsf-control">
        <span className="lsf-icon" aria-hidden="true">
          {icone}
        </span>
        <input
          {...entradaDoCampo}
          ref={ref}
          id={id}
          aria-invalid={erro ? true : undefined}
          aria-describedby={erro ? idErro : undefined}
        />
        {sufixo}
      </div>
      {erro ? (
        <p id={idErro} className={s.erro}>
          <CircleAlert size={16} strokeWidth={2} aria-hidden="true" />
          {erro}
        </p>
      ) : null}
    </div>
  );
});

export type PropsCampoSenhaAcesso = Omit<PropsCampoAcesso, "type" | "sufixo" | "icone"> & {
  /** Nome acessível do botão com a senha escondida (padrão "Mostrar senha"). */
  rotuloMostrar?: string;
  /** Nome acessível do botão com a senha à vista (padrão "Ocultar senha"). */
  rotuloOcultar?: string;
};

/** Senha com "Mostrar" / "Ocultar": ver antes de enviar evita a ida e volta do erro. */
export const CampoSenhaAcesso = forwardRef<HTMLInputElement, PropsCampoSenhaAcesso>(function CampoSenhaAcesso(
  { rotuloMostrar = "Mostrar senha", rotuloOcultar = "Ocultar senha", ...campo },
  ref,
) {
  const [visivel, setVisivel] = useState(false);
  return (
    <CampoAcesso
      {...campo}
      ref={ref}
      type={visivel ? "text" : "password"}
      icone={<Lock size={18} strokeWidth={2} />}
      sufixo={
        <button
          type="button"
          className={s.alternar}
          aria-label={visivel ? rotuloOcultar : rotuloMostrar}
          aria-controls={campo.id}
          onClick={() => setVisivel((atual) => !atual)}
        >
          {visivel ? "Ocultar" : "Mostrar"}
        </button>
      }
    />
  );
});

export type PropsBotaoAcesso = Omit<ButtonHTMLAttributes<HTMLButtonElement>, "children"> & {
  /** Giro no lugar do ícone e o clique travado; o botão continua focável. */
  carregando?: boolean;
  /** Deu certo: o check no botão, travado, enquanto a tela seguinte abre. */
  feito?: boolean;
  children: ReactNode;
};

/** O botão principal das telas de acesso: navy, pílula, largura total. Um por tela. */
export const BotaoAcesso = forwardRef<HTMLButtonElement, PropsBotaoAcesso>(function BotaoAcesso(
  { carregando = false, feito = false, className, type = "button", onClick, children, ...resto },
  ref,
) {
  const travado = carregando || feito;
  return (
    <button
      {...resto}
      ref={ref}
      type={type}
      className={cn("lsf-btn", s.botao, className)}
      aria-disabled={travado || undefined}
      aria-busy={carregando || undefined}
      data-feito={feito || undefined}
      onClick={(e) => {
        // Travado, o clique não faz nada (nem envia o formulário).
        if (travado) {
          e.preventDefault();
          return;
        }
        onClick?.(e);
      }}
    >
      {carregando ? (
        <Loader2 size={18} strokeWidth={2} className={s.giro} aria-hidden="true" />
      ) : feito ? (
        <Check size={18} strokeWidth={2.4} aria-hidden="true" />
      ) : null}
      <span>{children}</span>
    </button>
  );
});

export type TomAvisoAcesso = "info" | "sucesso" | "erro";

const ICONES: Record<TomAvisoAcesso, ReactNode> = {
  info: <Info size={18} strokeWidth={2} />,
  sucesso: <CircleCheck size={18} strokeWidth={2} />,
  erro: <CircleAlert size={18} strokeWidth={2} />,
};

/** Aviso dentro da tela: o que aconteceu e o que fazer. Erro entra como `alert`. */
export function AvisoAcesso({
  tom = "info",
  acao,
  children,
}: {
  tom?: TomAvisoAcesso;
  /** A saída do aviso, como "Entrar". */
  acao?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className={s.aviso} data-tom={tom} role={tom === "erro" ? "alert" : "status"}>
      <span className={s.avisoIcone} aria-hidden="true">
        {ICONES[tom]}
      </span>
      <div className={s.avisoTexto}>{children}</div>
      {acao ? <div className={s.avisoAcao}>{acao}</div> : null}
    </div>
  );
}

/** Link de texto das telas de acesso, com giro enquanto envia. */
export function LinkAcesso({
  carregando = false,
  className,
  children,
  ...resto
}: Omit<ButtonHTMLAttributes<HTMLButtonElement>, "type"> & { carregando?: boolean }) {
  return (
    <button {...resto} type="button" className={cn("lsf-link", s.link, className)}>
      {carregando ? <Loader2 size={14} strokeWidth={2} className={s.giro} aria-hidden="true" /> : null}
      {children}
    </button>
  );
}

/**
 * As abas Entrar / Criar conta (o pílula navy do kit). Cada formulário mostra as suas, com a
 * própria aba selecionada; a outra aba troca de tela. Depois de uma troca pedida pela pessoa,
 * o pílula desliza e o foco fica na aba escolhida. Enquanto entra ou cria a conta, as abas
 * ficam travadas: sair no meio deixaria a sessão aberta numa tela do login.
 */
export function AbasAcesso({
  ativa,
  aoTrocar,
  rotuloCriar = "Criar conta",
  travadas = false,
  trocou = false,
}: {
  ativa: "entrar" | "criar";
  aoTrocar: () => void;
  rotuloCriar?: string;
  travadas?: boolean;
  /** A pessoa acabou de trocar de aba: desliza e foca a aba ativa. */
  trocou?: boolean;
}) {
  const ativaRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (trocou) ativaRef.current?.focus({ preventScroll: true });
    // Só ao montar: a troca remonta o formulário com as abas dele.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const aba = (qual: "entrar" | "criar", rotulo: string, testId: string) => {
    const selecionada = ativa === qual;
    return (
      <button
        type="button"
        role="tab"
        ref={selecionada ? ativaRef : undefined}
        aria-selected={selecionada}
        onClick={selecionada ? undefined : aoTrocar}
        data-testid={selecionada ? undefined : testId}
      >
        {rotulo}
      </button>
    );
  };

  return (
    <div
      className={cn("lsf-seg lsf-in", s.abas)}
      style={entrada(4)}
      data-mode={ativa === "entrar" ? "login" : "register"}
      data-deslizar={trocou || undefined}
      role="tablist"
      aria-label="Entrar ou criar conta"
      {...(travadas ? { inert: "" } : {})}
    >
      <span className="lsf-seg-thumb" aria-hidden="true" />
      {aba("entrar", "Entrar", "auth-trocar-entrar")}
      {aba("criar", rotuloCriar, "auth-trocar-criar")}
    </div>
  );
}
