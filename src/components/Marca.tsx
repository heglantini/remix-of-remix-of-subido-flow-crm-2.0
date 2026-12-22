import { SubidoLogo } from "@/components/brand/subido-logo";
import "@/styles/ds/subido.css";

/**
 * A marca SUBIDO AI, vetorial (src/components/brand/subido-logo.tsx): não depende de arquivo
 * nem de fonte carregada. Usada fora da barra lateral: telas de acesso, onboarding, Studio,
 * conexão de sistema, volta do Zernio.
 *
 * A altura vem do `className` (o padrão é `h-7 w-auto sm:h-8`); a largura acompanha a
 * proporção da logo. Com `produto`, o nome do produto fica embaixo, em caps (DS: a marca é a
 * SUBIDO AI; o app é o produto).
 */
export function Marca({
  className = "h-7 w-auto sm:h-8",
  testId = "marca",
  produto,
}: {
  className?: string;
  testId?: string;
  /** Nome do produto sob a logo ("Flow CRM"). */
  produto?: string;
}) {
  if (!produto) {
    return <SubidoLogo className={className} animate="hover" title="subido AI" testId={testId} />;
  }
  return (
    <span className="inline-flex flex-col items-start gap-1.5" data-testid={testId}>
      <SubidoLogo className={className} animate="hover" title="subido AI" />
      <span
        className="text-[0.6875rem] font-medium uppercase leading-none text-[var(--via-text-muted)]"
        style={{ letterSpacing: "var(--via-ls-mark, 0.22em)" }}
      >
        {produto}
      </span>
    </span>
  );
}
