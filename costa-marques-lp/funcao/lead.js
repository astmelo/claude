// /api/lead — recebe o diagnóstico da LP.
// Trello: recebe tudo (contato, respostas e origem) para o time comercial.
// Meta (API de Conversões): recebe só o evento Lead padrão, com dados de contato
// criptografados (em, ph, fn, ln, external_id = ID do card) e sinais técnicos. Nenhuma resposta do quiz, nenhum parâmetro personalizado.
const crypto = require('crypto');

const SITE = 'https://lp.costamarquescidadania.com.br/';
const GRAPH = 'https://graph.facebook.com/v24.0';
const env = (k) => (process.env[k] || '').trim();

const sha = (v) => crypto.createHash('sha256').update(v).digest('hex');
const clean = (v, max = 500) => (typeof v === 'string' ? v.trim().slice(0, max) : '');
// Nome para a Meta: minúsculo, sem acentos, sem pontuação (só a-z).
const nameKey = (v) => v.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z]/g, '');

// URL do evento: só origem + caminho da página do site (sem query, sem hash).
function sourceUrl(u) {
  try {
    const x = new URL(u);
    if (x.origin === SITE.slice(0, -1)) return x.origin + x.pathname;
  } catch {}
  return SITE;
}

const json = (status, body) => ({
  statusCode: status,
  headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
  body: JSON.stringify(body),
});

function trelloList(b) {
  const p1 = (b.respostas || []).find((r) => r && r.id === 'p1');
  const resp = clean(p1 && p1.resposta).toLowerCase();
  const pt = resp === 'portuguesa' || (resp !== 'italiana' && b.lp === '/v2');
  return env(pt ? 'TRELLO_PORTUGUESA_LIST_NOVOS' : 'TRELLO_ITALIANA_LIST_NOVOS');
}

function cardText(b) {
  const c = b.contato || {};
  const o = b.origem || {};
  const quando = new Date(b.data_hora || Date.now()).toLocaleString('pt-BR', { timeZone: 'America/Sao_Paulo' });
  const respostas = (b.respostas || [])
    .filter((r) => r && clean(r.resposta))
    .map((r) => `**${clean(r.pergunta, 300)}**\n${clean(r.resposta, 300)}`)
    .join('\n\n');
  const utm = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term']
    .filter((k) => clean(o[k]))
    .map((k) => `- ${k}: ${clean(o[k], 300)}`)
    .join('\n');
  const desc = [
    '## Contato',
    `- Nome: ${clean(c.nome, 120)}`,
    `- WhatsApp: ${clean(c.whatsapp, 30)}`,
    `- E-mail: ${clean(c.email, 200)}`,
    '',
    '## Respostas',
    respostas || '-',
    '',
    '## Origem',
    `- Página: ${b.lp === '/v2' ? 'Portuguesa (/v2)' : 'Italiana (/v1)'}`,
    utm || null,
    `- Recebido em: ${quando}`,
  ].filter((l) => l !== null).join('\n');
  const prefix = b.teste === true ? '[TESTE] ' : '';
  return { name: `${prefix}${clean(c.nome, 120) || 'Lead'} · ${clean(c.whatsapp, 30)}`, desc: desc.slice(0, 16000) };
}

// Log só com status técnicos: nada de dados pessoais.
const log = (obj) => console.log(JSON.stringify({ lead_api: obj }));

async function sendTrello(b) {
  const idList = trelloList(b);
  const { name, desc } = cardText(b);
  const qs = new URLSearchParams({ key: env('TRELLO_KEY'), token: env('TRELLO_TOKEN'), idList, name, desc, pos: 'top' });
  const r = await fetch(`https://api.trello.com/1/cards?${qs}`, { method: 'POST', headers: { Accept: 'application/json' } });
  log({ destino: 'trello', http: r.status });
  if (!r.ok) throw new Error(`Trello HTTP ${r.status}`);
  let card = {};
  try { card = await r.json(); } catch {}
  return clean(card.id, 100); // ID do lead no CRM (card do Trello)
}

async function sendLead(b, headers, crmId) {
  const c = b.contato || {};
  const email = clean(c.email, 200).toLowerCase();
  const phone = clean(c.whatsapp, 30).replace(/\D/g, '');
  const partes = clean(c.nome, 120).split(/\s+/).map(nameKey).filter(Boolean);
  const fn = partes[0] || '';
  const ln = partes.length > 1 ? partes[partes.length - 1] : '';
  // external_id: ID do card no Trello (o "CRM"); se o Trello falhar, o ID aleatório do navegador.
  const xid = crmId || clean(b.external_id, 100);
  const ip = headers['x-nf-client-connection-ip'] || headers['client-ip'] || (headers['x-forwarded-for'] || '').split(',')[0].trim();
  const user_data = {
    em: email ? [sha(email)] : undefined,
    ph: phone ? [sha(phone)] : undefined,
    fn: fn ? [sha(fn)] : undefined,
    ln: ln ? [sha(ln)] : undefined,
    external_id: xid ? [sha(xid)] : undefined,
    fbp: clean(b.fbp, 200) || undefined,
    fbc: clean(b.fbc, 400) || undefined,
    client_ip_address: ip || undefined,
    client_user_agent: clean(headers['user-agent'], 500) || undefined,
  };
  Object.keys(user_data).forEach((k) => user_data[k] === undefined && delete user_data[k]);
  const payload = {
    data: [{
      event_name: 'Lead',
      event_time: Math.floor(Date.now() / 1000),
      event_id: clean(b.event_id, 100) || undefined,
      action_source: 'website',
      event_source_url: sourceUrl(b.pagina_url),
      user_data,
    }],
  };
  // Código de teste só vale com a variável preenchida E o envio marcado como teste (?teste=1 na entrada).
  const teste = b.teste === true && !!env('META_TEST_EVENT_CODE');
  if (teste) payload.test_event_code = env('META_TEST_EVENT_CODE');
  const r = await fetch(`${GRAPH}/${env('META_PIXEL_ID')}/events?access_token=${encodeURIComponent(env('META_CAPI_TOKEN'))}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  let res = {};
  try { res = await r.json(); } catch {}
  const err = res.error || {};
  log({
    destino: 'meta', http: r.status, teste,
    campos: Object.keys(user_data), // só os nomes dos campos, nunca os valores
    external_id: crmId ? 'trello' : 'navegador',
    events_received: res.events_received, messages: res.messages, fbtrace_id: res.fbtrace_id || err.fbtrace_id,
    erro: r.ok ? undefined : { code: err.code, subcode: err.error_subcode, type: err.type },
  });
  if (!r.ok) throw new Error(`Meta HTTP ${r.status}`);
  return r.status;
}

exports.handler = async (event) => {
  if (event.httpMethod !== 'POST') return json(405, { ok: false });
  let b;
  try {
    b = JSON.parse(event.isBase64Encoded ? Buffer.from(event.body || '', 'base64').toString() : event.body || '');
  } catch {
    return json(400, { ok: false });
  }
  if (!b || typeof b !== 'object') return json(400, { ok: false });
  if (clean(b.empresa)) return json(200, { ok: true }); // honeypot
  const c = b.contato || {};
  if (!clean(c.nome) || (!clean(c.whatsapp) && !clean(c.email))) return json(400, { ok: false });

  const headers = Object.fromEntries(Object.entries(event.headers || {}).map(([k, v]) => [k.toLowerCase(), v]));
  // Primeiro o card (para usar o ID dele como external_id), depois um único Lead na Meta.
  const [trello] = await Promise.allSettled([sendTrello(b)]);
  const [meta] = await Promise.allSettled([sendLead(b, headers, trello.status === 'fulfilled' ? trello.value : '')]);
  if (trello.status === 'rejected') log({ destino: 'trello', falha: trello.reason && trello.reason.message });
  if (meta.status === 'rejected') log({ destino: 'meta', falha: meta.reason && meta.reason.message });
  // Só pede nova tentativa ao navegador se o Trello falhar (o Lead na Meta é deduplicado pelo event_id).
  return json(trello.status === 'fulfilled' ? 200 : 502, {
    ok: trello.status === 'fulfilled',
    trello: trello.status === 'fulfilled' ? 'ok' : 'erro',
    meta: meta.status === 'fulfilled' ? 'ok' : 'erro',
  });
};
