import { n as e, t } from "./attribution.mcN80etm.js";
var n = `5521975800831`,
  r = [
    { value: `italiana`, label: `Italiana` },
    { value: `portuguesa`, label: `Portuguesa` },
    { value: `nao-sei`, label: `Não sei` },
  ],
  i = (e) => r.find((t) => t.value === e)?.label ?? e,
  a = (e) => (e === `italiana` || e === `portuguesa` ? `ita-pt` : e),
  o = {
    id: `p1`,
    title: `Qual a nacionalidade do seu antepassado?`,
    options: r.map((e) => e.label),
  };
// ===== Versão "processo em andamento" (página /processo) =====
// Pergunta inicial: separa quem quer começar (fluxo padrão do /analise) de quem já tem processo.
var P0 = {
    id: `p0`,
    title: `Você já tem um processo de cidadania em andamento?`,
    options: [`Não, quero começar`, `Sim, já tenho um processo`],
  },
  P0_SIM = `Sim, já tenho um processo`,
  // Texto da pergunta de orçamento: fácil de trocar quando a faixa for validada.
  PROC_ORCAMENTO = `O valor para dar continuidade ao seu processo depende do seu caso e é definido depois da análise. Como referência, os processos da Costa Marques têm parcelas de R$ 350 a R$ 2.000 por mês. Um investimento nessa faixa cabe no seu orçamento?`,
  PROC = [
    {
      id: `e1`,
      title: `Em que etapa está o seu processo?`,
      options: [
        `Ainda juntando documentos para dar entrada`,
        `Protocolado, aguardando audiência ou decisão`,
        `Saiu a sentença, aguardando transcrição ou passaporte`,
        `Não sei`,
      ],
    },
    {
      id: `e2`,
      title: `Por qual via?`,
      options: [`Judicial na Itália`, `Consulado`, `Morando na Itália`, `Não sei`],
    },
    {
      id: `e3`,
      title: `Quem cuida do processo hoje?`,
      options: [
        `Uma assessoria ou advogado, e está andando`,
        `Uma assessoria ou advogado que parou de responder`,
        `Estou fazendo por conta própria`,
      ],
    },
    {
      id: `e4`,
      title: `O que você mais precisa agora?`,
      options: [
        `Saber como está o meu processo`,
        `Destravar depois da sentença`,
        `Morar e trabalhar na Itália antes de terminar`,
        `Descobrir quais documentos faltam`,
      ],
    },
    {
      id: `e5`,
      title: `Quantas pessoas estão no processo, contando com você?`,
      options: [`1`, `2`, `3 a 4`, `5 ou mais`],
    },
    { id: `e6`, title: PROC_ORCAMENTO, options: [`Sim`, `Não`] },
  ];
// Classificação interna (não sai do navegador; hoje não muda tela nem mensagem).
function uP(t) {
  if (t.e6 !== `Sim`) return `C`;
  return t.e3 === `Uma assessoria ou advogado que parou de responder` ||
    t.e1 === `Saiu a sentença, aguardando transcrição ou passaporte` ||
    t.e4 === `Morar e trabalhar na Itália antes de terminar`
    ? `A`
    : `B`;
}
function mP(t, n) {
  return [
    `Olá! Já tenho processo de cidadania e fiz o diagnóstico no site da Costa Marques.`,
    `Nome: ${n}`,
    `Etapa: ${t.e1}`,
    `Via: ${t.e2}`,
    `Quem cuida: ${t.e3}`,
    `Preciso de: ${t.e4}`,
    `Pessoas: ${t.e5}`,
  ].join(`
`);
}
function s(e) {
  if (e === `italiana` || e === `portuguesa`) {
    let t = e === `italiana` ? `italiano` : `português`,
      n =
        e === `italiana`
          ? `O processo de cidadania italiana tem parcelas de R$ 350 a R$ 2.000 por mês. Esse valor cabe no seu orçamento?`
          : `O processo de cidadania portuguesa tem parcelas de R$ 300 a R$ 830 por mês. Esse valor cabe no seu orçamento?`;
    return [
      {
        id: `p2`,
        title: `Qual o seu grau de parentesco com o seu antepassado ${t}?`,
        options: [
          `Pai ou mãe`,
          `Avô ou avó`,
          `Bisavô ou bisavó`,
          `Trisavô ou mais distante`,
        ],
      },
      {
        id: `p3`,
        title: `Alguém da sua família já fez o processo de cidadania?`,
        options: [`Sim`, `Não`],
      },
      {
        id: `p4`,
        title: `Você já tem os documentos do processo?`,
        options: [`Sim, todos`, `Alguns`, `Nenhum`],
      },
      {
        id: `p5`,
        title: `Quantas pessoas acima de 14 anos vão fazer o processo, contando com você?`,
        options: [`1`, `2`, `3 a 4`, `5 ou mais`],
      },
      {
        id: `p6`,
        title: `Quando você pretende começar?`,
        options: [
          `Nos próximos 15 dias`,
          `Em até 30 dias`,
          `Em até 6 meses`,
          `Ainda estou pesquisando`,
        ],
      },
      { id: `p7`, title: n, options: [`Sim`, `Não`] },
    ];
  }
  return e === `nao-sei`
    ? [
        {
          id: `p2`,
          title: `Quais destes documentos você tem ou consegue conseguir?`,
          options: [
            `Certidões de nascimento, casamento ou óbito`,
            `Fotos, cartas ou documentos antigos`,
            `Só relatos da família`,
            `Nenhum`,
          ],
        },
        {
          id: `p3`,
          title: `A pesquisa genealógica para encontrar o seu antepassado tem parcelas de R$ 600 a R$ 750. Esse valor cabe no seu orçamento?`,
          options: [`Sim`, `Não`],
        },
      ]
    : [
        {
          id: `p2`,
          title: `Hoje atendemos cidadania italiana e portuguesa, mas fazemos pesquisa de certidões para outros processos. Você precisa encontrar algum documento?`,
          options: [`Sim`, `Não`],
        },
      ];
}
var c = (e) => (a(e) === `ita-pt` ? `p7` : a(e) === `nao-sei` ? `p3` : `p2`),
  l = (e, t) => e === `outra` && t.p2 === `Não`;
function u(e, t) {
  let n = a(e);
  if (n === `outra` || t[c(e)] !== `Sim`) return `C`;
  if (n === `nao-sei`) return `B`;
  let r = t.p4 === `Sim, todos` || t.p4 === `Alguns` || t.p3 === `Sim`,
    i = t.p6 === `Nos próximos 15 dias` || t.p6 === `Em até 30 dias`;
  return r && i ? `A` : `B`;
}
var d = (e) =>
    ({ italiana: `IT`, portuguesa: `PT`, "nao-sei": `GEN`, outra: `CERT` })[e],
  f = (e, t) => `CM-${t}-${d(e)}`,
  p = (e, t) => t[c(e)] === `Sim`;
function m(e, t, n, r) {
  let o = a(e);
  return o === `ita-pt`
    ? [
        `Olá! Fiz a análise gratuita no site da Costa Marques.`,
        `Nome: ${n}`,
        `Cidadania: ${i(e)}`,
        `Parentesco: ${t.p2}`,
        `Família já fez: ${t.p3}`,
        `Documentos: ${t.p4}`,
        `Requerentes: ${t.p5}`,
        `Início: ${t.p6}`,
      ].join(`
`)
    : o === `nao-sei`
      ? [
          `Olá! Fiz a análise gratuita no site da Costa Marques e quero encontrar meu antepassado.`,
          `Nome: ${n}`,
          `Documentos: ${t.p2}`,
        ].join(`
`)
      : [
          `Olá! Preciso de pesquisa de certidão para outro processo de cidadania.`,
          `Nome: ${n}`,
        ].join(`
`);
}
var h = (e) => `https://wa.me/${n}?text=${encodeURIComponent(e)}`,
  g = {
    A: {
      title: `Seu caso tem um bom ponto de partida`,
      text: `O próximo passo é falar com um especialista no WhatsApp: ele vai olhar o seu caso e te explicar todos os detalhes.`,
      cta: `Continuar no WhatsApp`,
    },
    B: {
      title: `Seu caso já tem um caminho`,
      text: `Para saber quais documentos faltam e como funciona o seu processo, continue o atendimento com um especialista no WhatsApp.`,
      cta: `Continuar no WhatsApp`,
    },
    "B-gen": {
      title: `Seu caso começa pela pesquisa`,
      text: `Nossa equipe de pesquisa encontra o seu antepassado e os documentos que você precisa. Continue no WhatsApp para um especialista te explicar como funciona.`,
      cta: `Continuar no WhatsApp`,
    },
    cert: {
      title: `Podemos te ajudar com os documentos`,
      text: `Continue no WhatsApp e conte para a nossa equipe qual certidão você precisa encontrar.`,
      cta: `Continuar no WhatsApp`,
    },
    proc: {
      title: `Seu processo tem como andar`,
      text: `Um especialista vai olhar as suas respostas e te explicar o próximo passo.`,
      cta: `Falar com o especialista no WhatsApp`,
    },
    nao: {
      title: `Obrigado por responder!`,
      text: `Guardamos as suas informações. Quando fizer sentido para você, nossa equipe pode te ajudar a dar o primeiro passo.`,
    },
    fim: {
      title: `Obrigado pelo interesse!`,
      text: `No momento, atendemos apenas cidadania italiana e portuguesa. Se precisar de pesquisa de certidões no futuro, é só voltar aqui.`,
    },
  };
function _(e, t, n) {
  return l(e, t)
    ? `fim`
    : p(e, t)
      ? e === `outra`
        ? `cert`
        : e === `nao-sei`
          ? `B-gen`
          : n === `A`
            ? `A`
            : `B`
      : `nao`;
}
var v = {
    title: `Pronto! Preencha seus dados para ver o seu resultado`,
    consent: `Aceito receber o contato da Costa Marques pelo WhatsApp.`,
    privacy: `Política de privacidade`,
    cta: `Ver meu resultado`,
    responseNote: `Nossa equipe responde em poucos minutos no horário comercial.`,
    nextEyebrow: `Próximo passo`,
    nextTitle: `Seu atendimento continua no WhatsApp`,
    nextSteps: [
      `Toque no botão abaixo`,
      `Envie a mensagem que já está pronta com as suas respostas`,
    ],
    nextWarn: `A conversa começa quando você envia a mensagem.`,
    instagram: `Acompanhe o Vitor no Instagram (@costamarquescidadania)`,
    instagramUrl: `https://www.instagram.com/costamarquescidadania/`,
  },
  y = (e) =>
    e
      .replace(/&/g, `&amp;`)
      .replace(/</g, `&lt;`)
      .replace(/>/g, `&gt;`)
      .replace(/"/g, `&quot;`);
function b(e) {
  return y(e).replace(/\[([^\]]+)\]/g, `<span class="placeholder">[$1]</span>`);
}
window.dataLayer = window.dataLayer || [];
var x = (e, t = {}) => window.dataLayer.push({ event: e, ...t }),
  S = () =>
    crypto.randomUUID
      ? crypto.randomUUID()
      : `${Date.now()}-${Math.random().toString(16).slice(2)}`,
  C = document.querySelector(`[data-diag]`);
C && w(C);
function w(n) {
  let d = n.querySelector(`[data-stage]`),
    p = n.querySelector(`[data-bar]`),
    y = n.querySelector(`[data-live]`),
    C = n.querySelector(`[data-diag-home]`),
    w = matchMedia(`(prefers-reduced-motion: reduce)`).matches,
    // Variantes previstas: /processo = italiana. Uma futura página portuguesa entra aqui.
    VP = (() => {
      try {
        return sessionStorage.getItem(`cm_proc`);
      } catch {
        return null;
      }
    })(),
    VAR = { "/processo": `italiana` },
    PG = VAR[VP] ? VP : `/processo`,
    T = VAR[PG],
    E = PG + location.search;
  C.href = E;
  let D = t(),
    O = T,
    k = {},
    Q = null,
    A = 0,
    j = !1,
    M = `C`,
    N = { nome: ``, phone: ``, email: `` },
    P = Date.now(),
    LQ = () => (Q === `proc` ? PROC : Q === `novo` ? [o, ...s(O)] : []),
    F = () => {
      let e = [
        { kind: `q`, q: P0, n: 0 },
        ...LQ().map((e, t) => ({ kind: `q`, q: e, n: t + 1 })),
      ];
      return (
        Q &&
          (Q === `proc` || !l(O, k)) &&
          e.push({ kind: `contact` }),
        Q && e.push({ kind: `result` }),
        e
      );
    },
    NQ = () => (Q === `proc` ? PROC.length : 1 + s(O).length),
    I = () => (Q === `proc` ? PROC.length + 1 : 1 + s(O).length + +!l(O, k));
  x(`diagnostico_inicio`);
  let L = {
    back: `<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M16 10H5M9 5l-5 5 5 5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
    arrow: `<svg class="btn__arrow" viewBox="0 0 20 20" aria-hidden="true"><path d="M4 10h11M11 5l5 5-5 5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
    check: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>`,
    wa: `<svg class="dg__waicon" viewBox="0 0 24 24" aria-hidden="true"><path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38a9.9 9.9 0 0 0 4.74 1.21h.01c5.46 0 9.9-4.45 9.9-9.91A9.84 9.84 0 0 0 12.04 2Zm0 18.15h-.01a8.2 8.2 0 0 1-4.19-1.15l-.3-.18-3.12.82.83-3.04-.2-.31a8.18 8.18 0 0 1-1.26-4.38c0-4.54 3.7-8.23 8.25-8.23a8.2 8.2 0 0 1 8.23 8.24c0 4.54-3.7 8.23-8.23 8.23Zm4.52-6.16c-.25-.12-1.47-.72-1.69-.81-.23-.08-.39-.12-.56.13-.16.24-.64.8-.78.97-.15.16-.29.18-.54.06a6.73 6.73 0 0 1-3.36-2.94c-.25-.44.25-.41.72-1.36.08-.16.04-.3-.02-.42-.06-.13-.56-1.34-.76-1.84-.2-.48-.41-.41-.56-.42h-.48a.92.92 0 0 0-.66.31c-.23.25-.87.85-.87 2.07s.89 2.4 1.01 2.56c.13.17 1.75 2.67 4.23 3.74 1.58.68 2.19.74 2.98.62.48-.07 1.47-.6 1.68-1.18.21-.58.21-1.08.14-1.18-.06-.1-.22-.16-.47-.28Z"/></svg>`,
  };
  function R(e) {
    let t = 0;
    e.kind === `q` && (t = e.n ? ((e.n - 1) / I()) * 100 : 0),
      e.kind === `contact` && (t = ((I() - 1) / I()) * 100),
      e.kind === `result` && (t = 100),
      (p.querySelector(`span`).style.width = `${Math.max(t, 4)}%`),
      p.setAttribute(`aria-valuenow`, String(Math.round(t)));
  }
  function z(e, t = !0) {
    let r = F();
    A = Math.min(e, r.length - 1);
    let i = r[A];
    R(i),
      n.classList.toggle(`is-contact`, i.kind === `contact`),
      n.classList.toggle(`is-result`, i.kind === `result`);
    let a = ``;
    if (i.kind === `q`) {
      let e = k[i.q.id],
        t = i.q.options.length === 2 ? ` dg__opts--2` : ``;
      a = `<div class="dg__screen">
        <p class="eyebrow dg__eyebrow">${i.n ? `Pergunta ${i.n} de ${NQ()}` : `Para começar`}</p>
        <h1 class="dg__title" tabindex="-1" id="dg-q">${b(i.q.title).replace(/R\$ /g, `R$\xA0`)}</h1>
        <div class="dg__opts${t}" role="group" aria-labelledby="dg-q">
          ${i.q.options.map((t) => `<button type="button" class="dg__opt" aria-pressed="${t === e}" data-opt="${b(t)}">${b(t)}</button>`).join(``)}
        </div>
        <div class="dg__nav">
          <button type="button" class="dg__back" data-back>${L.back}Voltar</button>
          ${e ? `<button type="button" class="btn" data-next>Continuar${L.arrow}</button>` : ``}
        </div>
      </div>`;
    } else a = i.kind === `contact` ? G() : Y();
    d.innerHTML = a;
    let o = d.firstElementChild;
    w || o.classList.add(`is-enter`), V(i);
    let s = d.querySelector(`.dg__title`);
    (y.textContent =
      i.kind === `q` ? (i.n ? `Pergunta ${i.n}: ` : ``) + i.q.title : s?.textContent || ``),
      t &&
        (s?.focus({ preventScroll: !0 }),
        window.scrollTo({ top: 0, behavior: `instant` }));
  }
  function B(e) {
    history.pushState({ dg: e }, ``), z(e);
  }
  function V(e) {
    d.querySelector(`[data-next]`)?.addEventListener(`click`, () => {
      (e.kind !== `q` || k[e.q.id]) &&
        (e.kind === `q` && e.n && x(`diagnostico_etapa`, { etapa: e.n }), B(A + 1));
    }),
      d.querySelector(`[data-back]`)?.addEventListener(`click`, () => {
        A === 0 ? (location.href = E) : history.back();
      }),
      e.kind === `q` &&
        d.querySelectorAll(`[data-opt]`).forEach((t) => {
          t.addEventListener(`click`, () => {
            let n = t.textContent.trim();
            d
              .querySelectorAll(`[data-opt]`)
              .forEach((e) => e.setAttribute(`aria-pressed`, String(e === t))),
              H(e.q, e.n, n),
              window.setTimeout(() => B(A + 1), w ? 0 : 260);
          });
        }),
      e.kind === `contact` && K(),
      e.kind === `result` &&
        d.querySelector(`[data-wa]`)?.addEventListener(`click`, () => {
          x(`whatsapp_click`);
        });
  }
  function H(e, t, n) {
    if (e.id === `p0`) {
      let e = n === P0_SIM ? `proc` : `novo`;
      e !== Q && ((Q = e), (O = T), (k = e === `novo` ? { p1: i(O) } : {}));
      k.p0 = n;
      return;
    }
    if (e.id === `p1`) {
      let e = r.find((e) => e.label === n).value;
      e !== O && ((O = e), (k = { p0: k.p0 }));
    }
    (k[e.id] = n), x(`diagnostico_etapa`, { etapa: t });
  }
  let U = [
      { c: `BR`, n: `Brasil`, d: `55`, f: `🇧🇷` },
      { c: `PT`, n: `Portugal`, d: `351`, f: `🇵🇹` },
      { c: `IT`, n: `Itália`, d: `39`, f: `🇮🇹` },
      { c: `US`, n: `Estados Unidos`, d: `1`, f: `🇺🇸` },
      { c: `ES`, n: `Espanha`, d: `34`, f: `🇪🇸` },
      { c: `GB`, n: `Reino Unido`, d: `44`, f: `🇬🇧` },
      { c: `FR`, n: `França`, d: `33`, f: `🇫🇷` },
      { c: `DE`, n: `Alemanha`, d: `49`, f: `🇩🇪` },
      { c: `IE`, n: `Irlanda`, d: `353`, f: `🇮🇪` },
      { c: `AR`, n: `Argentina`, d: `54`, f: `🇦🇷` },
      { c: `OT`, n: `Outro país`, d: ``, f: `🌐` },
    ],
    W = (e) => {
      let t = e.slice(0, 11);
      return t.length <= 2
        ? t.length
          ? `(${t}`
          : ``
        : t.length <= 6
          ? `(${t.slice(0, 2)}) ${t.slice(2)}`
          : t.length <= 10
            ? `(${t.slice(0, 2)}) ${t.slice(2, 6)}-${t.slice(6)}`
            : `(${t.slice(0, 2)}) ${t.slice(2, 7)}-${t.slice(7)}`;
    };
  function G() {
    return `<div class="dg__screen">
      <p class="eyebrow dg__eyebrow">Última etapa</p>
      <h1 class="dg__title" tabindex="-1">${b(v.title)}</h1>
      <form class="dg__form" novalidate data-form>
        <div class="dg__field">
          <label for="dg-nome">Nome</label>
          <input class="dg__input" id="dg-nome" name="nome" type="text" autocomplete="name" required aria-describedby="dg-nome-err" value="${b(N.nome)}" />
          <p class="dg__err" id="dg-nome-err"></p>
        </div>
        <div class="dg__field">
          <label for="dg-tel">WhatsApp</label>
          <div class="dg__phone">
            <select class="dg__select" id="dg-pais" name="pais" aria-label="País do telefone">
              ${U.map((e) => `<option value="${e.c}"${e.c === `BR` ? ` selected` : ``}>${e.f} ${e.d ? `+` + e.d : e.n}</option>`).join(``)}
            </select>
            <input class="dg__input" id="dg-tel" name="whatsapp" type="tel" inputmode="tel" autocomplete="tel-national" placeholder="(21) 99999-9999" required aria-describedby="dg-tel-err" />
          </div>
          <p class="dg__err" id="dg-tel-err"></p>
        </div>
        <div class="dg__field">
          <label for="dg-email">E-mail</label>
          <input class="dg__input" id="dg-email" name="email" type="email" inputmode="email" autocomplete="email" required aria-describedby="dg-email-err" value="${b(N.email)}" />
          <p class="dg__err" id="dg-email-err"></p>
        </div>
        <div class="dg__hp" aria-hidden="true"><label for="dg-empresa">Empresa</label><input id="dg-empresa" name="empresa" type="text" tabindex="-1" autocomplete="off" /></div>
        <div class="dg__field">
          <label class="dg__check"><input type="checkbox" name="lgpd" required aria-describedby="dg-lgpd-err" /><span>${b(v.consent)} <a href="/privacidade" target="_blank" rel="noopener">${v.privacy}</a></span></label>
          <p class="dg__err" id="dg-lgpd-err"></p>
        </div>
        <button type="submit" class="btn">${v.cta}${L.arrow}</button>
      </form>
      <div class="dg__nav"><button type="button" class="dg__back" data-back>${L.back}Voltar</button></div>
    </div>`;
  }
  function K() {
    let e = d.querySelector(`[data-form]`),
      t = e.querySelector(`#dg-pais`),
      n = e.querySelector(`#dg-tel`),
      r = () => t.value === `BR`;
    n.addEventListener(`input`, () => {
      r() && (n.value = W(n.value.replace(/\D/g, ``)));
    }),
      t.addEventListener(`change`, () => {
        let e = n.value.replace(/\D/g, ``);
        r() && (n.value = W(e)),
          (n.placeholder = r()
            ? `(21) 99999-9999`
            : t.value === `OT`
              ? `+00 000 000 000`
              : `Número com código de área`);
      });
    let i = (t, n) => {
      t.setAttribute(`aria-invalid`, n ? `true` : `false`),
        (e.querySelector(`#${t.getAttribute(`aria-describedby`)}`).textContent =
          n);
    };
    e.addEventListener(`submit`, (r) => {
      r.preventDefault();
      let a = e.querySelector(`#dg-nome`),
        o = e.querySelector(`#dg-email`),
        s = e.querySelector(`[name=lgpd]`),
        c = U.find((e) => e.c === t.value),
        l = n.value.replace(/\D/g, ``),
        u = [],
        d = a.value.trim().length >= 2;
      u.push([a, d ? `` : `Digite o seu nome.`]);
      let f;
      (f =
        c.c === `BR`
          ? (l.length === 10 || (l.length === 11 && l[2] === `9`)) &&
            +l.slice(0, 2) >= 11
          : c.c === `OT`
            ? l.length >= 8 && l.length <= 15
            : l.length >= 6 && l.length <= 14),
        u.push([
          n,
          f
            ? ``
            : c.c === `BR`
              ? `Digite o WhatsApp com DDD.`
              : `Digite o número completo.`,
        ]);
      let p = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(o.value.trim());
      u.push([o, p ? `` : `Digite um e-mail válido.`]),
        u.push([s, s.checked ? `` : `Marque a autorização para continuar.`]),
        u.forEach(([e, t]) => i(e, t));
      let m = u.find(([, e]) => e);
      if (m) {
        m[0].focus();
        return;
      }
      let h = c.c === `OT` ? `+${l}` : `+${c.d}${l}`;
      (N = {
        nome: a.value.trim(),
        phone: h,
        email: o.value.trim().toLowerCase(),
      }),
        q(e.querySelector(`#dg-empresa`).value);
    });
  }
  const cmH = async (v) => {
      const b = await crypto.subtle.digest(
        `SHA-256`,
        new TextEncoder().encode(v),
      );
      return [...new Uint8Array(b)]
        .map((e) => e.toString(16).padStart(2, `0`))
        .join(``);
    },
    cmK = (v) =>
      v
        .normalize(`NFD`)
        .replace(/[\u0300-\u036f]/g, ``)
        .toLowerCase()
        .replace(/[^a-z]/g, ``);
  async function cmUd(n) {
    try {
      const o = {},
        em = String(n.email || ``)
          .trim()
          .slice(0, 200)
          .toLowerCase(),
        ph = String(n.phone || ``)
          .trim()
          .slice(0, 30)
          .replace(/\D/g, ``),
        p = String(n.nome || ``)
          .trim()
          .slice(0, 120)
          .split(/\s+/)
          .map(cmK)
          .filter(Boolean),
        fn = p[0] || ``,
        ln = p.length > 1 ? p[p.length - 1] : ``;
      if (em) o.user_em = await cmH(em);
      if (ph) o.user_ph = await cmH(ph);
      if (fn) o.user_fn = await cmH(fn);
      if (ln) o.user_ln = await cmH(ln);
      return o;
    } catch {
      return {};
    }
  }
  function q(t) {
    M = Q === `proc` ? uP(k) : u(O, k);
    let r = S(),
      X,
      Z = !1;
    try {
      new URLSearchParams(location.search).get(`teste`) === `1` &&
        sessionStorage.setItem(`cm_teste`, `1`),
        (Z = sessionStorage.getItem(`cm_teste`) === `1`);
    } catch {}
    try {
      (X = localStorage.getItem(`cm_xid`)),
        X || ((X = S()), localStorage.setItem(`cm_xid`, X));
    } catch {
      X = S();
    }
    let l = [P0, ...LQ()];
    J({
      respostas: l.map((e) => ({
        id: e.id,
        pergunta: e.title,
        resposta: k[e.id] ?? ``,
      })),
      contato: { nome: N.nome, whatsapp: N.phone, email: N.email },
      consentimento: !0,
      lp: T === `portuguesa` ? `/v2` : `/v1`,
      origem: D,
      pagina_url: location.href,
      data_hora: new Date().toISOString(),
      ...e(),
      event_id: r,
      external_id: X,
      teste: Z,
      empresa: t,
      tempo_ms: Date.now() - P,
    }),
      (j = !0),
      B(F().length - 1),
      cmUd(N).then((h) => x(`diagnostico_concluido`, { event_id: r, ...h }));
  }
  function J(e, t = 1) {
    fetch(`/api/lead`, {
      method: `POST`,
      headers: { "Content-Type": `application/json` },
      body: JSON.stringify(e),
      keepalive: !0,
    })
      .then((e) => {
        if (!e.ok) throw Error(`HTTP ${e.status}`);
      })
      .catch((n) => {
        console.error(`[diagnostico] falha ao enviar o lead`, t, n),
          t < 2 && window.setTimeout(() => J(e, t + 1), 2e3);
      });
  }
  function Y() {
    let e = Q === `proc` ? (M === `C` ? `nao` : `proc`) : _(O, k, M),
      t = g[e],
      n = ``;
    if (t.cta) {
      let e = h(Q === `proc` ? mP(k, N.nome) : m(O, k, N.nome, M));
      n = `<section class="dg__next" aria-labelledby="dg-next">
        <p class="eyebrow dg__eyebrow">${v.nextEyebrow}</p>
        <h2 class="dg__nexttitle" id="dg-next">${b(v.nextTitle)}</h2>
        <ol class="dg__steps">${v.nextSteps.map((e) => `<li>${b(e)}</li>`).join(``)}</ol>
        <a class="btn dg__wa" href="${e}" target="_blank" rel="noopener" data-wa>${L.wa}${t.cta}</a>
        <p class="dg__warn">${b(v.nextWarn)} ${b(v.responseNote)}</p>
      </section>`;
    } else
      n =
        e === `nao`
          ? `<p><a class="dg__link" href="${v.instagramUrl}" target="_blank" rel="noopener">${v.instagram}</a></p>`
          : `<p><a class="dg__link" href="${E}">Voltar para a página</a></p>`;
    return `<div class="dg__screen dg__result">
      <span class="dg__mark" aria-hidden="true">${L.check}</span>
      <h1 class="dg__title" tabindex="-1">${b(t.title)}</h1>
      <p class="dg__text">${b(t.text)}</p>
      ${n}
    </div>`;
  }
  window.addEventListener(`popstate`, (e) => {
    j
      ? (location.href = E)
      : z(e.state && typeof e.state.dg == `number` ? e.state.dg : 0);
  }),
    history.replaceState({ dg: 0 }, ``),
    z(0, !1);
}
