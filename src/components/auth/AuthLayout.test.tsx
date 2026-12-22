import type { ReactElement } from "react";
import { act, fireEvent, render as renderBase, screen, waitFor, within } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { AuthLayout } from "./AuthLayout";
import { esquecerEnvios } from "./confirmacao";
import { PALCO_TITULO, TELA_LARGA } from "./PalcoFlow";

const primeiroAcesso = vi.hoisted(() => ({ valor: false }));
const auth = vi.hoisted(() => ({ signIn: vi.fn(), signUp: vi.fn() }));
const navigate = vi.hoisted(() => vi.fn());

vi.mock("@/hooks/usePrimeiroAcesso", () => ({
  usePrimeiroAcesso: () => ({ primeiroAcesso: primeiroAcesso.valor, carregando: false }),
}));
vi.mock("@/hooks/useAuth", () => ({ useAuth: () => auth }));
const resetPasswordForEmail = vi.hoisted(() => vi.fn(() => Promise.resolve({ error: null as null | { message: string } })));
vi.mock("@/integrations/supabase/client", () => ({
  supabase: { auth: { resetPasswordForEmail } },
}));
vi.mock("react-router-dom", async (original) => ({
  ...(await original<typeof import("react-router-dom")>()),
  useNavigate: () => navigate,
}));
const reenviar = vi.hoisted(() => vi.fn());
vi.mock("./confirmacao", async (original) => ({
  ...(await original<typeof import("./confirmacao")>()),
  reenviarConfirmacao: reenviar,
}));

let queryClient: QueryClient;

/** O cadastro marca o primeiro acesso como resolvido no cache do React Query. */
function render(ui: ReactElement) {
  return renderBase(<QueryClientProvider client={queryClient}>{ui}</QueryClientProvider>);
}

const matchMediaOriginal = window.matchMedia;

/** Tela larga (1024 px para cima) ou estreita: o palco do Flow CRM só monta na larga. */
function simularLargura(larga: boolean) {
  Object.defineProperty(window, "matchMedia", {
    writable: true,
    configurable: true,
    value: (query: string) => ({
      matches: larga && query === TELA_LARGA,
      media: query,
      onchange: null,
      addListener: () => {},
      removeListener: () => {},
      addEventListener: () => {},
      removeEventListener: () => {},
      dispatchEvent: () => false,
    }),
  });
}

function digitar(testId: string, valor: string) {
  fireEvent.change(screen.getByTestId(testId), { target: { value: valor } });
}

function preencherCadastro(senha = "Segredo1!", confirmacao = senha) {
  digitar("auth-nome", "Ana Souza");
  digitar("auth-email", "ana@empresa.com.br");
  digitar("auth-senha", senha);
  digitar("auth-confirmar", confirmacao);
}

beforeEach(() => {
  queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  resetPasswordForEmail.mockClear();
  primeiroAcesso.valor = false;
  auth.signIn.mockReset();
  auth.signUp.mockReset();
  navigate.mockReset();
  reenviar.mockReset().mockResolvedValue({ ok: true });
  esquecerEnvios();
});

afterEach(() => {
  Object.defineProperty(window, "matchMedia", { writable: true, configurable: true, value: matchMediaOriginal });
});

describe("tela de /auth", () => {

  it("instância nova abre em Criar conta, como administrador", () => {
    primeiroAcesso.valor = true;
    render(<AuthLayout />);

    expect(screen.getByTestId("auth-primeiro-acesso")).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Crie a conta de administrador" })).toBeInTheDocument();
    expect(screen.getByText("Primeiro acesso")).toBeInTheDocument();
    expect(screen.getByRole("tab", { name: "Criar administrador" })).toHaveAttribute("aria-selected", "true");
    expect(screen.getByTestId("auth-criar")).toHaveTextContent("Criar conta");
    expect(screen.getByTestId("auth-nome")).toBeInTheDocument();
  });

  it("a moldura é a do DS SUBIDO: a marca com o nome do produto, o título com ponto final e um botão só", () => {
    render(<AuthLayout />);

    const marca = screen.getByTestId("auth-marca");
    expect(within(marca).getByTitle("subido AI")).toBeInTheDocument();
    expect(marca).toHaveTextContent("Flow CRM");
    expect(marca).not.toHaveTextContent(/Viver de IA/);
    // O ponto do título é só visual: o nome do título para o leitor de tela fica sem ele.
    const titulo = screen.getByRole("heading", { name: "Entre na sua conta" });
    expect(titulo).toHaveTextContent("Entre na sua conta.");
    expect(screen.getByText("Entrar", { selector: ".lsf-eyebrow" })).toBeInTheDocument();
    // Um único botão de ação no formulário: o Entrar.
    expect(document.querySelectorAll("form button[type=submit]")).toHaveLength(1);
  });

  it("em tela larga o palco do Flow CRM fica ao lado, escondido do leitor de tela; em tela estreita ele não é montado", () => {
    simularLargura(true);
    const { unmount } = render(<AuthLayout />);
    const titulo = screen.getByText(PALCO_TITULO);
    expect(titulo.closest("[aria-hidden=true]")).not.toBeNull();
    expect(titulo.closest("aside")).not.toBeNull();
    unmount();

    simularLargura(false);
    render(<AuthLayout />);
    expect(screen.queryByText(PALCO_TITULO)).toBeNull();
    expect(screen.getByRole("heading", { name: "Entre na sua conta" })).toBeInTheDocument();
  });

  it("a troca do primeiro acesso não mexe no foco; a troca pedida pela pessoa leva o foco à aba escolhida", () => {
    const { rerender } = render(<AuthLayout />);

    // A resposta do primeiro acesso chega logo depois, e Entrar vira Criar conta sozinho: a pessoa
    // não pediu a troca, então o foco não sai do lugar.
    primeiroAcesso.valor = true;
    rerender(
      <QueryClientProvider client={queryClient}>
        <AuthLayout />
      </QueryClientProvider>,
    );
    expect(screen.getByRole("heading", { name: "Crie a conta de administrador" })).toBeInTheDocument();
    expect(document.activeElement).toBe(document.body);

    fireEvent.click(screen.getByTestId("auth-trocar-entrar"));
    expect(screen.getByRole("heading", { name: "Entre na sua conta" })).toBeInTheDocument();
    const aba = screen.getByRole("tab", { name: "Entrar" });
    expect(aba).toHaveAttribute("aria-selected", "true");
    expect(document.activeElement).toBe(aba);
  });

  it("instância com gente continua no Entrar de sempre, e troca para Criar conta levando só o e-mail", () => {
    render(<AuthLayout />);

    expect(screen.getByTestId("auth-login")).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Entre na sua conta" })).toBeInTheDocument();
    // Os e2e procuram o formulário de login por estas marcas.
    expect(document.querySelector(".auth-form-box.login #login-email")).not.toBeNull();
    expect(document.querySelector(".auth-form-box.login #login-password")).not.toBeNull();

    digitar("auth-email", "ana@empresa.com.br");
    digitar("auth-senha", "segredo1");
    fireEvent.click(screen.getByTestId("auth-trocar-criar"));

    expect(screen.getByRole("heading", { name: "Crie sua conta" })).toBeInTheDocument();
    expect(screen.getByTestId("auth-email")).toHaveValue("ana@empresa.com.br");
    expect(screen.getByTestId("auth-senha")).toHaveValue("");

    fireEvent.click(screen.getByTestId("auth-trocar-entrar"));
    expect(screen.getByRole("heading", { name: "Entre na sua conta" })).toBeInTheDocument();
  });

  it("a lista da senha aparece antes de digitar, logo sob o campo, e marca cada item a cada tecla", () => {
    primeiroAcesso.valor = true;
    render(<AuthLayout />);
    const lista = screen.getByTestId("auth-regras");
    const itens = () => within(lista).getAllByRole("listitem");
    const marcados = () => itens().filter((li) => li.hasAttribute("data-ok")).map((li) => li.getAttribute("data-regra"));

    // Antes de digitar: o título e os 5 itens, nenhum marcado, e o leitor de tela ouve "falta".
    expect(screen.getByText("A senha precisa ter")).toBeInTheDocument();
    expect(itens().map((li) => li.textContent)).toEqual([
      "8 caracteres ou mais, falta.",
      "letra maiúscula, falta.",
      "letra minúscula, falta.",
      "número, falta.",
      "símbolo, como ! @ # ?, falta.",
    ]);
    expect(marcados()).toEqual([]);
    // Logo depois do campo Senha e antes de "Confirme a senha".
    const senha = screen.getByTestId("auth-senha");
    expect(senha.compareDocumentPosition(lista) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(lista.compareDocumentPosition(screen.getByTestId("auth-confirmar")) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    // Sem anúncio a cada tecla.
    expect(lista.closest("[aria-live]")).toBeNull();

    digitar("auth-senha", "abc");
    expect(marcados()).toEqual(["minuscula"]);
    digitar("auth-senha", "abc1");
    expect(marcados()).toEqual(["minuscula", "numero"]);
    digitar("auth-senha", "Segredo1!");
    expect(marcados()).toEqual(["tamanho", "maiuscula", "minuscula", "numero", "simbolo"]);
    expect(itens()[0]).toHaveTextContent("8 caracteres ou mais, feito");
  });

  it("Criar conta fica desligado com a senha fraca e liga com a forte; o Entrar não tem a lista", () => {
    primeiroAcesso.valor = true;
    render(<AuthLayout />);
    digitar("auth-nome", "Ana Souza");
    digitar("auth-email", "ana@empresa.com.br");
    // 8 caracteres, mas sem maiúscula e sem símbolo: a senha antiga de 6 a 8 não passa mais.
    digitar("auth-senha", "segredo1");
    digitar("auth-confirmar", "segredo1");
    expect(screen.getByTestId("auth-criar")).toBeDisabled();
    fireEvent.click(screen.getByTestId("auth-criar"));
    expect(auth.signUp).not.toHaveBeenCalled();

    // A senha forte sem a confirmação ainda não liga.
    digitar("auth-confirmar", "");
    digitar("auth-senha", "Segredo1!");
    expect(screen.getByTestId("auth-criar")).toBeDisabled();
    digitar("auth-confirmar", "Segredo1!");
    expect(screen.getByTestId("auth-criar")).toBeEnabled();

    fireEvent.click(screen.getByTestId("auth-trocar-entrar"));
    expect(screen.queryByTestId("auth-regras")).toBeNull();
  });

  it("Entrar com a senha errada mostra o aviso com o remédio e marca a senha", async () => {
    auth.signIn.mockResolvedValue({ error: "Invalid login credentials" });
    render(<AuthLayout />);

    digitar("auth-email", "ana@empresa.com.br");
    digitar("auth-senha", "errada");
    fireEvent.click(screen.getByTestId("auth-entrar"));

    expect(await screen.findByText("E-mail ou senha não conferem. Confira os dois e tente de novo.")).toBeInTheDocument();
    expect(screen.getByTestId("auth-senha")).toHaveAttribute("aria-invalid", "true");
    expect(navigate).not.toHaveBeenCalled();
  });

  it("Entrar aprovado vai para / (a tela inicial do modelo), com o botão girando em 'Entrando…'", async () => {
    auth.signIn.mockResolvedValue({ isApproved: true, isActive: true });
    const segurar = vi.fn();
    render(<AuthLayout aoSegurar={segurar} />);

    digitar("auth-email", "ana@empresa.com.br");
    digitar("auth-senha", "segredo1");
    fireEvent.click(screen.getByTestId("auth-entrar"));

    expect(segurar).toHaveBeenCalledWith(true);
    expect(screen.getByTestId("auth-entrar")).toHaveTextContent("Entrando…");
    expect(screen.getByTestId("auth-entrar")).toHaveAttribute("aria-busy", "true");
    // Enquanto entra, as abas ficam travadas: sair no meio deixaria a sessão aberta no login.
    expect(screen.getByRole("tablist")).toHaveAttribute("inert");
    await waitFor(() => expect(navigate).toHaveBeenCalledWith("/", { replace: true }));
    expect(navigate).toHaveBeenCalledTimes(1);
    expect(navigate).not.toHaveBeenCalledWith("/dashboard", expect.anything());
  });

  it("Entrar pendente vai para /pending-approval", async () => {
    auth.signIn.mockResolvedValue({ isApproved: false, isActive: true });
    render(<AuthLayout />);

    digitar("auth-email", "ana@empresa.com.br");
    digitar("auth-senha", "segredo1");
    fireEvent.click(screen.getByTestId("auth-entrar"));

    await waitFor(() => expect(navigate).toHaveBeenCalledWith("/pending-approval", { replace: true }));
  });

  it("Criar conta aprovada confirma 'Conta criada' no botão e vai para /setup", async () => {
    auth.signUp.mockResolvedValue({ pending: true, isApproved: true });
    primeiroAcesso.valor = true;
    render(<AuthLayout />);

    preencherCadastro();
    fireEvent.click(screen.getByTestId("auth-criar"));

    await waitFor(() => expect(auth.signUp).toHaveBeenCalledWith("Ana Souza", "ana@empresa.com.br", "Segredo1!"));
    const botao = screen.getByTestId("auth-criar");
    await waitFor(() => expect(botao).toHaveTextContent("Conta criada"));
    expect(botao).toHaveAttribute("data-feito");
    expect(
      screen.getAllByRole("status").some((r) => r.textContent === "Conta de Ana criada. Preparando o seu espaço…"),
    ).toBe(true);
    expect(navigate).not.toHaveBeenCalled();
    await waitFor(() => expect(navigate).toHaveBeenCalledWith("/setup", { replace: true }), { timeout: 2000 });
    expect(navigate).toHaveBeenCalledTimes(1);
  });

  it("Criar conta pendente de aprovação vai para /pending-approval", async () => {
    auth.signUp.mockResolvedValue({ pending: true, isApproved: false });
    primeiroAcesso.valor = true;
    render(<AuthLayout />);

    digitar("auth-nome", "Ana Souza");
    digitar("auth-email", "ana@empresa.com.br");
    digitar("auth-senha", "Segredo1!");
    digitar("auth-confirmar", "Segredo1!");
    fireEvent.click(screen.getByTestId("auth-criar"));

    await waitFor(() => expect(navigate).toHaveBeenCalledWith("/pending-approval", { replace: true }));
  });

  it("Criar conta que precisa de confirmação mostra 'Confira seu e-mail'", async () => {
    auth.signUp.mockResolvedValue({ pending: true, isApproved: undefined });
    const segurar = vi.fn();
    primeiroAcesso.valor = true;
    render(<AuthLayout aoSegurar={segurar} />);

    digitar("auth-nome", "Ana Souza");
    digitar("auth-email", "ana@empresa.com.br");
    digitar("auth-senha", "Segredo1!");
    digitar("auth-confirmar", "Segredo1!");
    fireEvent.click(screen.getByTestId("auth-criar"));

    expect(await screen.findByRole("heading", { name: "Confira seu e-mail" })).toBeInTheDocument();
    expect(segurar).toHaveBeenLastCalledWith(false);
    expect(navigate).not.toHaveBeenCalled();
    // Sem saber a aprovação, o cartão não fala do admin.
    expect(screen.queryByText("Confirme o e-mail. Depois, um administrador libera a sua entrada.")).not.toBeInTheDocument();
    fireEvent.click(screen.getByTestId("auth-ir-entrar"));
    expect(screen.getByTestId("auth-email")).toHaveValue("ana@empresa.com.br");
  });

  it("do Criar conta para o Entrar logo depois: o link que acabou de sair não sai de novo", async () => {
    auth.signUp.mockResolvedValue({ pending: true, isApproved: undefined, confirmarEmail: true });
    auth.signIn.mockResolvedValue({ emailNaoConfirmado: true });
    primeiroAcesso.valor = true;
    render(<AuthLayout />);

    digitar("auth-nome", "Ana Souza");
    digitar("auth-email", "ana@empresa.com.br");
    digitar("auth-senha", "Segredo1!");
    digitar("auth-confirmar", "Segredo1!");
    fireEvent.click(screen.getByTestId("auth-criar"));
    await screen.findByRole("heading", { name: "Confira seu e-mail" });
    fireEvent.click(screen.getByTestId("auth-ir-entrar"));

    digitar("auth-senha", "segredo1");
    await act(async () => {
      fireEvent.click(screen.getByTestId("auth-entrar"));
    });
    expect(await screen.findByRole("heading", { name: "Confira seu e-mail" })).toBeInTheDocument();
    expect(reenviar).not.toHaveBeenCalled();
    expect(screen.getByTestId("auth-confira-email")).toHaveTextContent("há pouco");
  });

  it("conta sem sessão e já aprovada: mostra 'Confira seu e-mail' (antes ia para /setup sem sessão)", async () => {
    auth.signUp.mockResolvedValue({ pending: true, isApproved: true, confirmarEmail: true });
    primeiroAcesso.valor = true;
    render(<AuthLayout />);

    digitar("auth-nome", "Ana Souza");
    digitar("auth-email", "ana@empresa.com.br");
    digitar("auth-senha", "Segredo1!");
    digitar("auth-confirmar", "Segredo1!");
    fireEvent.click(screen.getByTestId("auth-criar"));

    expect(await screen.findByRole("heading", { name: "Confira seu e-mail" })).toBeInTheDocument();
    expect(screen.queryByText("Confirme o e-mail. Depois, um administrador libera a sua entrada.")).not.toBeInTheDocument();
    expect(navigate).not.toHaveBeenCalled();
  });

  it("conta sem sessão que também espera o admin: o cartão diz os dois passos e não vai para a espera", async () => {
    auth.signUp.mockResolvedValue({ pending: true, isApproved: false, confirmarEmail: true });
    primeiroAcesso.valor = true;
    render(<AuthLayout />);

    digitar("auth-nome", "Ana Souza");
    digitar("auth-email", "ana@empresa.com.br");
    digitar("auth-senha", "Segredo1!");
    digitar("auth-confirmar", "Segredo1!");
    fireEvent.click(screen.getByTestId("auth-criar"));

    expect(await screen.findByRole("heading", { name: "Confira seu e-mail" })).toBeInTheDocument();
    expect(screen.getByText("Confirme o e-mail. Depois, um administrador libera a sua entrada.")).toBeInTheDocument();
    expect(navigate).not.toHaveBeenCalled();
  });

  it("senhas diferentes no Criar conta param no campo de confirmação", async () => {
    primeiroAcesso.valor = true;
    render(<AuthLayout />);

    digitar("auth-nome", "Ana Souza");
    digitar("auth-email", "ana@empresa.com.br");
    digitar("auth-senha", "Segredo1!");
    digitar("auth-confirmar", "Segredo2!");
    await act(async () => {
      fireEvent.click(screen.getByTestId("auth-criar"));
    });

    expect(screen.getByText("As senhas não são iguais. Digite a mesma senha nos dois campos.")).toBeInTheDocument();
    expect(auth.signUp).not.toHaveBeenCalled();
  });

  it("Entrar com erro solta o /auth (aoSegurar(false)) depois de segurar", async () => {
    auth.signIn.mockResolvedValue({ error: "Invalid login credentials" });
    const segurar = vi.fn();
    render(<AuthLayout aoSegurar={segurar} />);

    digitar("auth-email", "ana@empresa.com.br");
    digitar("auth-senha", "errada");
    fireEvent.click(screen.getByTestId("auth-entrar"));

    await waitFor(() => expect(segurar).toHaveBeenLastCalledWith(false));
    expect(segurar.mock.calls.map((c) => c[0])).toEqual([true, false]);
    // O foco volta para a senha (e o tempo do foco não vaza para o próximo teste).
    await waitFor(() => expect(document.activeElement).toBe(screen.getByTestId("auth-senha")));
  });

  it("Entrar com a conta desativada diz o remédio", async () => {
    auth.signIn.mockResolvedValue({ error: "Sua conta foi desativada." });
    render(<AuthLayout />);

    digitar("auth-email", "ana@empresa.com.br");
    digitar("auth-senha", "segredo1");
    fireEvent.click(screen.getByTestId("auth-entrar"));

    expect(
      await screen.findByText("Sua conta foi desativada. Fale com quem administra o Flow CRM."),
    ).toBeInTheDocument();
  });

  it("Esqueceu a senha? manda o link com o redirectTo da senha nova e anuncia o envio", async () => {
    render(<AuthLayout />);

    digitar("auth-email", "  ana@empresa.com.br ");
    const esqueci = screen.getByTestId("auth-esqueci");
    esqueci.focus();
    fireEvent.click(esqueci);

    await waitFor(() =>
      expect(resetPasswordForEmail).toHaveBeenCalledWith("ana@empresa.com.br", {
        redirectTo: `${window.location.origin}/auth/reset-password`,
      }),
    );
    const anuncio = "Enviamos um link para ana@empresa.com.br. Abra o link para criar uma senha nova.";
    await waitFor(() => expect(screen.getAllByRole("status").some((r) => r.textContent === anuncio)).toBe(true));
    // O botão nunca fica `disabled` por causa do envio: o foco continua nele.
    expect(esqueci).not.toBeDisabled();
    expect(document.activeElement).toBe(esqueci);
  });

  it("Esqueceu a senha? sem e-mail pede o e-mail e não manda nada", async () => {
    render(<AuthLayout />);
    fireEvent.click(screen.getByTestId("auth-esqueci"));
    expect(await screen.findByText("Escreva o seu e-mail aqui para receber o link de senha nova.")).toBeInTheDocument();
    expect(resetPasswordForEmail).not.toHaveBeenCalled();
  });

  it("Esqueceu a senha? vem depois do campo de senha na ordem do Tab", () => {
    render(<AuthLayout />);
    const senha = screen.getByTestId("auth-senha");
    const esqueci = screen.getByTestId("auth-esqueci");
    const email = screen.getByTestId("auth-email");
    expect(email.compareDocumentPosition(senha) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(senha.compareDocumentPosition(esqueci) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it("a lista da senha descreve o campo para o leitor de tela, junto com o erro do servidor", async () => {
    primeiroAcesso.valor = true;
    // A cópia pediu mais que 8 no painel: o número vem do servidor.
    auth.signUp.mockResolvedValue({ error: "Password should be at least 12 characters." });
    render(<AuthLayout />);

    const senha = screen.getByTestId("auth-senha");
    // O campo é descrito pelo bloco inteiro: o título "A senha precisa ter" e os itens, cada um com ponto.
    const lista = screen.getByTestId("auth-regras-descricao");
    expect(lista.id).toBeTruthy();
    expect(senha.getAttribute("aria-describedby")?.split(" ")).toEqual([lista.id]);
    expect(lista.textContent).toMatch(/^A senha precisa ter8 caracteres ou mais, falta\.letra maiúscula, falta\./);

    digitar("auth-nome", "Ana Souza");
    digitar("auth-email", "ana@empresa.com.br");
    digitar("auth-senha", "Segredo1!");
    digitar("auth-confirmar", "Segredo1!");
    fireEvent.click(screen.getByTestId("auth-criar"));

    expect(await screen.findByText("A senha precisa de pelo menos 12 caracteres.")).toBeInTheDocument();
    expect(senha).toHaveAttribute("aria-invalid", "true");
    const ids = senha.getAttribute("aria-describedby")?.split(" ") ?? [];
    expect(ids).toContain("su-pass-erro");
    expect(ids).toContain(lista.id);
    // Espera o foco voltar à senha: o tempo do foco não vaza para depois do teste.
    await waitFor(() => expect(document.activeElement).toBe(senha));
  });

  it("Criar conta manda o nome e o e-mail aparados e marca o primeiro acesso como resolvido", async () => {
    auth.signUp.mockResolvedValue({ pending: true, isApproved: false });
    primeiroAcesso.valor = true;
    queryClient.setQueryData(["primeiro-acesso"], true);
    render(<AuthLayout />);

    digitar("auth-nome", "  Ana Souza ");
    digitar("auth-email", "ana@empresa.com.br  ");
    digitar("auth-senha", "Segredo1!");
    digitar("auth-confirmar", "Segredo1!");
    fireEvent.click(screen.getByTestId("auth-criar"));

    await waitFor(() => expect(auth.signUp).toHaveBeenCalledWith("Ana Souza", "ana@empresa.com.br", "Segredo1!"));
    await waitFor(() => expect(navigate).toHaveBeenCalledWith("/pending-approval", { replace: true }));
    expect(queryClient.getQueryData(["primeiro-acesso"])).toBe(false);
  });

  it("Criar conta com a validação do cadastro fora do ar não mostra texto técnico", async () => {
    auth.signUp.mockResolvedValue({
      error: "Falha ao validar cadastro. Esta função ainda não foi publicada neste projeto — publique as edge functions e tente de novo.",
    });
    primeiroAcesso.valor = true;
    render(<AuthLayout />);

    digitar("auth-nome", "Ana Souza");
    digitar("auth-email", "ana@empresa.com.br");
    digitar("auth-senha", "Segredo1!");
    digitar("auth-confirmar", "Segredo1!");
    fireEvent.click(screen.getByTestId("auth-criar"));

    expect(await screen.findByText("Não deu para criar a conta agora. Tente de novo em instantes.")).toBeInTheDocument();
    expect(screen.queryByText(/edge functions/)).toBeNull();
  });
});
