import { createRoot } from "react-dom/client";
import "./index.css";
import "./styles/jornada.css";
// Design System SUBIDO (kit para Tailwind v3): depois das folhas do projeto, para os
// tokens do kit valerem onde os dois declaram a mesma variável.
import "./styles/ds/tokens.css";
import "./styles/ds/tailwind3.css";
import "./styles/ds/revenue.css";
import "./styles/ds/subido.css";
import { backendDoBuild, telaSemBackend } from "./bootBackend";
import { informarBackend } from "./lib/via";

// O app só tem o tema claro. Sem `data-theme`, o tokens.css do kit liga parte do tema
// escuro quando o sistema está no escuro (`:root:not([data-theme])`), e o texto claro
// cairia sobre os cartões brancos.
if (!document.documentElement.hasAttribute("data-theme")) {
  document.documentElement.setAttribute("data-theme", "light");
}

const raiz = document.getElementById("root")!;

// Build sem backend (remix recém-criado): explica o que fazer em vez de tela
// branca. O App e o client do Supabase nem chegam a ser importados.
if (!backendDoBuild()) {
  telaSemBackend(raiz);
} else {
  // Diz à telemetria da Viver de IA qual é o backend desta cópia (só a URL). Fica neste
  // ramo porque, sem backend, não há o que informar e o client nem é importado.
  informarBackend();

  // Antes do primeiro render: toda chamada de edge function com 401 tenta renovar
  // a sessão e repetir uma vez, em vez de pedir para recarregar a página.
  void Promise.all([
    import("./App.tsx"),
    import("./integrations/supabase/functionRetry401"),
  ]).then(([{ default: App }, { instalarRenovacaoDeSessaoNasFunctions }]) => {
    instalarRenovacaoDeSessaoNasFunctions();
    createRoot(raiz).render(<App />);
  });

  // Registro do service worker (PWA). Apenas em producao e de forma segura:
  // nao quebra o boot do app se o registro falhar.
  if (import.meta.env.PROD && "serviceWorker" in navigator) {
    window.addEventListener("load", () => {
      navigator.serviceWorker.register("/sw.js").catch((err) => {
        console.warn("[pwa] falha ao registrar o service worker:", err);
      });
    });
  }
}
