import { useId, type HTMLAttributes, type ReactNode } from "react";
import { Marca } from "@/components/Marca";
import { cx, type Classes } from "@/components/via";
import estilos from "./MolduraOnboarding.module.css";

const s = estilos as Classes<
  "pagina" | "palco" | "painel" | "marca" | "narrativa" | "titulo" | "descricao" | "corpo" | "acoes"
>;

/**
 * A moldura do primeiro acesso (DS SUBIDO, onboarding): o painel narrativo navy à
 * esquerda e o conteúdo à direita, no canvas cinza 50. Não há barra de topo. Abaixo de
 * 1024 px o painel vira uma faixa compacta no fluxo da página (rola junto).
 *
 * O /setup põe as etapas no painel (BarraEtapas); a volta do Zernio usa só a marca e
 * a narrativa.
 */
export function MolduraOnboarding({
  painel,
  children,
  testId,
}: {
  /** O `PainelOnboarding` da tela. */
  painel: ReactNode;
  children: ReactNode;
  testId?: string;
}) {
  return (
    <div data-identidade="via" className={s.pagina} data-testid={testId}>
      {painel}
      <main className={s.palco}>{children}</main>
    </div>
  );
}

export interface PropsPainelOnboarding extends Omit<HTMLAttributes<HTMLElement>, "title" | "children"> {
  /** O que a pessoa vai conseguir ("Seu CRM pronto para vender"). Também nomeia o painel. */
  titulo: string;
  descricao: string;
  /** As etapas e o andamento (só no /setup). */
  children?: ReactNode;
  /** As ações do pé do painel ("Voltar", "Continuar depois"). */
  acoes?: ReactNode;
  /** O painel sai de cena (o preparo puxou o fio): fora do alcance do teclado e do leitor de tela. */
  recolhido?: boolean;
  /** `data-testid` da marca. */
  testIdMarca?: string;
}

/**
 * O painel da moldura: a marca, a narrativa (título e descrição), o corpo (as etapas)
 * e as ações no pé. No desktop é a coluna navy presa à esquerda; na faixa compacta, a
 * marca e as ações dividem a primeira linha e o corpo vem embaixo.
 */
export function PainelOnboarding({
  titulo,
  descricao,
  children,
  acoes,
  recolhido = false,
  testIdMarca,
  className,
  ...resto
}: PropsPainelOnboarding) {
  const idTitulo = useId();
  return (
    <aside
      {...resto}
      className={cx(s.painel, className)}
      aria-labelledby={idTitulo}
      data-recolhe={recolhido || undefined}
      aria-hidden={recolhido || undefined}
      {...(recolhido ? { inert: "" } : {})}
    >
      <div className={s.marca}>
        <Marca testId={testIdMarca} produto="Flow CRM" className="h-5 w-auto lg:h-6" />
      </div>
      <div className={s.narrativa}>
        <p id={idTitulo} className={s.titulo}>
          {titulo}
        </p>
        <p className={s.descricao}>{descricao}</p>
      </div>
      {children ? <div className={s.corpo}>{children}</div> : null}
      {acoes ? <div className={s.acoes}>{acoes}</div> : null}
    </aside>
  );
}
