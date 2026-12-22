import type { CSSProperties, ReactElement } from "react";
import { BrandIcon } from "@/components/brand/brand-icon";

/** Mesma assinatura do ícone Lucide que ocupava o lugar: quem desenha `<Icon size … />` não muda. */
type IconType = (props: { size?: number; className?: string; strokeWidth?: number; style?: CSSProperties; "aria-hidden"?: boolean | "true" | "false" }) => ReactElement;

/**
 * O logo oficial do canal (BrandIcon, na cor da marca), no lugar do ícone genérico. Decorativo,
 * como o Lucide era: o nome do canal vem sempre escrito ao lado ou no rótulo de quem o usa.
 */
function logoDoCanal(marca: string): IconType {
  const Logo: IconType = ({ size = 16, className }) => (
    <span className="inline-flex shrink-0" aria-hidden="true">
      <BrandIcon id={marca} size={size} className={className} />
    </span>
  );
  return Logo;
}

/** Metadados de cada canal de atendimento (rótulo + logo da marca). */
export const CHANNEL_META: Record<string, { label: string; Icon: IconType }> = {
  whatsapp: { label: "WhatsApp", Icon: logoDoCanal("whatsapp") },
  instagram: { label: "Instagram", Icon: logoDoCanal("instagram") },
  facebook: { label: "Facebook", Icon: logoDoCanal("facebook") },
  telegram: { label: "Telegram", Icon: logoDoCanal("telegram") },
  twitter: { label: "Twitter/X", Icon: logoDoCanal("twitter") },
  youtube: { label: "YouTube", Icon: logoDoCanal("youtube") },
  reddit: { label: "Reddit", Icon: logoDoCanal("reddit") },
  bluesky: { label: "Bluesky", Icon: logoDoCanal("bluesky") },
  threads: { label: "Threads", Icon: logoDoCanal("threads") },
};

export function channelMeta(channel: string | null | undefined) {
  return CHANNEL_META[channel ?? "whatsapp"] ?? CHANNEL_META.whatsapp;
}

/** Badge compacto do canal: só o ícone (com title) ou ícone + rótulo. */
export function ChannelBadge({
  channel, showLabel = false, className = "",
}: {
  channel: string | null | undefined;
  showLabel?: boolean;
  className?: string;
}) {
  const { label, Icon } = channelMeta(channel);
  if (showLabel) {
    return (
      <span
        className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs ${className}`}
        style={{ background: "var(--via-surface)", color: "var(--via-text-body)" }}
      >
        <Icon className="h-3.5 w-3.5" strokeWidth={1.5} />
        {label}
      </span>
    );
  }
  return (
    // role="img": aria-label em <span> sem role é atributo proibido pela ARIA
    // (axe: aria-prohibited-attr). Com role, o ícone vira imagem nomeada.
    <span
      className={`inline-flex h-5 w-5 items-center justify-center rounded-full ${className}`}
      style={{ background: "var(--via-surface)", color: "var(--via-text-muted)" }}
      title={label}
      role="img"
      aria-label={label}
    >
      <Icon className="h-3 w-3" strokeWidth={1.5} />
    </span>
  );
}
