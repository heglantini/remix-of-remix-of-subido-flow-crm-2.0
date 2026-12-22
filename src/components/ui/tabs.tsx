import * as React from "react";
import * as TabsPrimitive from "@radix-ui/react-tabs";

import { cn } from "@/lib/utils";

const Tabs = TabsPrimitive.Root;

const TabsList = React.forwardRef<
  React.ElementRef<typeof TabsPrimitive.List>,
  React.ComponentPropsWithoutRef<typeof TabsPrimitive.List>
>(({ className, ...props }, ref) => (
  <TabsPrimitive.List
    ref={ref}
    className={cn(
      // max-w-full + overflow-x-auto: em telas estreitas a lista rola em vez de
      // cortar as abas (em /settings, 7 das 11 ficavam inalcançáveis no mobile).
      // justify-start, não center: numa lista centrada que estoura o contêiner,
      // o início fica fora do alcance da rolagem.
      //
      // Scrollbar invisível + overflow-y-hidden: a barra horizontal nativa
      // consome altura DENTRO do h-10 e empurrava as abas para um scroll
      // vertical — todas as telas com TabsList rolavam para baixo em vez de
      // mostrar as abas. A rolagem horizontal continua (roda do mouse, arrasto,
      // teclado); só a barra some.
      //
      // DS SUBIDO: abas segmentadas, trilho cinza 100 em pílula, 36 px de altura.
      "ds-tabs inline-flex h-9 max-w-full items-center justify-start overflow-x-auto overflow-y-hidden rounded-full bg-[var(--via-gray-100)] p-1 text-[var(--via-text-muted)] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden",
      className,
    )}
    {...props}
  />
));
TabsList.displayName = TabsPrimitive.List.displayName;

const TabsTrigger = React.forwardRef<
  React.ElementRef<typeof TabsPrimitive.Trigger>,
  React.ComponentPropsWithoutRef<typeof TabsPrimitive.Trigger>
>(({ className, ...props }, ref) => (
  <TabsPrimitive.Trigger
    ref={ref}
    className={cn(
      // A aba ativa é branca sobre o trilho; o hover das outras é a lavagem navy (nunca o ciano).
      "inline-flex h-7 items-center justify-center whitespace-nowrap rounded-full px-3 text-sm font-medium transition-all data-[state=inactive]:hover:bg-[var(--via-navy-06)] data-[state=inactive]:hover:text-[var(--via-text-primary)] data-[state=active]:bg-[var(--via-white)] data-[state=active]:text-[var(--via-text-primary)] data-[state=active]:shadow-[0_1px_2px_var(--via-navy-10)] focus-visible:outline-none focus-visible:shadow-[var(--via-shadow-focus)] disabled:pointer-events-none disabled:opacity-50",
      className,
    )}
    {...props}
  />
));
TabsTrigger.displayName = TabsPrimitive.Trigger.displayName;

const TabsContent = React.forwardRef<
  React.ElementRef<typeof TabsPrimitive.Content>,
  React.ComponentPropsWithoutRef<typeof TabsPrimitive.Content>
>(({ className, ...props }, ref) => (
  <TabsPrimitive.Content
    ref={ref}
    className={cn(
      "mt-2 ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
      className,
    )}
    {...props}
  />
));
TabsContent.displayName = TabsPrimitive.Content.displayName;

export { Tabs, TabsList, TabsTrigger, TabsContent };
