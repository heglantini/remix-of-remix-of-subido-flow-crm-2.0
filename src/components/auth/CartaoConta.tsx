import type { CSSProperties, ReactNode, Ref } from "react";
import { Check } from "lucide-react";

import { cn } from "@/lib/utils";

import { conferirSenha } from "./validacao";
import estilos from "./CartaoConta.module.css";

type Classes<K extends string> = Readonly<Record<K, string>>;

export const classesConta = estilos as Classes<
  | "tela"
  | "sr"
  | "titulo"
  | "form"
  | "campo"
  | "erro"
  | "comAlternar"
  | "alternar"
  | "regras"
  | "regrasTitulo"
  | "regrasLista"
  | "regra"
  | "regraIcone"
  | "aviso"
  | "avisoIcone"
  | "avisoTexto"
  | "avisoAcao"
  | "botao"
  | "giro"
  | "abas"
  | "link"
  | "acoes"
  | "rodape"
>;

const s = classesConta;

/** A ordem da entrada em cascata do kit (`lsf-in`): cada bloco sobe um pouco depois do outro. */
export const entrada = (i: number) => ({ "--i": i }) as CSSProperties;

interface PropsCartao {
  idTitulo: string;
  /** A linha em caps acima do título (ENTRAR, CRIAR CONTA, REDEFINIR SENHA…). */
  eyebrow: string;
  titulo: string;
  subtitulo: ReactNode;
  /** Texto da região de anúncio (leitor de tela). */
  anuncio?: string;
  refTitulo?: Ref<HTMLHeadingElement>;
  /** As abas Entrar / Criar conta, entre o texto e o formulário. */
  abas?: ReactNode;
  /** Marcadores da tela (test id, classes que os e2e procuram). */
  testId?: string;
  className?: string;
  children?: ReactNode;
}

/**
 * O conteúdo de uma tela de acesso, dentro do `AuthShell`: eyebrow, título com ponto final,
 * texto de apoio, as abas (quando há) e o formulário. O ponto do título é só visual
 * (`aria-hidden`): o nome do título continua o mesmo para o leitor de tela e para os testes.
 */
export function CartaoConta({
  idTitulo,
  eyebrow,
  titulo,
  subtitulo,
  anuncio = "",
  refTitulo,
  abas,
  testId,
  className,
  children,
}: PropsCartao) {
  return (
    <section className={cn(s.tela, className)} aria-labelledby={idTitulo} data-testid={testId}>
      <p className={s.sr} role="status" aria-live="polite">
        {anuncio}
      </p>
      <p className="lsf-eyebrow lsf-in" style={entrada(1)}>
        {eyebrow}
      </p>
      <h1 id={idTitulo} ref={refTitulo} tabIndex={-1} className={cn("lsf-title lsf-in", s.titulo)} style={entrada(2)}>
        {titulo}
        <span aria-hidden="true">.</span>
      </h1>
      <p className="lsf-lead lsf-in" style={entrada(3)}>
        {subtitulo}
      </p>
      {abas}
      <div className="lsf-in" style={entrada(5)}>
        {children}
      </div>
    </section>
  );
}

/**
 * A lista da senha nova (Criar conta e Redefinir senha), sob o campo: aparece antes de digitar e
 * marca cada item a cada tecla. Sem `aria-live`, que falaria a cada tecla: a lista descreve o
 * campo (`aria-describedby`), e cada item diz no texto escondido se está feito ou falta.
 */
export function RegrasDaSenha({ senha, id }: { senha: string; id: string }) {
  const { itens } = conferirSenha(senha);
  const idTitulo = `${id}-titulo`;
  // O `id` é do bloco inteiro (o título e a lista): é ele que descreve o campo, e o leitor de
  // tela ouve "A senha precisa ter" antes dos itens.
  return (
    <div id={id} className={s.regras} data-testid="auth-regras-descricao">
      <p id={idTitulo} className={s.regrasTitulo}>
        A senha precisa ter
      </p>
      <ul className={s.regrasLista} aria-labelledby={idTitulo} data-testid="auth-regras">
        {itens.map((item) => (
          <li key={item.id} className={s.regra} data-regra={item.id} data-ok={item.ok || undefined}>
            <span className={s.regraIcone} aria-hidden="true">
              <Check size={10} strokeWidth={3.5} />
            </span>
            <span>{item.texto}</span>
            {/* Com o ponto, a descrição lida no campo não emenda um item no outro. */}
            <span className={s.sr}>{item.ok ? ", feito." : ", falta."}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
