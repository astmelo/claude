# Atualizar o projeto da LP Costa Marques (Mac) com a versão publicada em 07/12/2026

Cole este arquivo inteiro na sessão do Claude Code aberta na pasta do projeto da LP (Astro, site Netlify `lp-costamarques-cidadania`).

## Contexto

Em 03/12 e 07/12 a LP foi alterada direto no Netlify (sem passar pelo projeto). O projeto local ficou desatualizado: **um deploy feito agora do Mac desfaz tudo e volta a enviar dados sensíveis à Meta.** Não publique nada antes de concluir este roteiro.

Motivo das mudanças: a Meta classificou o domínio na categoria Nacionalidade e avisou que pode bloquear eventos (Lead) a partir de 02/01/2027. A regra agora é: **a Meta recebe o mínimo** (PageView e Lead padrão com dados de contato criptografados). Respostas do quiz vão só para o Trello e para a mensagem do WhatsApp.

A versão publicada está neste repositório, como referência:
- `publicado/`: os arquivos finais (HTML, JS, `_redirects`) que estão no ar.
- `funcao/lead.js`: a função `/api/lead` que está no ar (formato Netlify Functions v1).

Use esses arquivos para comparar. As mudanças devem ser feitas **no código-fonte** (páginas `.astro`, scripts, função), e não copiando o build.

## Mudanças a aplicar no código-fonte

### 1. Endereços sem nacionalidade
- Página italiana: `/italiana` passa a ser `/v1`.
- Página portuguesa: `/portuguesa` passa a ser `/v2`.
- Quiz: `/diagnostico` passa a ser `/analise`.
- Todos os botões e links do quiz apontam para `/analise` (mantendo as UTMs da URL atual), **sem** `?cidadania=`.
- Canonical e `og:url` usam `https://lp.costamarquescidadania.com.br` (nunca `.netlify.app`).
- Imagens OG: `og-italiana.jpg` passa a ser `og-v1.jpg` e `og-portuguesa.jpg` passa a ser `og-v2.jpg`.
- Variável de ambiente `SITE_URL` no Netlify: trocar para `https://lp.costamarquescidadania.com.br`.
- A edge function que redireciona a raiz (`/`) deve mandar para `/v1`, ignorando `?cidadania=` (hoje manda para `/italiana` ou `/portuguesa`).
- `index.html` (fallback sem edge): redireciona para `/v1` + query.
- Copiar o arquivo `publicado/_redirects` para `public/_redirects` (redireciona os endereços antigos para os novos e liga `/api/lead` à função; se a função continuar no formato v2 com `config.path = "/api/lead"`, a primeira linha pode ser removida).
- Em todas as páginas, no início do `<head>` e **antes do GTM**, incluir:
  ```html
  <script>(function(){try{var u=new URL(location.href);if(u.searchParams.has('cidadania')){u.searchParams.delete('cidadania');history.replaceState(history.state,'',u.pathname+u.search+u.hash)}}catch(e){}})()</script>
  ```

### 2. Como o quiz sabe de qual página a pessoa veio
- Script da landing: guarda a página em `sessionStorage` (`cm_lp` = `/v1` ou `/v2`) e chama o `attribution` com essa página.
- Script do quiz: lê `sessionStorage.cm_lp` (`/v2` = portuguesa, qualquer outro valor = italiana). O botão Voltar da primeira pergunta leva a `/v1` ou `/v2`. Nada vem da URL.
- **Marca de teste:** se a URL de entrada (`/v1` ou `/v2`) tiver `?teste=1`, a landing grava `sessionStorage.cm_teste = "1"`. O quiz também grava se `/analise` abrir com `?teste=1`. No envio, o quiz manda `teste: true` quando `cm_teste === "1"` e `teste: false` nos outros casos.

### 3. Eventos no dataLayer (o que o GTM recebe)
- `diagnostico_inicio`: sem parâmetros.
- `diagnostico_etapa`: só `{ etapa: n }`.
- `diagnostico_concluido` (envio do contato): `{ event: 'diagnostico_concluido', event_id, user_em, user_ph, user_fn, user_ln }`. Os quatro `user_*` são SHA-256 (hex) calculados no navegador (`crypto.subtle`) com a **mesma normalização** da função: e-mail `trim` + minúsculo; telefone só dígitos com DDI; nome dividido por espaços, cada parte em minúsculo, sem acento e só a-z, `fn` = primeira parte, `ln` = última (só se houver mais de uma). Campo vazio não entra. **Nunca** valor em texto puro, `email`, `phone_number`, `user_data` nem respostas do quiz. O push acontece logo depois do POST para `/api/lead` (o hash é assíncrono); se `crypto.subtle` falhar, vai só com `event_id`.
- `whatsapp_click`: sem parâmetros.
- **Remover** o evento `lead_qualificado` e os campos `nacionalidade`, `fluxo`, `classificacao`, `codigo` de todos os eventos.

### 4. Dados enviados ao `/api/lead`
Enviar só: `respostas` (id, pergunta, resposta), `contato` (nome, whatsapp, email), `consentimento`, `lp` (`/v1` ou `/v2`), `origem` (UTMs e página), `pagina_url`, `data_hora`, `fbp`, `fbc`, `event_id` (o mesmo do `diagnostico_concluido`), `external_id` (UUID aleatório salvo em `localStorage.cm_xid`), `teste` (true ou false), `empresa` (honeypot) e `tempo_ms`.
Remover: `nacionalidade`, `fluxo`, `classificacao`, `codigo`, `orcamento`, `event_ids`.

### 5. Mensagem do WhatsApp
Continua montada com as respostas, como antes. Só sai a linha `Cód.: CM-…` das três variações de mensagem.

### 6. Função `/api/lead`
Substituir a lógica pela de `funcao/lead.js` (pode manter o formato v2 do projeto, desde que o comportamento seja igual):
- **Trello:** card na lista `TRELLO_ITALIANA_LIST_NOVOS` ou `TRELLO_PORTUGUESA_LIST_NOVOS`, conforme a resposta da pergunta de nacionalidade. Se a resposta for "Não sei", vale a página de origem (`lp`). O card leva contato, todas as respostas, a página, as UTMs e a data. Sem etiquetas A, B e C e sem a lista Nutrição. Se `teste === true`, o título do card começa com `[TESTE] `.
- **Meta (API de Conversões, `META_PIXEL_ID` e `META_CAPI_TOKEN`, Graph API v24.0):** só o evento `Lead`, com:
  - `event_id` (o mesmo do navegador), `event_time` em segundos Unix, `action_source: "website"`;
  - `event_source_url`: origem + caminho da página de envio, sem query (ex.: `https://lp.costamarquescidadania.com.br/analise`). Se `pagina_url` não for do domínio da LP, usa só a origem;
  - `user_data` com `em` (minúsculo, sem espaços), `ph` (só dígitos, com DDI), `fn` (primeiro nome) e `ln` (último sobrenome), nomes em minúsculo, sem acentos e só letras a-z, e `external_id`, todos em SHA-256 (uma vez só), mais `fbp`, `fbc`, `client_ip_address` (cabeçalho `x-nf-client-connection-ip`) e `client_user_agent` (cabeçalho da requisição do navegador), sem hash;
  - `external_id` = ID do card criado no Trello (o "CRM"). Por isso o card é criado **antes** do envio à Meta. Se o Trello falhar, usa o ID aleatório do navegador (`cm_xid`).
  - **Sem `custom_data`, sem LeadQualificado e sem nenhuma resposta do quiz.**
  - `test_event_code` só entra quando `META_TEST_EVENT_CODE` está preenchida **e** `teste === true`. Sem a marca de teste, o Lead vai normal mesmo com a variável preenchida.
- **Log:** só status técnicos, sem dados pessoais. Uma linha JSON por destino: `{"lead_api":{"destino":"trello","http":200}}` e `{"lead_api":{"destino":"meta","http":200,"teste":false,"campos":["em","ph","fn","ln","external_id","fbp","fbc","client_ip_address","client_user_agent"],"external_id":"trello","events_received":1,"messages":[],"fbtrace_id":"…"}}` (`campos` lista só os nomes enviados, nunca os valores). Em erro da Meta, também `erro: { code, subcode, type }`.
- Honeypot `empresa` preenchido: responde 200 e não envia nada.
- Responde 502 só se o Trello falhar (o navegador tenta de novo uma vez; a Meta deduplica pelo `event_id`).

### 6b. Variáveis de ambiente no Netlify (já configuradas em 07/12)
- `META_CAPI_TOKEN` e `TRELLO_TOKEN` estão **secretas**: escopos builds, functions e runtime, nos contextos production, deploy-preview e branch-deploy. Não existem no contexto de desenvolvimento local (`netlify dev`); para testar localmente, use um `.env` que **não** seja commitado.
- `META_TEST_EVENT_CODE`: só para testes no "Testar eventos". Apagar depois do teste. Lembre: a função só enxerga variáveis que existiam no momento do deploy.

### 7. Textos (alterados em 03/12)
- Depoimentos, título: "Eles estão fazendo a *dupla cidadania* com a gente" (antes: "Eles já estão com o *passaporte na mão*").
- Depoimentos, descrição: "Famosos que confiam na Costa Marques para conduzir o processo." (antes: "Famosos e famílias que fizeram o processo com a Costa Marques.")
- Carrossel de depoimentos: remover o vídeo do João Pedro (`SjqRvGJ-tW8`).
- Pergunta "Qual a nacionalidade do seu antepassado?": opções Italiana, Portuguesa e **Não sei** (`value: "nao-sei"`, que já tem fluxo próprio no quiz).

## Antes de publicar

1. Fazer o build e comparar com `publicado/`: links, eventos do dataLayer, payload do `/api/lead` e mensagem do WhatsApp devem bater.
2. Procurar no build por `nacionalidade`, `lead_qualificado`, `cidadania=`, `Cód.`, `netlify.app`, `/italiana"`, `/portuguesa"`, `/diagnostico"`, `phone_number` e `user_data`. O único resultado aceito é o título da pergunta "Qual a nacionalidade do seu antepassado?". Também não pode existir `fbq(` nem `connect.facebook.net` nas páginas: o pixel vem só do GTM.
3. Publicar com `netlify deploy --prod` **incluindo a função**.
4. Depois do deploy:
   - `GET https://lp.costamarquescidadania.com.br/api/lead` deve responder 405 (função ativa). Se responder 404, a função ficou de fora.
   - `/`, `/italiana`, `/portuguesa` e `/diagnostico?cidadania=italiana` devem terminar em `/v1`, `/v2` ou `/analise`, sem `cidadania` na URL.

## Atualização de 10/12/2026: versão "processo em andamento" e efeito dos rostos

Publicado direto no Netlify (deploy de 10/12). Arquivos de referência em `publicado/`: `processo.html`, `analise-processo.html`, `_astro/landing.Pr0c7a1x.js`, `_astro/quiz.Pr0c7a1x.js`, `v1.html`, `v2.html`.

### Página `/processo` (anúncios para quem já tem processo italiano)
- Cópia da `/v1` com as mesmas seções. Mudam só:
  - **"Em qual situação você está?"** (2 cards): "Meu processo já está em andamento" (botão "Analisar meu processo") e "Ainda não comecei o meu processo" (botão "Começar pela análise"). Os dois levam para `/analise-processo`.
  - **Etapas** (3 passos): Diagnóstico / Consulta do andamento / Plano até o passaporte.
  - Canonical e `og:url` em `/processo`. O FAQ é o mesmo da `/v1` até as respostas novas serem validadas.
- Script da landing: igual ao da `/v1`, mas grava `cm_lp = "/v1"` e `cm_proc = "/processo"` no sessionStorage e aponta os botões para `/analise-processo` + query.

### Formulário `/analise-processo`
- Mesmo componente do `/analise`. Pergunta inicial `p0`: "Você já tem um processo de cidadania em andamento?".
  - "Não, quero começar": segue o fluxo do `/analise` sem nenhuma mudança.
  - "Sim, já tenho um processo": perguntas `e1` a `e6` (etapa, via, quem cuida, necessidade, pessoas, orçamento). A pergunta inicial não é numerada; as outras aparecem como "Pergunta X de 6".
- Orçamento "Não": tela "Obrigado por responder!", como no `/analise`. Nos outros casos: "Seu processo tem como andar", com botão "Falar com o especialista no WhatsApp".
- Mensagem do WhatsApp: etapa, via, quem cuida, necessidade e pessoas. **Sem código.** A classificação A/B é calculada só no navegador e não vai para lugar nenhum.
- Rastreamento e envio **idênticos** ao `/analise`:
  - mesmos eventos no dataLayer (`diagnostico_etapa` não dispara para a `p0`);
  - mesmo payload do `/api/lead`, com `lp: "/v1"`, o que manda o card para o quadro Italiana.
  - A função e o GTM não mudaram.
- Variante portuguesa futura: acrescentar a página ao mapa `VAR` do quiz (ex.: `"/processo-v2": "portuguesa"`), com `cm_lp = "/v2"`.
- UTM recomendada: `utm_campaign=processo-v1` (sem nacionalidade).

### Efeito dos rostos no hero (`/v1`, `/v2`, `/processo`)
- Bloco `<style id="faces-hover">` no `<head>`. Com o mouse sobre a fileira:
  - os rostos se abrem lateralmente (`margin-left: -2px`);
  - o rosto apontado sobe e cresce levemente;
  - o efeito usa `translate` e `scale`, porque a animação de entrada `face-in` trava o `transform`.
- Só vale para dispositivos com mouse; com redução de movimento, não há transição. Levar para o CSS do componente do hero.
