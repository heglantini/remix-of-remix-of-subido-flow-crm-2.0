import { useContext, type CSSProperties, type ReactNode } from "react";
import { cx, type Classes } from "./cx";
import { EyebrowDaTela } from "./eyebrow";
import estilos from "./CabecalhoDaTela.module.css";

const s = estilos as Classes<"cabecalho" | "linha" | "titulos" | "eyebrow" | "titulo" | "resumo" | "acoes" | "ferramentas">;

type Props = {
  /** O nome da tela. É o único lugar onde ele aparece: a trilha do topo mostra só a empresa. */
  titulo: string;
  /**
   * O rótulo pequeno em caps acima do título. Sem a prop, vale o da casca (o grupo da
   * tela no menu); `null` tira o eyebrow.
   */
  eyebrow?: string | null;
  /** Uma linha curta de contexto (contagem, período). Nunca instrução de uso. */
  resumo?: ReactNode;
  /** Ações da tela: o menu "Mais ações" e, por último, a ação principal. */
  acoes?: ReactNode;
  /** A barra de busca e filtros, logo abaixo do título. */
  children?: ReactNode;
  /** `data-testid` do título, para a e2e achar o nome da tela (a ficha do contato). */
  testIdTitulo?: string;
  className?: string;
};

/**
 * O cabeçalho das telas internas (o PageTitle do DS SUBIDO): o eyebrow com o grupo da
 * tela, o título, uma linha de contexto embaixo, as ações à direita (alinhadas pela base)
 * e a barra de filtros. Sem ícone ao lado do título: o ícone já está no menu. A mesma
 * forma em toda tela, para a pessoa achar as coisas no mesmo lugar.
 * Fica dentro de `Pagina`: é ela que liga a fonte da identidade e a entrada em cascata.
 * É um bloco comum (`div`, como o PageTitle do kit), não `header`: a tela não tem barra de
 * topo, e o título rolado para fora da vista (a página aberta numa âncora) não pode ser lido
 * como uma.
 */
export function CabecalhoDaTela({ titulo, eyebrow, resumo, acoes, children, testIdTitulo, className }: Props) {
  const daCasca = useContext(EyebrowDaTela);
  const rotulo = eyebrow === undefined ? daCasca : eyebrow;
  return (
    <div className={cx(s.cabecalho, className)}>
      {/* A entrada da tela: título e ações primeiro, a barra de filtros 60 ms depois. */}
      <div className={s.linha} data-entrada style={{ "--via-ordem": 0 } as CSSProperties}>
        <div className={s.titulos}>
          {rotulo ? (
            <p className={s.eyebrow} data-testid="cabecalho-eyebrow">
              {rotulo}
            </p>
          ) : null}
          <h1 className={s.titulo} data-testid={testIdTitulo}>
            {titulo}
          </h1>
          {resumo ? <p className={s.resumo}>{resumo}</p> : null}
        </div>
        {acoes ? <div className={s.acoes}>{acoes}</div> : null}
      </div>
      {children ? (
        <div className={s.ferramentas} data-entrada style={{ "--via-ordem": 1 } as CSSProperties}>
          {children}
        </div>
      ) : null}
    </div>
  );
}
