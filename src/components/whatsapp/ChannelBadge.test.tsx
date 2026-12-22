import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { ChannelBadge, channelMeta } from "./ChannelBadge";

describe("ChannelBadge: o logo do canal", () => {
  it("mostra o logo oficial da marca, não um ícone genérico", () => {
    const { container } = render(<ChannelBadge channel="instagram" showLabel />);
    expect(screen.getByText("Instagram")).toBeInTheDocument();
    expect(container.querySelector('svg[aria-label="Instagram"]')).not.toBeNull();
    expect(container.querySelector("[class*='lucide']")).toBeNull();
  });

  it("só o logo: a imagem tem o nome do canal uma vez só (o logo de dentro é decorativo)", () => {
    render(<ChannelBadge channel="telegram" />);
    expect(screen.getAllByRole("img", { name: "Telegram" })).toHaveLength(1);
  });

  it("quem desenha o Icon do canal recebe o logo da marca", () => {
    const { Icon } = channelMeta("whatsapp");
    const { container } = render(<Icon size={18} strokeWidth={1.5} />);
    expect(container.querySelector('svg[aria-label="WhatsApp"]')).not.toBeNull();
  });
});
