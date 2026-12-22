import { useEffect, useRef, useState } from "react";

import { usePrimeiroAcesso } from "@/hooks/usePrimeiroAcesso";

import { AuthShell } from "./AuthShell";
import { LoginForm } from "./LoginForm";
import { SignupForm } from "./SignupForm";

type Tela = "entrar" | "criar";

interface Props {
  /** Liga enquanto a pessoa entra ou cria a conta (o /auth segura o redirecionamento). */
  aoSegurar?: (segurando: boolean) => void;
}

/**
 * Tela de /auth no DS SUBIDO: formulário à esquerda, com as abas Entrar / Criar conta, e o palco
 * do Flow CRM à direita em telas largas.
 *
 * Instância nova (nenhum cadastro ainda): abre direto em Criar conta, com o título "Crie a conta
 * de administrador", porque o primeiro cadastro é quem vira administrador da plataforma. Depois
 * disso, a tela é a de sempre: Entrar, com Criar conta na outra aba. O e-mail digitado passa de
 * uma aba para a outra; a senha nunca.
 */
export function AuthLayout({ aoSegurar }: Props) {
  const { primeiroAcesso, carregando } = usePrimeiroAcesso();
  const [tela, setTela] = useState<Tela>(() => (primeiroAcesso ? "criar" : "entrar"));
  const [email, setEmail] = useState("");
  // A pessoa trocou de aba por conta própria: o pílula desliza e o foco fica na aba nova.
  const [trocou, setTrocou] = useState(false);
  const escolheu = useRef(false);

  // A resposta do primeiro acesso chega depois da primeira pintura: só empurra para o cadastro
  // se a pessoa ainda não trocou de tela por conta própria (e sem mexer no foco).
  useEffect(() => {
    if (primeiroAcesso && !escolheu.current) setTela("criar");
  }, [primeiroAcesso]);

  const trocar = (nova: Tela) => {
    escolheu.current = true;
    setTrocou(true);
    setTela(nova);
  };

  const testId = carregando ? "auth-carregando" : primeiroAcesso ? "auth-primeiro-acesso" : "auth-login";

  return (
    <AuthShell>
      <div data-testid={testId} data-tela={tela}>
        {tela === "entrar" ? (
          <LoginForm
            aoCriarConta={() => trocar("criar")}
            aoSegurar={aoSegurar}
            emailInicial={email}
            aoMudarEmail={setEmail}
            abaTrocada={trocou}
          />
        ) : (
          <SignupForm
            primeiroAcesso={primeiroAcesso}
            aoEntrar={() => trocar("entrar")}
            aoSegurar={aoSegurar}
            emailInicial={email}
            aoMudarEmail={setEmail}
            abaTrocada={trocou}
          />
        )}
      </div>
    </AuthShell>
  );
}
