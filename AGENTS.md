# AGENTS.md — Nutri Calc

Central de calculadoras de nutrição e metabolismo para o público brasileiro: site estático (HTML/CSS/JS) para GitHub Pages ou Cloudflare Pages, com 13 calculadoras, tema claro/escuro confortável, visual Frutiger Aero discreto, animações fluidas, Meu painel local, dados estruturados (FAQ + trilha + WebApplication), página 404 com busca, ferramentas relacionadas, preview social e PWA offline.

## Leia primeiro

1. **`CONTEXTO.md`** (na raiz) — memória do projeto: estado atual, decisões, armadilhas, registro de mudanças. **Ler antes de mexer em qualquer coisa.**
2. **`README.md`** — como rodar, gerar, publicar, trocar placeholders e personalizar.
3. Só os arquivos relacionados à tarefa.

## Decisões travadas

- **Stack:** HTML5, CSS (Tailwind CSS v4 pré-compilado) e JavaScript puro em scripts clássicos. Sem framework SPA, backend, banco ou login.
- **Páginas geradas:** `*.html` da raiz (20 páginas indexáveis + `404.html`), `sitemap.xml`, `robots.txt` e `sw.js` saem de `tools/pages/*.mjs` + `tools/lib.mjs` (`npm run build:pages`). Nunca editar os gerados à mão: altere `tools/` e regenere. `manifest.webmanifest`, `icons/*.png` (ícones e `og-image.png`), `css/input.css`, `js/*` e testes são fontes editáveis. A `404.html` é gerada com `noindex`, fica fora do `sitemap.xml` e entra no cache do SW.
- **Tema:** claro/escuro com botão no cabeçalho (nome acessível fixo "Modo escuro" + `aria-pressed`), preferência do sistema por padrão e escolha em `localStorage` (`tema`) aplicada antes da pintura. O modo claro é confortável (fundo azulado suave, sem branco puro em áreas grandes); `theme-color` acompanha o tema (`#e8f2f4` no claro, `#0b1220` no escuro). No HTML, usar utilitários semânticos (`bg-card`, `text-ink-2`, `border-line`, `bg-brand-soft`, `text-brand-text`, `text-accent-text` etc. — tokens `--t-*` mapeados em `@theme inline`); cores fixas ficam restritas ao `css/input.css` (marca, botões, níveis e gráficos).
- **Visual:** Frutiger Aero em todo o site — aurora ambiente fixa (`body::before`), vidro/brilho em cabeçalho, cards, botões, FAQ, pill da navegação, orb e hero; bolhas, ondas (`ondasAero()`), ícones flutuantes de gota/folha (`iconesAero()`), realce nos `h2` do conteúdo e brilho nos cards ao revelar. Tudo pausado em `prefers-reduced-motion` e escondido na impressão. Sem poluir o conteúdo.
- **Texto:** parágrafos (`p`) são justificados por padrão, com hifenização pt-BR; `.text-center`/`.text-right`/`.text-left` (e filhos `p`) são exceções. Títulos, botões e listas não são justificados.
- **Home:** os cards de ferramenta são `<a class="tool-card">` (o card inteiro é o link; não existe botão "Abrir ferramenta" nem `.btn-card`). O hero tem o simulador interativo (`#hero-simulador`, `SCRIPT_HOME` em `tools/pages/site.mjs`, `calculo: true`): sliders `#sim-peso`, `#sim-altura`, `#sim-idade` e botões `[data-sexo]` atualizam TMB, TDEE, barras de macros, IMC e hidratação em tempo real. O botão `#sim-usar-valores` passa sexo, peso, altura e idade à calculadora de metabolismo via `sessionStorage` (`sim_perfil`, gravado no clique, lido e removido por `restaurarSimulador`; atividade entra como `leve`). A seção "Como funciona" fica em `.secao-como` compacta (py-10/12), em três cartões de vidro. A grade usa `iniciarRevelacoes` (IntersectionObserver) com atraso em cascata de 75 ms por card e animação `reveal-aero` + brilho `card-brilho`.
- **Calculadoras — relacionados e dados estruturados:** cada calculadora mantém `const TRILHA` (usada em `topoPagina({ trilhaItens: TRILHA })` e em `breadcrumb: TRILHA`), `jsonLd: faqJsonLd(FAQ)` e `${ferramentasRelacionadas("calculadora-….html")}` após o FAQ. `comporJsonLd()` em `tools/lib.mjs` monta `@graph` com `FAQPage` + `BreadcrumbList` (sincronizado com a trilha visível) + `WebApplication` (nome do `h1`, `offers` 0 BRL). `FERRAMENTAS_RELACIONADAS`/`NOMES_FERRAMENTAS` definem 3 links de vidro por ferramenta, sem auto-referência; o `check-site.mjs` exige os 3 e a seção `#relacionadas-titulo`.
- **SEO, compartilhamento e 404:** `pagina()` emite canonical, Open Graph + Twitter Card (`og:image`/`twitter:image` em `${ORIGEM}/icons/og-image.png`, 1200×630, `summary_large_image`), `theme-color` inicial `#e8f2f4` e, com `noindex: true`, `<meta name="robots" content="noindex">`. `paginaNaoEncontrada()` em `tools/pages/site.mjs` gera `404.html` com cards + busca (`js/ui.js` inicializa pelos ids), sem entrar no `sitemap.xml` (build separa `indexaveis` de `extras`). A imagem OG não é pré-cacheada no SW (é só metadado).
- **Movimento e acessibilidade:** tokens e receitas das skills **transitions.dev** (`transitions-dev`, `transitions-ds`, `transitions-polish`, em `~/.agents/skills`). Animações novas devem reutilizar tokens, listar propriedades (nunca `transition: all`) e respeitar `prefers-reduced-motion`. O CSS também cobre `prefers-reduced-transparency`, `prefers-contrast: more` e `forced-colors: active` (o `check-site` exige as quatro mídias). Tabelas via `tabelaBloco({ rotulo })` são regiões roláveis pelo teclado (`role="region"`, `aria-label`, `tabindex="0"`); o `<noscript>` do `<head>` mantém o menu visível sem JavaScript.
- **Perfil salvo:** `UI.sanearPerfil`/`UI.restaurarPerfil` (`js/ui.js`) preenchem os campos disponíveis de cada calculadora a partir de `localStorage.perfil` (limites: sexo masculino/feminino, idade 0–120, peso > 0–400, altura > 0–250, atividade válida no `<select>`); no metabolismo o `sim_perfil` do simulador tem prioridade. Não há aviso visual de restauração; a política de privacidade documenta o preenchimento automático.
- **Navegação:** menu Home · Ferramentas · Meu painel · Sobre com pill deslizante (`js/ui.js`). Páginas de calculadora usam `ativo: "ferramentas"` (`aria-current="true"`); Home, Meu painel e Sobre usam `aria-current="page"`; institucionais sem item atual deixam o pill oculto. Posicionamento do pill usa offsets de layout (não `getBoundingClientRect`) por causa do `translate` dos links no menu mobile.
- **Privacidade:** cálculos e dados de saúde ficam só no navegador; nada é enviado a servidores. `localStorage` apenas para `tema` e, sob clique, `tmb`, `tdee`, `perfil`, `calorias_alvo`, `proteina_g`, `carbo_g`, `gordura_g`. O handoff do simulador usa `sessionStorage` (`sim_perfil`, temporário, apagado após a leitura) e precisa continuar documentado em `politica-de-privacidade.html`. **Meu painel** (`painel.html`) lê e apaga os dados do `localStorage` (mantém `tema`). O service worker guarda só arquivos estáticos.
- **Contato:** o formulário nunca abre `mailto:` automaticamente — mostra a prévia e botões explícitos (**Abrir no aplicativo de e-mail**, **Copiar mensagem**, **Copiar e-mail**). Em testes/QA, não clicar no botão de mailto para não disparar o seletor de apps do Windows.
- **Campos numéricos:** stepper −/+ de 44 px; sem `min`/`max` nativos e sem mínimos arbitrários (idade 0–120; peso > 0 até 400 kg; altura inteira > 0 até 250 cm; proteína 1,2–2,5 g/kg; exercício opcional 0–1.440 min; calorias até 15.000). Conversões de unidades aparecem em dica abaixo dos campos via `conversao: "peso" | "altura" | "comprimento"` na chamada de `campoNumerico` (funções puras em `js/calculo.js`).
- **Conteúdo:** pt-BR, tom profissional e acessível; sem seção “O que é”, sem sensacionalismo nem promessas. Referências em fonte menor (`.referencias`); rodapé de uma linha. Fórmulas e classificações seguem as fontes registradas em `CONTEXTO.md`. O texto da página Sobre segue o briefing `.agents/product-marketing.md` (skills `product-marketing` + `copywriting`, instaladas globalmente).
- **PWA:** `sw.js` é gerado com cache-first de todas as páginas/assets; para invalidar cache em publicação, aumente `version` em `package.json` e rode `npm run build`.
- **Sem monetização ativa:** nenhum script de anúncio ou rastreamento; só preparação comentada (`js/ads.js`, `ads.txt`, comentários `ADSENSE_SLOT`).
- **Placeholders:** domínio `https://nutricalc.exemplo.br` e e-mail `contato@nutricalc.exemplo.br` em `tools/lib.mjs` (`ORIGEM`/`EMAIL`); `[SEU NOME], [SUA FORMAÇÃO]` em `tools/pages/site.mjs`.
- **Preferências globais:** tema (claro confortável/escuro), movimento, rodapé enxuto, referências menores e campos numéricos com steppers estão em `C:\Users\WINDOWS\.config\opencode\AGENTS.md`.

## Regras invioláveis

- Editar páginas/componentes em `tools/` e rodar `npm run build` (páginas + CSS). Nunca editar HTML/sitemap/robots/sw.js gerados à mão.
- Fórmulas puras e testáveis (cálculo, classificação, fibras, déficit, hidratação, conversões) ficam em `js/calculo.js`; não colocar DOM/localStorage lá. Tema, pill, steppers, validação, conversões visuais, menu, FAQ, revelações, cópia/compartilhamento, busca e registro do SW ficam em `js/ui.js`. Comentários em pt-BR.
- Toda calculadora mantém `ativo: "ferramentas"`, o aviso legal, o bloco de valores de referência, o bloco de fórmula com referências, o FAQ sincronizado com o JSON-LD `FAQPage`, o `BreadcrumbList` + `WebApplication`, as 3 ferramentas relacionadas e as ações de copiar/compartilhar (`resumo-resultado` + `acoesResultado()`).
- Depois de editar `tools/` ou `css/input.css`: `npm run build`; em seguida `npm test` e `npm run check`; e conferir no navegador o fluxo afetado nos temas claro/escuro e no mobile.
- Não usar `min`/`max` nativos nos inputs numéricos. Não usar `transition: all`. Não reintroduzir `mailto` automático no contato. Não recriar botões dentro dos cards da home nem voltar a seção "Como funciona" para `bg-surface py-16 sm:py-20`.
- Aero: helpers `bolhas()`, `iconesAero()`, `ondasAero()` e `topoPagina()` em `tools/lib.mjs`; animações `aurora-corpo`, `aero-flutuar`, `onda-mover`, `reveal-aero` e `card-brilho` em `css/input.css` (não usar a mesma propriedade CSS em animações simultâneas do mesmo elemento).
- Não versionar segredos (`.env*`, chaves, cookies, `node_modules/`).
- Backups: antes de mudança grande ou arriscada, rode `C:\Users\WINDOWS\.config\opencode\scripts\project-backup.ps1 -Project 'D:\comandos\Nutri Calc' -Reason '<motivo>'` (vai para `D:\comandos\Nutri Calc_backups\`).

## Mapa rápido

| Precisa mexer em… | Arquivo |
|---|---|
| Cálculos, classificações e conversões | `js/calculo.js` + `tests/calculo.test.js` |
| Tema, pill, steppers, validação, menu, FAQ, cópia, busca, SW | `js/ui.js` + `tests/ui.test.js` |
| Cabeçalho, rodapé, campos, topo/orb, bloco de fórmula, FAQ, relacionados, JSON-LD, ações do resultado | `tools/lib.mjs` |
| Uma calculadora (conteúdo + script inline) | `tools/pages/<nome>.mjs` |
| Home, 404, Sobre, políticas, contato | `tools/pages/site.mjs` |
| Meu painel | `tools/pages/painel.mjs` |
| Gerar HTML/sitemap/robots/sw · verificar site | `tools/build-pages.mjs` · `tools/check-site.mjs` |
| Estilos, tokens de tema/movimento, Frutiger Aero | `css/input.css` → `css/styles.css` |
| PWA e compartilhamento | `manifest.webmanifest`, `icons/` (ícones + `og-image.png`), `sw.js` (gerado) |
| Briefing de marketing / texto Sobre | `.agents/product-marketing.md` + `tools/pages/site.mjs` |
| Anúncios / Analytics (inativo) | `js/ads.js`, `ads.txt`, `{ ads: true }` nas páginas |
| memória / decisões / mudanças | `CONTEXTO.md` |
| uso e publicação | `README.md` |

## Ao terminar uma tarefa

1. `npm run build`, `npm test`, `npm run check`; conferir no navegador as páginas/fluxos afetados nos temas claro e escuro, desktop e mobile.
2. Atualizar `CONTEXTO.md` (estado atual + registro de mudanças) e, se o uso mudou, `README.md`.
3. Resumir em pt-BR: o que mudou, o que foi validado, caminhos relevantes.
