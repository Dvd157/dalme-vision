// Dalme Vision server (Cloudflare Worker).
// PayPal tells it who subscribed or cancelled; it creates the venue, emails the private link and says if a QR code may open.
// Secrets live only in Cloudflare: PAYPAL_SECRET, RESEND_KEY, ADMIN_PASSWORD. Storage: KV namespace bound as DB.
const CFG = {
  clientId: 'AYF-hlTi1XKBvgCrftPe8AHq1xEZmA0UmzChqKI3-tDM3o5Qm_Y9t5pC5bxmEiwq1eNAyA9n-WJakogn',
  plans: {
    'P-7KJ122885L522423FNM2TMKI': { plan: 'themes-games', label: 'Experiences', price: 'US$23' },
    'P-11545218PX4469849NM2TPXY': { plan: 'brand-games', label: 'Experiences + Your Logo', price: 'US$33' }
    // machine + subscription: set the variable PLAN_KIT with its P- code
  },
  site: 'https://dvd157.github.io/dalme-vision/',
  members: 'https://dvd157.github.io/dalme-vision/vendas/membros/',
  from: 'Dalme Vision <vision@dalmeshop.com>',
  owner: 'dalmeshop@outlook.com'
};
const EVENTS = ['BILLING.SUBSCRIPTION.ACTIVATED', 'BILLING.SUBSCRIPTION.UPDATED', 'BILLING.SUBSCRIPTION.CANCELLED', 'BILLING.SUBSCRIPTION.SUSPENDED',
  'BILLING.SUBSCRIPTION.EXPIRED', 'BILLING.SUBSCRIPTION.PAYMENT.FAILED', 'PAYMENT.SALE.COMPLETED', 'PAYMENT.SALE.REFUNDED', 'PAYMENT.SALE.REVERSED'];
const PRIZES = [['FREE DRINK', 'DRINK GRÁTIS', '🍸', 7, true], ['10% OFF', '10% OFF', '⭐', 5.75, true], ['FREE SHOT', 'SHOT GRÁTIS', '🥃', 5.75, true], ['TRY AGAIN', 'TENTE DE NOVO', '🍀', 35, false],
  ['50% OFF', '50% OFF', '💰', 0, true], ['10% OFF', '10% OFF', '⭐', 5.75, true], ['FREE DESSERT', 'SOBREMESA GRÁTIS', '🍰', 5.75, true], ['TRY AGAIN', 'TENTE DE NOVO', '🍀', 35, false]]
  .map(([en, pt, icon, weight, win]) => ({ en, pt, icon, weight, win }));
const DAY = 864e5, CORS = { 'access-control-allow-origin': '*', 'access-control-allow-headers': 'content-type,x-key', 'access-control-allow-methods': 'GET,POST,OPTIONS' };
const json = (o, s = 200, h = {}) => new Response(JSON.stringify(o), { status: s, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', ...h } });
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const clean = (s, n) => String(s ?? '').replace(/[<>&"`\\\u0000-\u001f]/g, '').trim().slice(0, n);
const hex = b => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
const sha = async s => hex(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)));
const same = async (a, b) => (await sha(String(a))) === (await sha(String(b)));
const addMonth = t => { const d = new Date(t); d.setUTCMonth(d.getUTCMonth() + 1); return d.getTime(); };
const api = env => env.PAYPAL_API || 'https://api-m.paypal.com';
const planOf = (env, id) => CFG.plans[id] || (env.PLAN_KIT && id === env.PLAN_KIT ? { plan: 'brand-games', label: 'Machine + Experiences + Your Logo', price: 'US$289 + US$33', kit: true } : null);
const getBar = (env, id) => env.DB.get('bar:' + id, 'json');
const putBar = (env, b) => env.DB.put('bar:' + b.id, JSON.stringify(b));
const linkOf = b => `${CFG.members}?bar=${b.id}&k=${b.key}`;

async function secret(env) {
  let s = await env.DB.get('sys:secret');
  if (!s) { s = hex(crypto.getRandomValues(new Uint8Array(32))); await env.DB.put('sys:secret', s); }
  return s;
}
async function ids(env, seed) {   // always the same code for the same subscription, so a repeated PayPal notice never makes a second venue
  const k = await crypto.subtle.importKey('raw', new TextEncoder().encode(await secret(env)), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const h = hex(await crypto.subtle.sign('HMAC', k, new TextEncoder().encode(seed)));
  return { id: 'v' + h.slice(0, 10), key: h.slice(20, 44) };
}

// ---------- PayPal
async function pp(env, path, opt = {}) {
  const t = await fetch(api(env) + '/v1/oauth2/token', { method: 'POST', headers: { authorization: 'Basic ' + btoa((env.PAYPAL_CLIENT_ID || CFG.clientId) + ':' + env.PAYPAL_SECRET), 'content-type': 'application/x-www-form-urlencoded' }, body: 'grant_type=client_credentials' });
  if (!t.ok) throw new Error('PayPal login failed (' + t.status + ')');
  const { access_token } = await t.json();
  const r = await fetch(api(env) + path, { ...opt, headers: { authorization: 'Bearer ' + access_token, 'content-type': 'application/json' } });
  if (!r.ok) throw new Error('PayPal ' + path.split('/').slice(0, 4).join('/') + ' ' + r.status + ' ' + (await r.text()).slice(0, 200));
  return r.json();
}
async function genuine(env, req, raw) {
  const h = n => req.headers.get('paypal-' + n), id = await env.DB.get('sys:webhook');
  if (!id || !h('transmission-id') || !h('transmission-sig')) return false;
  const head = JSON.stringify({ auth_algo: h('auth-algo'), cert_url: h('cert-url'), transmission_id: h('transmission-id'), transmission_sig: h('transmission-sig'), transmission_time: h('transmission-time'), webhook_id: id });
  const v = await pp(env, '/v1/notifications/verify-webhook-signature', { method: 'POST', body: head.slice(0, -1) + ',"webhook_event":' + raw + '}' });
  return v.verification_status === 'SUCCESS';
}
function paidUntil(sub) {   // how long the money already received covers
  const last = sub.billing_info?.last_payment?.time, live = sub.status === 'ACTIVE';
  if (last) return addMonth(last) + (live ? 7 : 1) * DAY;      // while active, a week for PayPal to retry a failed card
  return live ? Date.parse(sub.start_time || sub.create_time) + 3 * DAY : 0;
}
const isOn = b => b.off ? false : b.manual ? true : Date.now() < b.until;

async function sync(env, subId) {   // PayPal is the source of truth: read the subscription again on every notice
  const sub = await pp(env, '/v1/billing/subscriptions/' + encodeURIComponent(subId)), p = planOf(env, sub.plan_id);
  if (!p) return { sub, unknown: true };
  const { id, key } = await ids(env, sub.id), old = await getBar(env, id);
  if (!old && sub.status !== 'ACTIVE') return { sub, p };
  const s = sub.subscriber || {}, a = s.shipping_address;
  const b = { ...(old || { id, key, created: Date.now(), mail: {} }), sub: sub.id, plan: p.plan, label: p.label, kit: !!p.kit, status: sub.status, until: paidUntil(sub), email: s.email_address || old?.email,
    person: [s.name?.given_name, s.name?.surname].filter(Boolean).join(' '), paid: sub.billing_info?.last_payment?.amount || null, checked: Date.now(),
    address: a ? [a.name?.full_name, ...['address_line_1', 'address_line_2', 'admin_area_2', 'admin_area_1', 'postal_code', 'country_code'].map(k => a.address?.[k])].filter(Boolean).join(', ') : old?.address || '' };
  await putBar(env, b);
  return { sub, p, b, isNew: !old };
}

// ---------- emails
async function send(env, to, subject, html, tag) {
  const r = await fetch((env.RESEND_API || 'https://api.resend.com') + '/emails', { method: 'POST', headers: { authorization: 'Bearer ' + env.RESEND_KEY, 'content-type': 'application/json', ...(tag ? { 'idempotency-key': tag } : {}) },
    body: JSON.stringify({ from: env.EMAIL_FROM || CFG.from, to: [to], reply_to: env.OWNER_EMAIL || CFG.owner, subject, html, text: html.replace(/<style[\s\S]*?<\/style>/g, '').replace(/<a [^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/g, '$2: $1').replace(/<\/(p|h1|li|div|tr)>/g, '\n').replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/\n\s*\n+/g, '\n\n').trim() }) });
  if (!r.ok) throw new Error('Email failed (' + r.status + ') ' + (await r.text()).slice(0, 200));
}
const owner = (env, subject, lines, tag) => send(env, env.OWNER_EMAIL || CFG.owner, subject, lines.map(l => `<p>${l}</p>`).join(''), tag);
const shell = (title, body) => `<!doctype html><html lang="en"><body style="margin:0;background:#f6efe4"><table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:24px 12px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:580px;background:#ffffff;border-radius:12px;overflow:hidden;font:16px/1.55 Arial,Helvetica,sans-serif;color:#2a0912">
<tr><td style="background:#24060f;color:#ffd25a;padding:22px 28px;font-size:20px;font-weight:bold">Dalme Vision</td></tr>
<tr><td style="padding:28px"><h1 style="font-size:26px;line-height:1.2;margin:0 0 14px">${title}</h1>${body}</td></tr>
<tr><td style="padding:18px 28px;background:#fff4e4;font-size:13px">Questions? Just reply to this email.</td></tr></table></td></tr></table></body></html>`;
const btn = (href, t) => `<p style="margin:24px 0"><a href="${esc(href)}" style="background:#c3132f;color:#ffffff;text-decoration:none;font-weight:bold;padding:15px 26px;border-radius:6px;display:inline-block">${t}</a></p>`;
function welcome(b) {
  const brand = b.plan.includes('brand'), hi = b.person ? `Hi ${esc(b.person.split(' ')[0])},` : 'Hi,';
  const steps = ['<b>Print your QR codes.</b> There is one for each experience. Put them on the menu, the table or the counter.', '<b>Top the drink with the bubble</b> and hand over the QR code.', '<b>Your guest scans it, taps the bubble</b>, and the experience appears inside. No app needed.'];
  return shell('Your members area is ready', `<p>${hi}</p><p>Thank you for subscribing to Dalme Vision (${esc(b.label)}). Everything your venue needs is in your private members area.</p>${btn(linkOf(b), 'Open my members area')}
<p><b>Keep this email.</b> The link is private to your venue, so share it only with your team.</p><ol style="padding-left:20px">${steps.map(s => `<li style="margin-bottom:10px">${s}</li>`).join('')}</ol>
${brand ? '<p><b>Next: add your logo.</b> In the members area, open “Your logo” and choose the file. A PNG with a transparent background looks best. It then spins inside the bubble before every experience.</p>' : ''}
${b.kit ? `<p><b>About your machine.</b> Please reply to this email with the 3 aromas you would like${b.address ? ', and confirm the delivery address:</p><p style="background:#fff4e4;padding:12px 14px;border-radius:6px">' + esc(b.address) + '</p>' : ' and your full delivery address with a phone number.</p>'}` : ''}
<p>In the members area you can also set your venue's name and choose the prizes for Spin &amp; Win and Scratch &amp; Win.</p><p>You can cancel anytime in your PayPal account, under automatic payments.</p>`);
}
const bye = b => shell('Your subscription was cancelled', `<p>Hi${b.person ? ' ' + esc(b.person.split(' ')[0]) : ''},</p><p>Your Dalme Vision subscription was cancelled and you will not be charged again.</p>
<p>${b.until > Date.now() ? `Your QR codes keep working until <b>${new Date(b.until - DAY).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' })}</b>, the end of the period you paid for.` : 'Your QR codes are no longer active.'}</p>
<p>If something did not work for you, reply and tell us. We would like to fix it.</p>`);

async function once(env, b, what, fn) {   // sends each email once; if it fails PayPal repeats the notice and we try again
  if (b.mail?.[what]) return;
  await fn(); b.mail = { ...b.mail, [what]: Date.now() }; await putBar(env, b);
}
async function hook(env, req) {
  const raw = await req.text(); let ev; try { ev = JSON.parse(raw); } catch { return json({ error: 'bad json' }, 400); }
  if (!(await genuine(env, req, raw))) return json({ error: 'not from PayPal' }, 400);
  const t = ev.event_type || '', r = ev.resource || {}, subId = t.startsWith('BILLING.SUBSCRIPTION') ? r.id : r.billing_agreement_id;
  if (t === 'PAYMENT.SALE.REFUNDED' || t === 'PAYMENT.SALE.REVERSED') {
    await owner(env, 'Dalme Vision: pagamento devolvido', ['O PayPal registrou uma devolução ou contestação.', 'Venda: ' + esc(r.sale_id || r.id), 'Se for o caso, desligue o acesso no painel.'], 'refund-' + ev.id); return json({ ok: true });
  }
  if (!subId) return json({ ok: true, ignored: t });
  const { sub, p, b, unknown } = await sync(env, subId);
  if (unknown) return json({ ok: true, ignored: 'other plan ' + sub.plan_id });
  if (!b) return json({ ok: true, waiting: sub.status });
  if (sub.status === 'ACTIVE' && b.email) {
    await once(env, b, 'welcome', () => send(env, b.email, 'Welcome to Dalme Vision: your access is ready', welcome(b), 'welcome-' + b.sub));
    await once(env, b, 'owner', () => owner(env, `Nova assinatura: ${p.label} (${p.price})`, [`Cliente: ${esc(b.person)} (${esc(b.email)})`, `Recebido até agora: ${b.paid ? esc(b.paid.value + ' ' + b.paid.currency_code) : 'ainda não confirmado'}`,
      ...(b.kit ? ['<b>Este pedido tem a máquina.</b> Confira o pagamento no PayPal antes de enviar.', 'Endereço: ' + (esc(b.address) || 'o PayPal não informou, o e-mail pediu ao cliente')] : []), 'O acesso já foi enviado ao cliente.', `Área de membros: <a href="${esc(linkOf(b))}">abrir</a>`], 'owner-' + b.sub));
  }
  if (sub.status === 'CANCELLED' && b.email) {
    await once(env, b, 'bye', () => send(env, b.email, 'Your Dalme Vision subscription was cancelled', bye(b), 'bye-' + b.sub));
    await once(env, b, 'ownerBye', () => owner(env, 'Assinatura cancelada', [`${esc(b.person)} (${esc(b.email)}), ${esc(b.label)}.`, 'O acesso desliga sozinho no fim do período pago.'], 'ownerbye-' + b.sub));
  }
  if (t === 'BILLING.SUBSCRIPTION.PAYMENT.FAILED') await owner(env, 'Pagamento falhou', [`${esc(b.person)} (${esc(b.email)}). O PayPal tenta cobrar de novo.`], 'fail-' + ev.id);
  return json({ ok: true });
}

// ---------- the venue, as the experience and the members area read it
async function venue(env, url, id, full) {
  let b = await getBar(env, id); if (!b) return null;
  if (!isOn(b) && !b.off && b.sub && b.status === 'ACTIVE' && Date.now() - (b.checked || 0) > 6 * 36e5) {   // a lost notice must not switch off someone who paid
    try { b = (await sync(env, b.sub)).b || b; } catch { return { ...(await shape(env, url, b)), active: true }; }
  }
  return { ...(await shape(env, url, b)), ...(full ? { until: b.manual ? null : b.until, status: b.off ? 'OFF' : b.status, setup: true } : {}) };
}
async function shape(env, url, b) {
  const c = await env.DB.get('cfg:' + b.id, 'json') || {}, name = c.name || 'Dalme Vision';
  return { name, code: (name.replace(/[^a-z]/gi, '') || 'DV').slice(0, 2).toUpperCase(), active: isOn(b), plan: b.plan, cooldownHours: 12, prizes: c.prizes || PRIZES, ...(c.logo ? { logo: `${url.origin}/logo/${b.id}.png?v=${c.logo}` } : {}) };
}
async function save(env, req, id) {
  const b = await getBar(env, id); if (!b || !(await same(req.headers.get('x-key'), b.key))) return json({ error: 'This link is not valid.' }, 403, CORS);
  const raw = await req.text(); if (raw.length > 700000) return json({ error: 'The file is too large.' }, 413, CORS);
  let d; try { d = JSON.parse(raw); } catch { return json({ error: 'Something went wrong. Please try again.' }, 400, CORS); }
  const c = await env.DB.get('cfg:' + id, 'json') || {};
  if ('name' in d) { const n = clean(d.name, 28); if (!n) return json({ error: 'Please type the name of your venue.' }, 400, CORS); c.name = n; }
  if ('prizes' in d) {
    const p = (Array.isArray(d.prizes) ? d.prizes : []).slice(0, 10).map(x => ({ en: clean(x.en, 16).toUpperCase(), pt: clean(x.pt || x.en, 18).toUpperCase(), icon: clean(x.icon, 8) || '⭐', weight: Math.min(100, Math.max(0, Number(x.weight) || 0)), win: !!x.win })).filter(x => x.en);
    if (p.length < 4 || p.length % 2 || !p.some(x => x.weight > 0)) return json({ error: 'Use 4, 6, 8 or 10 prizes, and give at least one of them a chance.' }, 400, CORS);
    c.prizes = p;
  }
  if ('logo' in d) {
    if (!b.plan.includes('brand')) return json({ error: 'The logo is part of the US$33 plan.' }, 403, CORS);
    const m = /^data:image\/png;base64,([A-Za-z0-9+/=]+)$/.exec(d.logo || ''); let bin; try { bin = m && Uint8Array.from(atob(m[1]), x => x.charCodeAt(0)); } catch {}
    if (!bin || bin[0] !== 137 || bin[1] !== 80 || bin.length > 500000) return json({ error: 'Please choose an image file.' }, 400, CORS);
    await env.DB.put('logo:' + id, bin); c.logo = Date.now();
    await owner(env, 'Novo logo: ' + (c.name || b.email || id), [`O restaurante enviou o logo e ele já está ativo.`, `<a href="${esc(new URL(req.url).origin)}/logo/${id}.png?v=${c.logo}">Ver o logo</a>`]).catch(() => {});
  }
  await env.DB.put('cfg:' + id, JSON.stringify(c));
  return json({ ok: true, ...(await shape(env, new URL(req.url), b)) }, 200, CORS);
}

// ---------- owner panel (in Portuguese)
async function all(env) { const o = []; let cursor; do { const l = await env.DB.list({ prefix: 'bar:', cursor }); o.push(...await Promise.all(l.keys.map(k => env.DB.get(k.name, 'json')))); cursor = l.list_complete ? null : l.cursor; } while (cursor); return o.filter(Boolean).sort((a, b) => b.created - a.created); }
async function admin(env, req, url) {
  const pw = (() => { try { return atob((req.headers.get('authorization') || '').replace(/^Basic /, '')).split(':').slice(1).join(':'); } catch { return ''; } })();
  if (!env.ADMIN_PASSWORD || !(await same(pw, unescape(encodeURIComponent(env.ADMIN_PASSWORD.trim()))))) return new Response('Senha necessária', { status: 401, headers: { 'www-authenticate': 'Basic realm="Dalme Vision", charset="UTF-8"' } });
  if (req.method === 'POST') {
    if (req.headers.get('x-admin') !== '1') return json({ error: 'pedido inválido' }, 403);
    const d = await req.json();
    try {
      if (d.do === 'connect') {
        const hookUrl = url.origin + '/paypal', list = await pp(env, '/v1/notifications/webhooks'); let w = (list.webhooks || []).find(x => x.url === hookUrl);
        if (!w) w = await pp(env, '/v1/notifications/webhooks', { method: 'POST', body: JSON.stringify({ url: hookUrl, event_types: EVENTS.map(name => ({ name })) }) });
        await env.DB.put('sys:webhook', w.id); await secret(env); return json({ msg: 'PayPal conectado. Os avisos de assinatura já chegam aqui.' });
      }
      if (d.do === 'testmail') { await owner(env, 'Teste do Dalme Vision', ['Se você está lendo isto, o envio de e-mails funciona.']); return json({ msg: 'E-mail de teste enviado para ' + (env.OWNER_EMAIL || CFG.owner) }); }
      if (d.do === 'create') {
        if (!/^\S+@\S+\.\S+$/.test(d.email || '')) return json({ error: 'Confira o e-mail.' }, 400);
        const { id, key } = await ids(env, 'manual:' + crypto.randomUUID()), brand = d.plan === 'brand', b = { id, key, created: Date.now(), manual: true, status: 'MANUAL', plan: brand ? 'brand-games' : 'themes-games', label: brand ? 'Experiences + Your Logo' : 'Experiences', email: d.email.trim(), person: '', mail: {} };
        await putBar(env, b); if (clean(d.name, 28)) await env.DB.put('cfg:' + id, JSON.stringify({ name: clean(d.name, 28) }));
        await send(env, b.email, 'Welcome to Dalme Vision: your access is ready', welcome(b)); return json({ msg: 'Acesso criado e enviado para ' + b.email });
      }
      const b = await getBar(env, String(d.id || '')); if (!b) return json({ error: 'cliente não encontrado' }, 404);
      if (d.do === 'toggle') { b.off = !b.off; await putBar(env, b); return json({ msg: b.off ? 'Acesso desligado.' : 'Acesso ligado.' }); }
      if (d.do === 'resend') { await send(env, b.email, 'Your Dalme Vision members area', welcome(b)); return json({ msg: 'E-mail reenviado para ' + b.email }); }
      return json({ error: 'ação desconhecida' }, 400);
    } catch (e) { return json({ error: String(e.message || e) }, 500); }
  }
  const bars = await all(env), ok = { pp: !!(await env.DB.get('sys:webhook')), sec: !!env.PAYPAL_SECRET, mail: !!env.RESEND_KEY }, names = await Promise.all(bars.map(async b => (await env.DB.get('cfg:' + b.id, 'json'))?.name || ''));
  const row = (b, i) => `<tr><td><b>${esc(names[i] || b.person || 'Sem nome')}</b><br>${esc(b.email)}</td><td>${esc(b.label)}${b.kit ? '<br><b>com máquina</b>' : ''}</td><td class="${isOn(b) ? 'on' : 'off'}">${isOn(b) ? 'Ligado' : 'Desligado'}<br><small>${b.manual ? 'criado à mão' : esc(b.status) + ', até ' + new Date(b.until).toLocaleDateString('pt-BR', { timeZone: 'America/Sao_Paulo' })}</small></td><td><a href="${esc(linkOf(b))}" target="_blank">Área de membros</a><br><button data-do="resend" data-id="${b.id}">Reenviar e-mail</button> <button data-do="toggle" data-id="${b.id}">${b.off ? 'Ligar' : 'Desligar'}</button></td></tr>`;
  return new Response(`<!doctype html><html lang="pt-BR"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><meta name="robots" content="noindex"><title>Painel Dalme Vision</title><style>body{margin:0;background:#fff4e4;color:#2a0912;font:16px/1.5 system-ui,sans-serif}main{max-width:1000px;margin:auto;padding:24px 16px}h1{margin:0 0 16px}section{background:#fff;border-radius:12px;padding:20px;margin-bottom:16px;overflow-x:auto}table{border-collapse:collapse;width:100%}td,th{text-align:left;padding:10px 8px;border-bottom:1px solid #eadfcd;vertical-align:top}button{background:#c3132f;color:#fff;border:0;border-radius:6px;padding:10px 14px;font:600 14px system-ui;cursor:pointer;margin:4px 0}input,select{padding:10px;border:1px solid #cbb;border-radius:6px;font:16px system-ui;margin:4px 4px 4px 0}.on{color:#0a7a33}.off{color:#b00020}#m{position:sticky;top:0;background:#24060f;color:#ffd25a;padding:12px 16px;display:none}</style><div id="m" role="status"></div><main><h1>Painel Dalme Vision</h1>
<section><h2>Ligação</h2><p>Chave do PayPal: <b class="${ok.sec ? 'on">ok' : 'off">falta PAYPAL_SECRET'}</b>. Avisos do PayPal: <b class="${ok.pp ? 'on">conectados' : 'off">não conectados'}</b>. Chave do e-mail: <b class="${ok.mail ? 'on">ok' : 'off">falta RESEND_KEY'}</b>. Plano da máquina: <b class="${env.PLAN_KIT ? 'on">ok' : 'off">falta PLAN_KIT'}</b></p><button data-do="connect">Conectar ao PayPal</button> <button data-do="testmail">Enviar e-mail de teste</button></section>
<section><h2>Criar acesso à mão</h2><input id="n" placeholder="Nome do restaurante"><input id="e" type="email" placeholder="E-mail"><select id="p"><option value="themes">US$23</option><option value="brand">US$33 com logo</option></select><button data-do="create">Criar e enviar</button></section>
<section><h2>Clientes (${bars.length})</h2><table><tr><th>Restaurante</th><th>Plano</th><th>Acesso</th><th></th></tr>${bars.map(row).join('') || '<tr><td colspan="4">Nenhum cliente ainda.</td></tr>'}</table></section></main>
<script>const m=document.getElementById('m'),v=i=>document.getElementById(i).value;document.onclick=async e=>{const b=e.target.closest('[data-do]');if(!b)return;b.disabled=true;let r;try{r=await(await fetch('/admin',{method:'POST',headers:{'content-type':'application/json','x-admin':'1'},body:JSON.stringify({do:b.dataset.do,id:b.dataset.id,name:v('n'),email:v('e'),plan:v('p')})})).json()}catch(x){r={error:'Sem conexão. Tente de novo.'}}m.style.display='block';m.textContent=r.msg||('Erro: '+r.error);b.disabled=false;if(r.msg&&b.dataset.do!=='testmail')setTimeout(()=>location.reload(),1800)}</script></html>`, { headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store', 'x-frame-options': 'DENY' } });
}

export default {
  async fetch(req, env) {
    const url = new URL(req.url), p = url.pathname;
    try {
      if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: CORS });
      if (p === '/paypal' && req.method === 'POST') return await hook(env, req);
      if (p === '/admin') return await admin(env, req, url);
      let m = /^\/bar\/(v[0-9a-f]{10})$/.exec(p);
      if (m && req.method === 'GET') { const v = await venue(env, url, m[1]); return v ? json(v, 200, CORS) : json({ error: 'unknown venue' }, 404, CORS); }
      m = /^\/member\/(v[0-9a-f]{10})$/.exec(p);
      if (m && req.method === 'POST') return await save(env, req, m[1]);
      if (m) { const b = await getBar(env, m[1]); return b && await same(req.headers.get('x-key'), b.key) ? json(await venue(env, url, m[1], true), 200, CORS) : json({ error: 'This link is not valid.' }, 403, CORS); }
      m = /^\/logo\/(v[0-9a-f]{10})\.png$/.exec(p);
      if (m) { const l = await env.DB.get('logo:' + m[1], 'arrayBuffer'); return l ? new Response(l, { headers: { ...CORS, 'content-type': 'image/png', 'cache-control': 'public, max-age=86400', 'x-content-type-options': 'nosniff' } }) : new Response('', { status: 404, headers: CORS }); }
      return new Response(p === '/' ? 'Dalme Vision server is running.' : 'Not found', { status: p === '/' ? 200 : 404 });
    } catch (e) { console.error(e); return json({ error: 'server error' }, 500, CORS); }   // PayPal repeats any notice that gets a 500
  }
};
