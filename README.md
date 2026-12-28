# Nutri Calc

Central de calculadoras gratuitas de nutrição e metabolismo para o público brasileiro. Site 100% estático, sem cadastro, sem backend e sem rastreamento — todos os cálculos acontecem no navegador do visitante, com tema claro/escuro confortável, visual Frutiger Aero em todo o site, simulador interativo na home que envia os valores para a calculadora de metabolismo, ferramentas relacionadas, página 404 com busca, dados estruturados (FAQ + trilha + WebApplication), preview social (Open Graph/Twitter), animações fluidas e funcionamento offline (PWA).

## Calculadoras (13)

| Ferramenta | Arquivo | O que calcula |
|---|---|---|
| Metabolismo | `calculadora-metabolismo.html` | TMB (Mifflin-St Jeor) e TDEE |
| Macronutrientes | `calculadora-macros.html` | Calorias-alvo, proteína, carboidratos e gordura por objetivo |
| IMC | `calculadora-imc.html` | IMC, classificação da OMS e faixa de peso saudável |
| Hidratação | `calculadora-hidratacao.html` | Água diária (35 ml/kg) com ajustes opcionais de exercício e clima |
| Peso ideal | `calculadora-peso-ideal.html` | Devine, Robinson, Miller, Hamwi + faixa de IMC |
| Gordura corporal | `calculadora-gordura-corporal.html` | Circunferências da Marinha dos EUA + categorias ACE |
| Relação cintura-quadril | `calculadora-relacao-cintura-quadril.html` | RCQ e ponto de corte da OMS |
| Relação cintura-altura | `calculadora-relacao-cintura-altura.html` | RCA e classificação NICE/Ashwell |
| Calorias queimadas | `calculadora-gasto-calorico-exercicio.html` | Gasto calórico por exercício com MET (Compendium 2024) |
| Meta de peso | `calculadora-meta-de-peso.html` | Tempo estimado e ajuste calórico (regra de 7.700 kcal/kg) |
| Proteína | `calculadora-proteina.html` | Faixa diária de proteína por perfil |
| Déficit calórico | `calculadora-deficit-calorico.html` | Calorias para emagrecer e perda semanal estimada |
| Fibras diárias | `calculadora-fibras.html` | Meta de fibras por sexo, idade e calorias (IOM) |

Outras páginas: `index.html` (home com busca e filtros), `404.html` (página de erro com a mesma busca, `noindex`, fora do sitemap e no cache offline), `painel.html` (Meu painel), `sobre.html`, `politica-de-privacidade.html`, `termos-de-uso.html`, `aviso-legal.html` e `contato.html`.

Cada calculadora termina com três **Ferramentas relacionadas** (`FERRAMENTAS_RELACIONADAS` em `tools/lib.mjs`) e tem JSON-LD com `FAQPage`, `BreadcrumbList` (sincronizado com a trilha visível) e `WebApplication` gratuito (`comporJsonLd` em `tools/lib.mjs`).

## Estrutura

```
*.html                         Páginas geradas (não editar à mão)
manifest.webmanifest           Manifesto PWA
sw.js                          Service worker gerado (cache offline)
icons/                         Ícones PNG do PWA (192 e 512) e imagem Open Graph (og-image.png, 1200×630)
favicon.svg                    Favicon
css/input.css                  Fonte dos estilos (Tailwind CSS v4 + tokens de tema e movimento)
css/styles.css                 CSS gerado e minificado
js/calculo.js                  Funções puras de cálculo e conversões (window.NutriCalc)
js/ui.js                       Tema, pill da navegação, steppers, conversões, validação, menu, FAQ, cópia/compartilhamento, busca, PWA
js/ads.js                      Comentários: onde colar AdSense/Analytics quando aprovados
tools/lib.mjs                  Componentes do gerador (cabeçalho, rodapé, campos, topo, fórmula, FAQ, ações, ferramentas relacionadas, JSON-LD composto)
tools/pages/*.mjs              Conteúdo de cada página (HTML + script da calculadora)
tools/build-pages.mjs          Gera HTML (20 páginas + 404), sitemap.xml, robots.txt e sw.js (npm run build:pages)
tools/check-site.mjs           Verificação estática: links, SEO, JSON-LD, acessibilidade, sitemap, PWA (npm run check)
tests/                         Testes de cálculo e validação (npm test)
.agents/product-marketing.md   Briefing de marketing (skill product-marketing) usado no texto da página Sobre
sitemap.xml · robots.txt · ads.txt
```

> **Importante:** os arquivos `.html` da raiz, `sitemap.xml`, `robots.txt` e `sw.js` são **gerados** a partir de `tools/`. Edite os módulos em `tools/pages/` (e `tools/lib.mjs` para cabeçalho, rodapé ou componentes) e rode `npm run build`. Assim as 20 páginas indexáveis e a `404.html` mantêm cabeçalho, rodapé, tema, SEO e cache iguais. A `404.html` tem `noindex` e fica fora do `sitemap.xml`.

## Rodar localmente

Não precisa de build para abrir o site: `css/styles.css` e os HTML já estão gerados. Abra `index.html` ou sirva a pasta:

```powershell
cd "D:\comandos\Nutri Calc"
python -m http.server 8000
# abra http://localhost:8000
```

Para editar conteúdo, estilos ou lógica, instale a única dependência de desenvolvimento (Tailwind CLI) e use os scripts:

```powershell
npm install
npm run build          # gera HTML/sitemap/robots/sw.js + CSS (use sempre que editar tools/ ou css/input.css)
npm run build:pages    # só as páginas HTML, sitemap, robots e sw.js
npm run build:css      # só o CSS (css/input.css → css/styles.css)
npm run watch:css      # regenera o CSS enquanto edita
npm run check          # verificação estática (20 páginas + 404)
npm test               # testes de cálculo e validação (Node 20+)
```

> A validação de ponta a ponta (navegador + axe-core, temas claro/escuro, desktop/mobile) foi executada em suíte externa de QA, não versionada neste repositório; os testes versionados são os de `tests/` (51 testes). Na v1.5 foram 435 verificações (21 páginas × 2 temas com axe, restauração do perfil, painel, tabelas por teclado, fallback sem JavaScript, contraste/cores forçadas e service worker); a v1.4 teve 271.

## Domínio e contato

- `ORIGEM = "https://pedrohenriquebtc.github.io/NUTRI_CALC"` e `EMAIL = "pedrohenriquebastos@gmail.com"` em `tools/lib.mjs` (propagam para canonical, `og:image`/`og:url`, JSON-LD, `sitemap.xml`, `robots.txt`, links de contato e textos legais após `npm run build`).
- A página Sobre (`tools/pages/site.mjs`) identifica **Pedro Henrique Bastos** como criador do Nutri Calc.
- `icons/og-image.png` (1200×630) não contém URL e não precisa ser refeita ao trocar de endereço.
- Ao mudar qualquer um desses dados: editar em `tools/`, rodar `npm run build`, `npm run check` e `npm test`.

## Publicação (GitHub Pages)

Repositório: `https://github.com/pedrohenriquebtc/NUTRI_CALC` (branch `main`, raiz, público). GitHub Pages ativado em **Settings → Pages → Deploy from a branch → `main` / `(root)`** com **Enforce HTTPS** — sem domínio personalizado (sem `CNAME`).

- O site fica em `https://pedrohenriquebtc.github.io/NUTRI_CALC/` (os caminhos internos são relativos; o GitHub Pages não remove a extensão `.html` dos links).
- `.nojekyll` na raiz evita o processamento Jekyll do GitHub Pages.
- Para atualizar: `npm run build`, `npm run check`, `npm test`, commit e `git push` (o Pages reconstrói sozinho).

### URLs limpas (`.html` na barra de endereço)

O GitHub Pages não remove a extensão `.html` nativamente; os links usam `.html` para funcionar em qualquer hospedagem estática. Se quiser URLs limpas (`/calculadora-imc`), publique no **Cloudflare Pages** (conecte o repositório, sem comando de build e com o diretório raiz): ele serve `calculadora-imc.html` em `/calculadora-imc`. Nesse caso, ajuste `ORIGEM`/`sitemap.xml`/`robots.txt` para as URLs sem `.html` e adapte os links em `tools/`.

## Aparência e comportamento

- **Tema claro/escuro:** botão no cabeçalho (sol/lua, nome acessível "Modo escuro" + `aria-pressed`). Sem escolha salva, segue o sistema (`prefers-color-scheme`); a escolha fica em `localStorage` (`tema`) e é aplicada antes da pintura, sem piscar. O modo claro usa fundo azulado suave em vez de branco puro; cores em tokens semânticos (`--t-*`) em `css/input.css`; o `theme-color` inicial acompanha o tema (`#e8f2f4` no claro, `#0b1220` no escuro).
- **Visual Frutiger Aero em todo o site:** aurora ambiente animada atrás de todas as páginas (`body::before`), vidro fosco no cabeçalho, nos cards, na pill da navegação, no FAQ, no hero e nos botões (verniz + brilho ao passar o mouse), bolhas translúcidas e ondas de água animadas no hero e no topo de todas as páginas internas, ícones flutuantes de gota e folha em cápsulas de vidro (a partir de 900 px), orb com o ícone da ferramenta, realce nos títulos de conteúdo e brilho de vidro atravessando os cards ao serem revelados. No escuro, vidro azul-profundo com brilho ciano.
- **Topo das páginas internas:** compacto (título 2xl/3xl, introdução 1rem, padding reduzido), com orb de vidro e o ícone da ferramenta à direita, animação de entrada em cascata, aurora, bolhas, ícones flutuantes e ondas.
- **Navegação (Home · Ferramentas · Meu painel · Sobre):** pill de vidro deslizante que acompanha o item ativo, o hover e o foco; na home, `scrollspy` destaca "Ferramentas" enquanto a seção aparece e volta a "Home" no topo; nas calculadoras, "Ferramentas" fica como item atual (`aria-current="true"`); transição entre páginas com `view-transition-name` no indicador.
- **Home:** hero com **simulador interativo** (controles deslizantes de peso, altura e idade + seletor de sexo que atualizam em tempo real TMB, TDEE, macronutrientes estimados — gramas e %, manutenção com proteína 1,8 g/kg —, IMC e hidratação usando `js/calculo.js`) e o botão **Usar estes valores na calculadora de metabolismo**, que passa sexo, peso, altura e idade pela `sessionStorage` (chave `sim_perfil`, lida e apagada assim que a calculadora abre; atividade entra como leve); busca instantânea (sem acento, sem diferenciar maiúsculas) + filtros por categoria; **cards são links inteiros** (sem botão "Abrir ferramenta": clicar em qualquer ponto do card abre a calculadora; seta ao lado da categoria indica a ação); cards abaixo da dobra entram com animação em cascata (fade + subida + escala + desfoque) e brilho de vidro; seção "Como funciona" compacta em três cartões de vidro.
- **Texto:** parágrafos justificados (`text-align: justify`) com hifenização em pt-BR; títulos, botões, listas e conteúdos centralizados (`.text-center`, `.text-right`, `.text-left`) não são justificados.
- **Resultados:** as 13 calculadoras recalculam **em tempo real** ao digitar, usar os botões −/+ ou arrastar as barras horizontais (sliders) de cada campo numérico, sem precisar clicar em Calcular; o botão de calcular continua validando e rolando até o resultado. Todos têm **Copiar resultado** (resumo formatado) e, quando o navegador oferece Web Share, **Compartilhar**. A página de macros também salva as metas neste navegador (`Salvar metas neste navegador`) e as exibe no resumo ao recarregar.
- **Escolha de fórmula:** o **Peso ideal** deixa escolher entre a média das quatro fórmulas e cada uma delas (Devine, Robinson, Miller, Hamwi); o **Metabolismo** deixa escolher entre Mifflin-St Jeor (recomendada) e Harris-Benedict revisada (1984). O **IMC** traz a seção "Tabela de interpretação do IMC" (OMS), com a linha do resultado destacada.
- **Perfil salvo nas calculadoras:** o perfil salvo no Meu painel é restaurado automaticamente nos campos que cada calculadora usa (`NutriUI.sanearPerfil`/`restaurarPerfil`), sem calcular nem disparar erros; no metabolismo, o handoff do simulador da home tem prioridade.
- **Acessibilidade e sem JavaScript:** as tabelas de referência são regiões roláveis pelo teclado (`role="region"`, `aria-label`, `tabindex="0"`); o `<noscript>` no `<head>` mantém o menu visível e oculta botões/recursos que dependem de script; o CSS cobre `prefers-reduced-motion`, `prefers-reduced-transparency`, `prefers-contrast: more` e `forced-colors: active`.
- **Ferramentas relacionadas e 404:** cada calculadora fecha com três links de vidro para ferramentas complementares (`ferramentasRelacionadas()`). A `404.html` (gerada, `noindex`, fora do sitemap) reaproveita os cards e a busca da home para o visitante achar a calculadora certa.
- **SEO e compartilhamento:** cada calculadora tem JSON-LD em `@graph` com `FAQPage`, `BreadcrumbList` (mesma trilha visível) e `WebApplication` gratuito; todas as páginas trazem Open Graph + Twitter Card com a imagem `icons/og-image.png` (1200×630, Frutiger Aero) e `theme-color` coerente com o tema.
- **Meu painel (`painel.html`):** mostra perfil, TMB, TDEE e metas salvos no navegador, com confirmação em duas etapas para apagar os dados (o tema é mantido); após apagar, o foco vai para o título do estado vazio.
- **Conversões de unidades nas calculadoras:** abaixo dos campos de peso, altura e circunferências aparece a conversão aproximada (kg→lb, cm→pés/pol, cm→pol); a hidratação mostra também litros. As funções puras `kgParaLb`, `lbParaKg`, `cmParaPolegadas`, `polegadasParaCm`, `cmParaPesPolegadas` e `mlParaLitros` ficam em `js/calculo.js`.
- **Contato:** o formulário monta a mensagem e mostra uma prévia (Para, Assunto, Mensagem) com **Abrir no aplicativo de e-mail**, **Copiar mensagem** e **Copiar e-mail**. Nada abre automaticamente.
- **Animações:** tokens de movimento e receitas adaptadas das skills **transitions.dev** (`transitions-dev`, `transitions-ds`, `transitions-polish`): botões, troca de ícones, menu mobile, FAQ em acordeão, tremor de erro, entrada do resultado, barras, pop-in de números, pill da navegação, aurora/bolhas e transições entre páginas e de tema. Tudo respeita `prefers-reduced-motion` (e há regras de impressão).
- **Campos numéricos:** botões −/+ de 44 px (passo 0,1 kg / 1 cm / 1 ano / 0,1 g/kg / 5 min), setas do teclado e uma barra horizontal (range) sincronizada para arrastar e ajustar o valor. Sem mínimos arbitrários: idade inteira de 0 a 120; peso > 0 até 400 kg; altura inteira > 0 até 250 cm; proteína 1,2 a 2,5 g/kg.
- **PWA/offline:** `manifest.webmanifest` + `sw.js` gerado com cache-first de todas as páginas (inclusive a 404) e assets. Ao publicar mudanças, aumente `version` em `package.json` e rode `npm run build` (o nome do cache muda e o service worker antigo é limpo).
- **Sem explicações longas:** as calculadoras não têm seção “O que é”; ficam introdução curta, bloco de fórmula com referências em fonte menor, limitações, FAQ e aviso legal. Rodapé enxuto de uma linha.

## AdSense e Analytics (quando aprovado)

Nada está ativo: sem scripts de anúncio, sem rastreamento, `ads.txt` comentado.

- Os locais dos blocos estão marcados em `index.html` e nas 13 calculadoras como `<!-- ADSENSE_SLOT: topo -->` (abaixo do cabeçalho) e `<!-- ADSENSE_SLOT: rodape -->` (antes do rodapé), vindos de `pagina({ ads: true })`.
- O passo a passo completo (script global, bloco de anúncio, `ads.txt` e o código pronto de consentimento do Analytics) está comentado em `js/ads.js`.
- Ao ativar anúncios ou Analytics, atualize a política de privacidade em `tools/pages/site.mjs` e descomente a linha do editor em `ads.txt`.

## Marketing e página Sobre

Estão instaladas globalmente as skills **`product-marketing`** e **`copywriting`** (do repositório `coreyhaines31/marketingskills`). O briefing de marketing fica em `.agents/product-marketing.md` (posicionamento, público, diferenciais, objeções, voz, valores e provas). O texto da página Sobre (`tools/pages/site.mjs`) foi escrito a partir desse contexto; ao mudar posicionamento ou público, atualize o arquivo e rode `npm run build:pages`.

## Personalizar

- **Rodapé, cabeçalho e menu:** `rodape()` e `cabecalho()` em `tools/lib.mjs`; depois `npm run build:pages`.
- **Página Sobre e institucionais:** `tools/pages/site.mjs`.
- **Uma calculadora:** `tools/pages/<nome>.mjs` (textos, FAQ, campos, script inline e `ativo: "ferramentas"`). O JSON-LD `FAQPage` é gerado do mesmo array `FAQ`; a trilha `TRILHA` alimenta o topo e o `BreadcrumbList`; informe o arquivo em `ferramentasRelacionadas("calculadora-….html")`.
- **Ferramentas relacionadas e dados estruturados:** mapa `FERRAMENTAS_RELACIONADAS` e `comporJsonLd()` em `tools/lib.mjs` (cada calculadora mantém 3 relações, sem apontar para si; o `check-site.mjs` valida).
- **Cálculos, classificações e conversões:** `js/calculo.js` + `tests/calculo.test.js`. Ao mudar, rode `npm test` e `npm run build`.
- **Interações de UI:** `js/ui.js` (pill, steppers, conversões, cópia/compartilhamento, busca, painel é script inline em `tools/pages/painel.mjs`).
- **Cores, tema, Frutiger Aero e componentes:** `css/input.css` (blocos `:root`, `[data-tema="escuro"]`, `@theme inline` e `@layer components`) e depois `npm run build:css`.

## Valores de referência para conferência

| Calculadora | Entrada | Resultado esperado |
|---|---|---|
| Metabolismo | Homem, 30 anos, 80 kg, 175 cm | TMB 1.749 kcal/dia; TDEE sedentário 2.099 kcal/dia |
| Metabolismo | Mulher, 30 anos, 60 kg, 165 cm | TMB 1.320 kcal/dia (1.320,25) |
| Metabolismo | Homem, 5 anos, 15 kg, 90 cm, sedentário | TMB 693 kcal/dia; TDEE 831 kcal/dia (sem mínimos) |
| Macros | Homem, 30 anos, 80 kg, 175 cm, sedentário, manutenção, 1,8 g/kg | 2.099 kcal-alvo · 144 g proteína · 237 g carboidratos · 64 g gordura |
| Macros | Mulher, 30 anos, 95 kg, 150 cm, sedentária, emagrecimento agressivo, 2,0 g/kg | Gordura ajustada para 0,5 g/kg: 190 g P · 58 g C · 48 g G |
| IMC | 70 kg, 170 cm | IMC 24,2 — Peso normal; faixa saudável 53,5 kg a 72,0 kg |
| Hidratação | 70 kg | 2.450 ml/dia (2,45 L) ≈ 10 copos de 250 ml |
| Hidratação | 70 kg + 60 min de exercício + clima quente | 3.450 ml/dia (2,45 L + 500 ml + 500 ml) ≈ 14 copos |
| Peso ideal | Homem, 175 cm | Devine 70,5 · Robinson 68,9 · Miller 68,7 · Hamwi 72,3 · média 70,1 kg; faixa 56,7–76,3 kg |
| Gordura corporal | Homem, 175 cm, pescoço 38, cintura 90, peso 80 kg | ≈ 20,7% (faixa média ACE); 16,5 kg gordura · 63,5 kg massa magra |
| Gordura corporal | Mulher, 165 cm, pescoço 32, cintura 74, quadril 98, peso 60 kg | ≈ 28,4% (faixa média ACE) |
| RCQ | Homem, 81 cm / 96 cm | 0,84 — abaixo do corte da OMS (0,90) |
| RCQ | Mulher, 82 cm / 94 cm | 0,87 — risco substancialmente aumentado (corte 0,85) |
| RCA | 84 cm / 170 cm | 0,49 — faixa saudável; limite recomendado abaixo de 85,0 cm |
| Calorias queimadas | 70 kg, caminhada rápida (4,8 METs), 30 min | 176 kcal |
| Meta de peso | 90 kg → 82 kg, 0,5 kg/semana | ≈ 16 semanas; ajuste ≈ − 550 kcal/dia |
| Proteína | 70 kg, adulto ativo (1,4–2,0 g/kg) | 98 a 140 g/dia; por refeição (3x) ≈ 33 a 47 g |
| Déficit calórico | Homem, 30 anos, 80 kg, 175 cm, sedentário, déficit 500 kcal | 1.599 kcal/dia; perda ≈ 0,45 kg/semana; 24% do gasto |
| Fibras | Mulher, 30 anos, 2.000 kcal/dia | 28 g/dia (maior entre 28 g por calorias e 25 g por sexo/idade) |
| Fibras | Homem, 55 anos, 2.000 kcal/dia | 30 g/dia (maior entre 28 g por calorias e 30 g por sexo/idade) |

> **Observação:** o briefing original citava ≈ 1.335 kcal para a TMB feminina de referência; aplicando Mifflin-St Jeor (10 × peso + 6,25 × altura − 5 × idade − 161) chega-se a **1.320,25 kcal**. A fórmula foi mantida como fonte da verdade.

## Privacidade em uma linha

Nenhum dado sai do navegador. O `localStorage` guarda a preferência de tema (`tema`) e, só quando o visitante clica em **Usar estes valores na Calculadora de Macros** (na calculadora de metabolismo) ou em **Salvar metas neste navegador** (na calculadora de macros), os valores `tmb`, `tdee`, `perfil`, `calorias_alvo`, `proteina_g`, `carbo_g`, `gordura_g`; o perfil salvo é reaproveitado automaticamente nas calculadoras que usam esses campos. O simulador da home usa a `sessionStorage` (`sim_perfil`, apagada ao abrir a calculadora de metabolismo) apenas ao clicar em **Usar estes valores**, e a página 404 não guarda nada. Tudo pode ser apagado em **Meu painel** ou nas configurações do navegador.
