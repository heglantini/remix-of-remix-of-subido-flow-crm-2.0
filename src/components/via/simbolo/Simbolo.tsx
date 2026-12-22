import { useId, type CSSProperties, type SVGProps } from "react";
import { AI_BAR, AI_DIAGONAL, AI_LEG } from "@/components/brand/subido-logo-paths";
import { cx, type Classes } from "../cx";
import estilos from "./Simbolo.module.css";

const s = estilos as Classes<"simbolo" | "marca" | "olho" | "ai" | "corre" | "desenho" | "check" | "pontos">;

/**
 * dormindo: cinza, de olho fechado (antes de conectar) · carregando: o AI se escreve
 * (validação, preparo) · check: o AI vira o check · acordada: o AI azul da marca no
 * navy · fala: três pontos (com `digitando`, eles pulam em onda).
 */
export type EstadoSimbolo = "dormindo" | "carregando" | "check" | "acordada" | "fala";

export const ESTADOS_SIMBOLO: readonly EstadoSimbolo[] = ["dormindo", "carregando", "check", "acordada", "fala"];

export const ROTULOS_SIMBOLO: Record<EstadoSimbolo, string> = {
  dormindo: "Assistente, dormindo",
  carregando: "Assistente, carregando",
  check: "Assistente, tudo certo",
  acordada: "Assistente, acordada",
  fala: "Assistente, falando",
};

export const ROTULO_DIGITANDO = "Assistente, digitando";

/** Os traços do desenho (viewBox 0 0 100 100): o olho fechado do dormindo e o check. */
export const TRACOS_SIMBOLO = {
  olho: "M33 55Q50 67 67 55",
  check: "M29 52L44 67L71 35",
} as const;

/** As três peças do AI da marca SUBIDO AI, no desenho da logo (src/components/brand/subido-logo-paths.ts). */
export const PECAS_AI = { diagonal: AI_DIAGONAL, perna: AI_LEG, barra: AI_BAR } as const;

/** Onde o AI fica no quadrado de 100: no centro, com cerca de metade do lado. */
export const LUGAR_AI = "translate(-247.252 20.48) scale(0.072)";

/**
 * O traço do carregando, no desenho da logo: um caminho só, pelo meio das peças, na ordem de
 * escrever (a diagonal subindo, a perna descendo, a barra subindo). A passagem da perna para a
 * barra cai fora do AI, e o recorte a esconde. Com um caminho só, o tracejado anda igual em todo
 * navegador.
 */
export const MEIO_AI = "M3822 760L4250 60L4256 60L4256 760L4441 760L4441 60";

/**
 * A espessura do traço do carregando, no desenho da logo. As peças têm 80 de largura (a
 * diagonal, 78,5 na perpendicular): com 100, o traço cobre tudo, e o recorte segura o que sobra.
 */
const TRACO_DESENHO = 100;

/** As peças do AI, cheias, no desenho da logo (para o desenho e para o recorte). */
function PecasAi() {
  return (
    <>
      <polygon points={AI_DIAGONAL} />
      <rect x={AI_LEG.x} y={AI_LEG.y} width={AI_LEG.w} height={AI_LEG.h} />
      <rect x={AI_BAR.x} y={AI_BAR.y} width={AI_BAR.w} height={AI_BAR.h} />
    </>
  );
}

/** O AI da marca, cheio e no lugar dele, para um `<svg viewBox="0 0 100 100">`. A cor vem do `fill`. */
export function AiDaMarca(props: SVGProps<SVGGElement>) {
  return (
    <g {...props} transform={LUGAR_AI}>
      <PecasAi />
    </g>
  );
}

/** Centros dos três pontos da fala. */
export const PONTOS_SIMBOLO: readonly (readonly [number, number])[] = [
  [31, 52],
  [50, 52],
  [69, 52],
];

/** Espessura do traço por lado: o olho, o check e os pontos ficam mais grossos nos tamanhos pequenos. */
export function espessuraSimbolo(tamanho: number): { traco: number; olho: number; ponto: number } {
  if (tamanho <= 20) return { traco: 12, olho: 11, ponto: 8 };
  if (tamanho <= 28) return { traco: 11, olho: 10, ponto: 7.5 };
  return { traco: 10, olho: 9, ponto: 7 };
}

export type PropsSimbolo = {
  estado?: EstadoSimbolo;
  /** Lado do quadrado em px (20, 28, 36, 40, 44, 52, 56, 96, 112, 144). Padrão 40. */
  tamanho?: number;
  /** Só em `fala`: os três pontos pulam em onda (o "digitando" do chat). */
  digitando?: boolean;
  /** Nome acessível. Padrão (também com ""): o do estado ("Assistente, carregando"). */
  rotulo?: string;
  /** Ao lado do nome já escrito, o símbolo é decoração: `aria-hidden`. */
  decorativo?: boolean;
  className?: string;
  id?: string;
  style?: CSSProperties;
  /** `data-*` repassados ao quadrado (alvo do voo entre telas, `data-testid`). */
  [dado: `data-${string}`]: string | undefined;
};

/**
 * O símbolo da assistente na marca SUBIDO AI: o AI da logo, no azul da marca, dentro de um
 * quadrado arredondado navy (raio de 30% do lado; nunca um círculo). Um componente só para
 * todos os estados: os cinco desenhos ficam sempre no SVG e trocar `estado` cruza um no outro
 * (opacidade e escala); a cor do quadrado muda em 0,5 s. Com `prefers-reduced-motion`, a troca
 * é na hora e nada fica em laço.
 *
 * O elemento raiz (o quadrado, com `data-estado`) é quem tem o `background`: quem
 * precisar mudar o quadrado por fora (a sombra na fusão do canal) mira `[data-estado]`.
 *
 * A raiz também leva `data-desenho="ai"`. O carregando escreve o AI: um traço grosso pelo
 * meio das peças, recortado pela forma delas. O recorte de cada símbolo tem id próprio,
 * porque vários ficam na tela juntos (o voo e o destino).
 */
export function Simbolo({
  estado = "acordada",
  tamanho = 40,
  digitando = false,
  rotulo,
  decorativo = false,
  className,
  id,
  style,
  ...dados
}: PropsSimbolo) {
  // O id do recorte vira `url(#...)`: só letras, números, `-` e `_`.
  const recorte = `ai-recorte-${useId().replace(/[^\w-]/g, "")}`;
  const acessivel = decorativo
    ? ({ "aria-hidden": true } as const)
    : ({
        role: "img",
        // `||`, não `??`: rótulo vazio cai no do estado (para esconder, use `decorativo`).
        "aria-label": rotulo || (estado === "fala" && digitando ? ROTULO_DIGITANDO : ROTULOS_SIMBOLO[estado]),
      } as const);
  const e = espessuraSimbolo(tamanho);

  return (
    <span
      {...dados}
      {...acessivel}
      id={id}
      className={cx(s.simbolo, className)}
      data-estado={estado}
      data-desenho="ai"
      data-digitando={(estado === "fala" && digitando) || undefined}
      style={{ width: tamanho, height: tamanho, ...style }}
    >
      <svg className={s.marca} viewBox="0 0 100 100" aria-hidden="true" focusable="false">
        <path className={s.olho} data-marca="olho" d={TRACOS_SIMBOLO.olho} strokeWidth={e.olho} />
        <defs>
          <clipPath id={recorte}>
            <PecasAi />
          </clipPath>
        </defs>
        <g className={s.ai} data-marca="ai">
          <AiDaMarca />
        </g>
        <g className={s.corre} data-marca="corre">
          <g transform={LUGAR_AI}>
            <g clipPath={`url(#${recorte})`}>
              <path className={s.desenho} d={MEIO_AI} pathLength={100} strokeWidth={TRACO_DESENHO} />
            </g>
          </g>
        </g>
        <path className={s.check} data-marca="check" d={TRACOS_SIMBOLO.check} pathLength={100} strokeWidth={e.traco} />
        <g className={s.pontos} data-marca="pontos">
          {PONTOS_SIMBOLO.map(([x, y]) => (
            <circle key={x} cx={x} cy={y} r={e.ponto} />
          ))}
        </g>
      </svg>
    </span>
  );
}
