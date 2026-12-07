# Teste real da LP e revisão do GTM: Costa Marques Cidadania

Instruções para o Claude executar no navegador (Claude in Chrome), com acesso ao Trello, ao Google Tag Manager e ao Gerenciador de Eventos da Meta.

## Contexto

A Meta classificou o domínio `lp.costamarquescidadania.com.br` na categoria Nacionalidade (pixel PX | Costa Marques, ID 1093291278084432). Para evitar o bloqueio de eventos, a LP foi refeita em 07/12/2026:
- endereços neutros: `/v1` (italiana), `/v2` (portuguesa), `/analise` (quiz);
- a Meta recebe **só** PageView e Lead, com dados de contato criptografados;
- as respostas do quiz vão só para o Trello e para a mensagem do WhatsApp.

Objetivo: confirmar que tudo chega ao Trello e que **nada além do mínimo** chega à Meta.

**Regras:** não publique no GTM sem mostrar as mudanças e receber confirmação. Não apague nada além do que está descrito. Anote o que encontrar em cada etapa.

---

## Parte 1: teste real

1. Abra o Gerenciador de Eventos da Meta → pixel **PX | Costa Marques** → aba **Testar eventos**. O código de teste precisa estar na variável `META_TEST_EVENT_CODE` do Netlify **antes do último deploy**: a função só enxerga variáveis que já existiam quando foi publicada.
2. Abra `https://lp.costamarquescidadania.com.br/v1?teste=1&utm_source=teste&utm_campaign=teste`. O `?teste=1` faz o Lead do servidor ir com o código de teste e o card do Trello começar com `[TESTE]`. Sem ele, o Lead vai para produção. Confira:
   - a URL ficou em `/v1`;
   - os botões levam para `/analise?utm_source=teste&utm_campaign=teste`, sem `cidadania`.
3. Clique em "Fazer minha análise gratuita" e responda o quiz. Na primeira pergunta, confira que aparecem **Italiana, Portuguesa e Não sei**.
4. No formulário final use:
   - Nome: `TESTE Claude (apagar)`
   - WhatsApp: o número que o André indicar
   - E-mail: o e-mail que o André indicar
5. Envie e confira:
   - **Navegador:** a tela de resultado aparece. A mensagem pronta do WhatsApp traz as respostas e **não** tem a linha "Cód.". Não precisa enviar a mensagem.
   - **Trello:** um card novo no topo da lista **Novos** do quadro **Italiana**, com contato, todas as respostas, a página "Italiana (/v1)", as UTMs de teste e a data.
   - **Meta (Testar eventos):** chegam **PageView** e **um único Lead**, recebido pelo navegador e pelo servidor e deduplicado. Abra os detalhes do Lead e confirme:
     - a URL do evento é `https://lp.costamarquescidadania.com.br/analise`, sem parâmetros;
     - no Lead do **servidor**, as informações do cliente reconhecidas: e-mail, telefone, nome, sobrenome, ID externo, endereço IP, agente do usuário, fbp (e fbc, se a entrada tiver `fbclid`);
     - o Lead aparece como **deduplicado** (navegador + servidor com o mesmo ID do evento);
     - não há parâmetros personalizados (nacionalidade, fluxo, classificação, código, respostas);
     - **não** chega nenhum evento LeadQualificado.
6. Repita o teste por `https://lp.costamarquescidadania.com.br/v2`, escolhendo **Portuguesa**. O card deve ir para a lista **Novos** do quadro **Portuguesa**.
7. Repita mais uma vez escolhendo **Não sei**. O card vai para o quadro da página de onde você veio.
8. Teste os endereços antigos. Todos devem terminar sem `cidadania` na URL:
   - `/` → `/v1`
   - `/italiana` → `/v1`
   - `/portuguesa?cidadania=portuguesa` → `/v2`
   - `/diagnostico?cidadania=italiana` → `/analise`
9. Apague os cards de teste no Trello.
10. Depois de algumas horas, veja no Gerenciador de Eventos a **Qualidade da correspondência do evento** do Lead e anote a nota.

**Se algo falhar:**
- Sem card no Trello: anote a resposta de `/api/lead` na aba Rede (Network) das ferramentas do desenvolvedor. 200 está ok; 502 é erro do Trello; 404 é função fora do ar.
- Lead só do navegador, sem o do servidor: o token da API de Conversões (`META_CAPI_TOKEN` no Netlify) pode estar inválido. Anote o erro que aparecer no Gerenciador de Eventos.
- Log da função: Netlify → projeto → Logs → Functions → `lead`. A linha `"destino":"meta"` mostra `http`, `campos` enviados, `events_received`, `messages` e `fbtrace_id`.
- Lead só do servidor, sem o do navegador: a tag de Lead do GTM não disparou (bloqueador de anúncios, ou a tag não está publicada/ligada ao `diagnostico_concluido`).

---

## Parte 2: revisão do GTM (contêiner GTM-P46ZRZCH)

### O que deve existir
- **Tag do pixel da Meta (PageView)** em todas as páginas.
- **Tag de Lead da Meta**, disparada só no evento personalizado `diagnostico_concluido`:
  - usa o `event_id` do dataLayer (o mesmo que o servidor usa para deduplicar);
  - sem nenhum parâmetro personalizado. Desde 07/12 (fim da tarde) o `diagnostico_concluido` também leva `user_em`, `user_ph`, `user_fn` e `user_ln`, já em SHA-256, para a correspondência avançada da tag de Lead. **Mudança no GTM a combinar com o André antes de publicar.**

### O que remover ou corrigir
1. **Tag de LeadQualificado** (ou qualquer tag disparada pelo evento `lead_qualificado`): pausar ou excluir, junto com o acionador. O evento não existe mais no site.
2. **Parâmetros personalizados** em qualquer tag da Meta: remover qualquer variável que leia `nacionalidade`, `fluxo`, `classificacao`, `codigo`, `pagina`, respostas do quiz ou URL da página com parâmetros.
3. **Cliques no WhatsApp:** nenhuma tag da Meta pode disparar em clique de link nem enviar a variável `Click URL` ou `Click Text`. O link do WhatsApp carrega as respostas do quiz no texto. Se existir uma tag da Meta ligada ao evento `whatsapp_click` ou a clique em link, pausar.
4. **Eventos de etapa do quiz** (`diagnostico_inicio`, `diagnostico_etapa`): não podem disparar tags da Meta. Para GA4 tudo bem, desde que sem dados pessoais.
5. **Variáveis da camada de dados** que leem `nacionalidade`, `fluxo`, `classificacao` ou `codigo`: excluir, porque não existem mais.
6. **Gerenciador de Eventos:** se existir conversão personalizada ou evento "LeadQualificado" configurado, desativar ou arquivar.

### Como finalizar
1. Use o **Visualizar** (modo de pré-visualização) do GTM na `/v1`, faça o quiz e confira que a única tag da Meta além do PageView é o Lead, no `diagnostico_concluido`.
2. Mostre ao André a lista de mudanças. Só depois da confirmação, **Envie** a nova versão com o nome "Eventos mínimos - categoria Nacionalidade".
3. Anote o número da versão publicada.

---

## Relatório final

Responda com:
- resultado de cada passo da Parte 1 (ok ou falhou, e o que apareceu);
- nota de qualidade da correspondência do Lead, se já disponível;
- lista do que foi removido ou alterado no GTM e número da versão publicada;
- qualquer coisa fora do esperado.
