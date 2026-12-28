# Product Marketing Context — Nutri Calc

**Document version:** v1
**Last updated:** 2026-12-28

## Product Overview
**One-liner:** Calculadoras gratuitas de nutrição e metabolismo que rodam no seu navegador.
**What it does:** O Nutri Calc reúne 13 calculadoras para estimar gasto energético (TMB e TDEE), metas de macronutrientes, IMC, peso ideal, gordura corporal, relações cintura-quadril e cintura-altura, proteína, fibras, déficit calórico, tempo para meta de peso, calorias queimadas por exercício e hidratação. Cada ferramenta mostra a fórmula, as referências e as limitações, e faz todo o cálculo no dispositivo do visitante.
**Product category:** Calculadoras de saúde e nutrição (ferramentas gratuitas online).
**Product type:** Site estático, gratuito, sem cadastro (microsite do portfólio do mantenedor).
**Business model:** Gratuito. Monetização futura com Google AdSense, ainda desativada; sem rastreamento ativo.

## Target Audience
**Target companies:** Não se aplica (produto B2C).
**Decision-makers:** Não se aplica.
**Primary use case:** Estimar números de nutrição e metabolismo para entender o próprio corpo, planejar uma conversa com profissional de saúde ou acompanhar mudanças ao longo do tempo.
**Jobs to be done:**
- Descobrir uma estimativa inicial de calorias, macros ou medidas sem instalar aplicativo nem criar conta.
- Entender de onde vem o número (fórmula e referência) antes de usá-lo.
- Fazer o cálculo em segredo: os dados ficam no navegador e não são enviados a lugar nenhum.
**Use cases:**
- Adulto que quer estimar TMB/TDEE e calorias para emagrecer, manter ou ganhar peso.
- Pessoa que monitora IMC, peso, gordura corporal ou relação cintura-quadril.
- Estudante ou curioso que quer conferir a fórmula e os pontos de corte usados na prática clínica.

## Personas
Não se aplica (produto B2C).

## Problems & Pain Points
**Core problem:** Encontrar uma calculadora de nutrição que explique o cálculo e seja confiável é difícil; a maioria dos sites exige cadastro, acumula anúncios ou mostra números sem dizer de onde vieram.
**Why alternatives fall short:**
- Portais de calculadoras: muitos anúncios, fórmulas não explicadas, linguagem sensacionalista.
- Aplicativos de dieta: exigem conta, pedem dados pessoais e prendem o histórico em servidores.
- Planilhas próprias: fáceis de errar, sem referência e sem atualização.
**What it costs them:** tempo pulando de site em site, dúvida sobre qual número usar e risco de confiar em uma estimativa sem entender seus limites.
**Emotional tension:** medo de tomar decisões de saúde com base em um número errado e desconfiança de sites que prometem resultados.

## Competitive Landscape
**Direct:** portais e calculadoras online genéricas — falham por excesso de anúncios, falta de referências visíveis e ausência de limitações.
**Secondary:** aplicativos de dieta e treino — falham por exigir cadastro, coletar dados e esconder a conta.
**Indirect:** consultar nutricionista ou médico — não é concorrente; é o complemento recomendado em todas as páginas.

## Differentiation
**Key differentiators:**
- 13 ferramentas em um só lugar, sem cadastro, sem login e sem banco de dados.
- Cada calculadora exibe fórmula, referência e limitações.
- Cálculo 100% no navegador: os dados de saúde não saem do dispositivo.
- Tema claro/escuro, funcionamento offline e zero scripts de anúncio ou rastreamento ativos.
**How we do it differently:** tratamos a estimativa como ponto de partida, não como veredito. Explicamos a conta e dizemos onde ela pode errar.
**Why that's better:** o visitante entende o que está usando, pode conferir as fontes e não precisa entregar dados pessoais para obter um número.
**Why customers choose us:** clareza, privacidade e honestidade sobre os limites.

## Objections
| Objection | Response |
|-----------|----------|
| "Os resultados são confiáveis?" | São estimativas baseadas em fórmulas publicadas (Mifflin-St Jeor, OMS, NICE, ACE, Compendium 2024, entre outras). Cada página cita a fonte e as limitações; não substituem avaliação profissional. |
| "Preciso criar conta?" | Não. Nenhuma ferramenta pede cadastro, e-mail ou login. |
| "Meus dados ficam salvos?" | Só se você clicar para salvar. Nesse caso ficam no `localStorage` do seu navegador e podem ser apagados em "Meu painel". |
| "Serve para crianças, gestantes ou atletas?" | Esses grupos costumam precisar de curvas e critérios próprios. As limitações de cada ferramenta avisam quando o resultado não se aplica. |

**Anti-persona:** quem procura diagnóstico, prescrição de dieta, promessa de emagrecimento rápido ou substituição de consulta profissional.

## Switching Dynamics
**Push:** cansaço com sites cheios de anúncios, cadastros e números sem explicação.
**Pull:** calcular em segundos, entender a fórmula e não entregar dados pessoais.
**Habit:** usar a calculadora do celular ou uma planilha antiga, mesmo sem saber a origem dos valores.
**Anxiety:** desconfiança de que o número seja impreciso ou sirva como conselho médico individual.

## Customer Language
**How they describe the problem:** [A confirmar com o usuário ou avaliações reais — ainda não há pesquisa de clientes.]
**How they describe us:** [A confirmar.]
**Words to use:** estimativa, referência, faixa, ponto de partida, fórmula, fonte, limitações, no seu navegador, sem cadastro.
**Words to avoid:** emagreça X kg em Y dias, resultado garantido, milagroso, detox, melhor calculadora do Brasil, comprovado cientificamente sem citar o estudo, "descubra o segredo".
**Glossary:**
| Term | Meaning |
|------|---------|
| TMB | Taxa Metabólica Basal: energia gasta em repouso. |
| TDEE | Gasto Energético Diário Total: TMB multiplicada pelo fator de atividade. |
| MET | Equivalente metabólico usado para estimar o gasto de uma atividade. |
| RCQ / RCA | Relação cintura-quadril / relação cintura-altura. |

## Brand Values
Cada valor: uma frase curta que dá para dizer em voz alta, o que significa para quem visita o site e o que custa manter.

**1. Mostre a conta.**
Você sempre vê a fórmula e a referência do número que recebeu.
*Costs us:* mais texto e manutenção técnica em cada página; abre mão de manchetes mais persuasivas e de números "mágicos".

**2. Seu dado fica com você.**
O cálculo acontece no seu dispositivo; nada é enviado a servidores.
*Costs us:* não usamos analytics nem rastreamento para otimizar conversão e não há personalização por conta.

**3. Diga onde o número falha.**
Toda ferramenta informa limitações e quando o resultado não se aplica.
*Costs us:* o site parece menos "vendável" e exige revisão técnica constante das afirmações.

**4. Sem exagero.**
O visual e o texto entregam o que importa, sem promessas e sem poluição.
*Costs us:* menos pop-ups, contadores e gatilhos de conversão; menos liberdade para efeitos visuais que atrapalhem a leitura.

**Where each one is enforced:**
1. Bloco `formulaBloco` em `tools/lib.mjs`, usado em todas as calculadoras, com referências em fonte menor.
2. Cálculos em `js/calculo.js` sem rede; política de privacidade em `politica-de-privacidade.html`; `js/ads.js` inativo.
3. Seções "Limitações" e aviso legal em todas as calculadoras; alertas de meta inviável e de estimativa fora da faixa.
4. Regras de conteúdo em `AGENTS.md` e revisão de texto em todas as páginas.

## Brand Voice
| Attribute | Means | Doesn't mean | Example line |
|-----------|-------|--------------|--------------|
| Claro | Frases diretas, termos explicados na primeira aparição | Infantiizar ou encher de jargão | "Esta calculadora estima sua Taxa Metabólica Basal (TMB) e seu Gasto Energético Diário Total (TDEE)." |
| Cuidadoso | Mostra limites e não promete resultado | Medo ou excesso de ressalvas que escondem a resposta | "O resultado é uma triagem inicial e não substitui uma avaliação de saúde." |
| Prático | Entrega o número e o próximo passo | Frieza ou pressa | "Informe sexo, idade, peso, altura e nível de atividade." |
| Humano | Fala com uma pessoa comum, sem tom de palestra | Gíria forçada ou humor em tema sensível | "Em dias quentes ou com exercício intenso, a necessidade pode aumentar." |

**Tone by context:**
- Suporte: atencioso e objetivo; explicar onde clicar e o que o resultado significa.
- Lançamento: factual; anunciar a ferramenta e o que ela responde.
- Erros: dizer o que aconteceu, por que e como corrigir; nunca culpar o visitante.
- Vendas: não se aplica (produto gratuito).
- Redes sociais: educativo, uma ideia por publicação, sempre com link para a ferramenta.

**Terms we own:** "mostre a conta", "estimativa com referência", "no seu navegador".
**Never use (and why):** "emagreça X kg em Y dias" (promessa de resultado), "milagroso/detox" (sensacionalismo), "comprovado" sem fonte (claim não suportado), "melhor do Brasil" (superlativo sem prova).

## Proof Points
**Metrics:** 13 calculadoras públicas; cada uma exibe fórmula, referência, limitações e FAQ; 100% estático.
**Customers:** [A confirmar — ainda sem base de usuários divulgada.]
**Testimonials:** [A confirmar — nenhum depoimento real coletado até agora.]
**Value themes:**
| Theme | Proof |
|-------|-------|
| Transparência | Bloco "Fórmula utilizada" com referências em todas as calculadoras |
| Privacidade | Cálculo no navegador, sem backend, sem rastreadores ativos |
| Cuidado | Seção "Limitações" e aviso legal em todas as ferramentas |

## Goals
**Business goal:** atrair tráfego orgânico qualificado (SEO) e servir como primeiro ativo do portfólio de microsites.
**Conversion action:** usar uma calculadora e, quando fizer sentido, salvar os valores para reaproveitar em outra ferramenta ou no "Meu painel".
**Current metrics:** não há analytics ativo; métricas ainda não coletadas.

## Learnings
*Decisões e lições testadas. Mais recentes primeiro.*
| Date | Learning | Evidence | Applies to | Status |
|------|----------|----------|------------|--------|
| — | Nenhum aprendizado registrado ainda. | — | — | — |

## Changelog
- v1 (2026-12-28) — Contexto inicial criado a partir do README, das páginas e da memória do projeto.
