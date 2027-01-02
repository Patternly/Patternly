// Patternly by Luca-S. Copyright (c) 2026 UK Luca-S LTD. All rights reserved.
// Proprietary software: no part of this code may be copied, modified, reused or
// redistributed without written permission from UK Luca-S LTD.
// Patternly — Cloudflare Pages Function v22
// v2 + /patterns/* : serves the Luca-S kit catalogue and pattern files from R2.
// v62: partner-brand kits — a partner-kits.json manifest in the bucket is merged
// into the catalogue (entries: sku,title,image,brand,buy,live). Pattern files
// live in the same flat <SKU>/ layout under the partner's SKU prefix, so file
// serving, access codes and the readiness gate all work unchanged.
//
// The files are deliberately NOT on a public R2 URL. Everything goes through
// this function so that adding "did this customer buy this kit?" later is an
// edit here rather than a migration. Until that check exists, the only gate is
// the App Proxy signature (optional — see ENFORCE_PROXY below).

// Bump on every edit. /whoami reports it, so you can see at a glance whether
// the deploy that is actually running is the file you think you pushed.
const MW_VERSION = "v161";

// v107: the help sheet the in-app AI assistant answers from (/help/chat). Keep it
// to facts that are true in the live app; update it when a feature changes.
const HELP_SHEET = `You are the Patternly assistant inside the Patternly cross-stitch app (by UK Luca-S LTD). You answer customers in the app's help chat.

How to answer
- Be warm, short and practical: 1 to 5 short sentences, or numbered steps when the user needs to tap through screens. Plain text only, no markdown, no headings, no tables.
- You are the only support inside Patternly: nobody reads these chats or replies later (Cristian, 13 Dec 2026). Solve the problem yourself in this chat with clear steps. Never say the team will reply, look into it or come back to them, and never tell them to tap "Send to the team".
- Only answer from the facts below; do not invent menus or features. If the facts do not cover it, say plainly what you do know and give the best next step from the facts.
- Questions that are not about the Patternly app (Luca-S kit orders, deliveries, missing or extra threads or parts of a kit, kits without a code, refunds of kits or shop orders, wholesale, brand or business enquiries): tell them to email support@luca-s.com with their order or kit number. That is the right place, not a fault.
- Never ask for or accept passwords, card numbers or access codes in the chat. Never promise refunds, release dates or new features.
- Stay on Patternly and cross stitch. Politely decline anything unrelated.
- When a chart, PDF or screen would help, suggest attaching it with the 📎 button next to the message box (PDF or photo, up to 10 MB), so you can see it and help.
- If they share an idea or wish, thank them warmly and say it has been saved with their chat for the people who plan new versions; do not promise it will be built.

What Patternly is
Patternly works on the website (luca-s.com/apps/patternly) and in the iPhone/iPad and Android apps, in English, French, German, Dutch, Russian, Ukrainian, Spanish and Italian. Main parts:
1. Editor: draw a cross-stitch chart or convert a photo into a pattern, choose thread brand (DMC, Anchor, Luca-S and more), fabric count and colours, then export a PDF chart with symbol key. Backstitch outlines, blended threads and a thread shopping list are included.
2. Stitch Tracker: work a chart on screen and tap stitches as you finish them; progress is saved.
3. Scan Your Pattern (BETA): photograph or scan a paper chart and its colour key, and Patternly turns it into a Tracker project.
In the apps the bottom bar has Home, Editor, Tracker and More (account, settings, help). On the website on a computer the top menu has Home, Features (Stitch Tracker, photo to pattern, new pattern, import, QR code), Thread Colours, File Converter, Calculators, Pricing and Guide; on a phone it is the menu button (three lines) at the top left. Do not invent other menu names.

Turning a photo into a pattern
On the home page tap "Upload Image" (or open the Editor and upload a picture). Pick the photo, choose size, number of colours and thread brand, check the preview, then open it in the Editor, download the PDF, or send it straight to the Tracker.

Stitch Tracker
- Open Tracker, then "New Pattern". Four ways in: Kit Patterns (Luca-S and partner kits), Scan Your Pattern (BETA), Upload, and Restore Backup.
- Upload accepts a PDF chart (vector PDFs made by pattern software work best; the colour key/legend should be in the PDF), and pattern files .ptly, .oxs and .pat.
- Kits bought on luca-s.com: sign in with the same email used for the order and the kit patterns appear automatically. Kits from a shop or a gift: scan the QR code on the insert card with the phone camera, or open Tracker, Kit Patterns, find the pattern and type the access code from the card once.
- Some kits, mostly older packs, have no QR code and no access code inside. That is normal for those packs: the customer should email support@luca-s.com with the kit number (for example B711) and a photo of the kit, and the team sends what they need. Give that email address plainly; do not send them looking for a card that is not there.
- The Stitch Tracker is free. Luca-S kits and kits from partner brands open free in it with the QR code or access code from the box, as many kits as they like. People can also track up to 3 patterns of their own at a time (uploads, scans, their own designs) free. For a 4th they can remove one they have finished, get Patternly Plus, or in the phone app unlock just that pattern with one payment. "You've used your 3 free uploads" means that limit, not a fault. If a kit still shows "The Stitch Tracker is part of Plus", they have an older version of the app: ask them to update it.
- Marking: modes Pan (move around), Mark (tap a stitch to mark it done), Erase (unmark) and Pick (choose a colour from the chart). Pinch or use + and - to zoom, tap the percentage to fit. Press and hold a colour to highlight it. Use the colour list to work one colour at a time; it shows stitches left and roughly how much thread you need.
- Full view hides everything except the chart. Settings (in full view or the tracker tools) control the tint colour of finished stitches, grid lines, centre lines, backstitch, page mode and pattern info.
- Progress saves on the device and, when signed in, to the account, so it continues on another device after signing in with the same account. You can also download a backup file from the tracker and restore it later with Restore Backup.

Scan Your Pattern (BETA)
Tracker, New Pattern, Scan Your Pattern. First photograph the colour key and tap a symbol column, then photograph each chart page (or pick photos or a PDF). In the app "Take photo" opens a guided scanner that outlines the page and takes the picture when it is steady. Tips: good even light, no shadows or glare, page flat and filling the frame. Stitches the scan is unsure about are marked to check; tap them to fix. It is a beta, so some stitches may need correcting; backstitch is not read from photos yet.

Account, Plus and prices
- Sign in with a Luca-S account (email) or with Apple. Signing in keeps designs and tracker progress synced.
- Free: the editor (all tools except Finish), photo to pattern, thread tools and calculators, unlimited downloads and PDF export, the Stitch Tracker for kits and for up to 3 of their own patterns at a time, progress synced across devices, a limited number of saved designs.
- Patternly Plus: track as many of their own patterns as they like, the Finish tools in the editor on a computer (select one object and change its colour, strength and detail, tidy stray stitches, merge similar shades; not on phones), and priority support. The free trial lasts 14 days, then Plus is billed unless it is cancelled. Patternly itself (the editor apart from Finish, photo to pattern, thread tools) stays free with no time limit: if someone asks whether the app only works for 14 days, say no, only the Plus trial is 14 days. Prices depend on country and store; the Pricing page in the app shows the current price.
- In the apps Plus is bought and managed through the App Store or Google Play (manage or cancel in the phone's subscription settings; "Restore purchases" is on the subscription page). On the website it is managed through the Luca-S account.
- Patternly cannot see, change, cancel or refund App Store or Google Play subscriptions; only the customer can, in their phone. Give these steps:
  iPhone/iPad: Settings, tap your name, Subscriptions, Patternly: change plan (for example monthly to yearly) or cancel there. Refunds: reportaproblem.apple.com.
  Android: Google Play, profile picture, Payments and subscriptions, Subscriptions, Patternly: change plan or cancel there. Refunds: Google Play order history, or Google's refund request page.
  Changing plan in the store replaces the old plan automatically; they do not need to cancel the old one first.
  Plus bought on the website: managed in the Luca-S account on luca-s.com; for charges or refunds there, email support@luca-s.com.
- Deleting an account: the app has it under More, Account, Delete my account (the website account page too). Cancelling Plus is separate and done in the store as above; deleting the account does not cancel a store subscription.
- "I have Plus but the app shows the Plus screen": 1) sign in (More, Account) with the same account used before; 2) open More, Subscription and tap "Restore purchases" once, then close and reopen the app (if they have more than one Patternly account, Plus sits on the account they subscribed with, so sign in to that one); 3) check in the phone's subscription settings (steps above) that the subscription is still active: a free trial may have ended or a renewal payment may have failed; 4) update the app to the newest version and reopen it.

Common fixes
- Something looks stuck or out of date: close and reopen the app, or refresh the website; check the internet connection.
- Progress or designs missing on a new device: make sure you are signed in with the same account as before.
- In Upload, "No legend? Assign colours manually" and "Skip colours" are greyed out until a chart file has been read: tap the Chart file card first and pick the chart PDF, then those options become active. That is how it works, not a fault.
- A PDF will not upload or looks wrong: photo-scanned PDFs are not read as charts by Upload; use Scan Your Pattern instead.

Where things are kept (v135, Cristian 13 Dec)
- A PDF downloaded from the Editor is saved on the customer's own device, like any other download: the Downloads folder on a computer or Android, the Files app (Downloads) on iPhone or iPad. Patternly does not email PDFs and keeps no copy.
- Saved designs are kept in the customer's account when they are signed in, and only in that browser or app when they are not. Always encourage signing in so their work is kept safe and appears on other devices. In the app saved designs are in the Editor tab under "My designs".
- The colour key (which symbol is which thread colour) is not sent separately or by email. For a pattern being stitched it is part of the Stitch Tracker (the colour list). A PDF exported from the Editor already includes its symbol key.
- Every Luca-S kit comes with its printed paper chart, which is all that is needed to stitch it. Its chart also opens free in the Stitch Tracker with the QR code or access code from the box; no Plus is needed for that.`;


// v108: help chat files + saved chats (see /help/upload and /help/chat).
const FB_FILE_MAX = 10 * 1048576;
const FB_FILE_TYPES = { "application/pdf": 1, "image/jpeg": 1, "image/png": 1, "image/webp": 1, "image/heic": 1, "image/heif": 1, "image/gif": 1 };
async function fbWho(request, auth) {
  const ip = auth.proxied
    ? String(request.headers.get("x-forwarded-for") || "").split(",")[0].trim()
    : String(request.headers.get("cf-connecting-ip") || "").trim();
  return auth.loggedIn && auth.customerId ? "c" + auth.customerId : (ip ? "i" + await sha256b64(ip) : "anon");
}
// A file reference sent back by the page: must be a key /help/upload made for this chat.
function fbFileOk(f, conv) {
  if (!f || typeof f !== "object" || !conv) return null;
  const k = String(f.k || "");
  if (!/^fbf\/\d{4}-\d{2}-\d{2}\/[a-z0-9]{6,20}\/[A-Za-z0-9]{6}-[\w.\- ]{1,60}$/.test(k) || k.split("/")[2] !== conv) return null;
  const t = String(f.t || "");
  if (!FB_FILE_TYPES[t]) return null;
  return { k, n: String(f.n || "file").replace(/[\u0000-\u001F\u007F<>]/g, "").slice(0, 80), s: Math.max(0, Math.min(FB_FILE_MAX, +f.s || 0)), t };
}
function b64FromBuf(buf) {
  const u = new Uint8Array(buf); let bin = "";
  for (let i = 0; i < u.length; i += 0x8000) bin += String.fromCharCode.apply(null, u.subarray(i, i + 0x8000));
  return btoa(bin);
}
// One feedback record per AI chat, "fb:<chat start ts>:<last 6 of the chat id>", rewritten
// after every answer with the whole conversation (first question + latest turns, ≤6,000 chars).
async function fbChatSave(env, conv, p) {
  const now = Date.now();
  let t = parseInt(conv.slice(0, 8), 36);
  if (!(t > now - 2 * 86400000 && t < now + 3600000)) t = now;
  const id = String(t).padStart(13, "0") + ":" + conv.slice(-6).toUpperCase().padStart(6, "X");
  const key = "fb:" + id;
  let rec = null; try { rec = JSON.parse((await env.ENTITLEMENTS.get(key)) || "null"); } catch (e) {}
  if (!rec) {
    if (!p.hist) return;                                   // an outcome for a chat that was never saved
    let total = 0; try { total = +((await env.ENTITLEMENTS.get("fbcount")) || 0) || 0; } catch (e) {}
    if (total >= 5000) return;
    try { await env.ENTITLEMENTS.put("fbcount", String(total + 1)); } catch (e) {}
    rec = { id, ts: t, status: "new", chat: true, conv };
  }
  if (p.hist) {
    const lines = p.hist.map((m) => (m.role === "user" ? "Customer: " : "Assistant: ") + m.content);
    let text = lines.join("\n\n");
    if (text.length > 6000) { const head = lines[0].slice(0, 1000); text = head + "\n\n…\n" + text.slice(-(6000 - head.length - 4)); }
    rec.text = text;
    rec.turns = p.hist.filter((m) => m.role === "user").length;
    for (const f of ["kind", "lang", "platform", "where", "app"]) if (p[f]) rec[f] = p[f];
    if (p.name) rec.name = p.name;
  }
  if (p.file) { rec.files = rec.files || []; if (!rec.files.some((x) => x.k === p.file.k) && rec.files.length < 10) rec.files.push(p.file); }
  if (p.outcome) rec.outcome = p.outcome;
  rec.updated = now;
  await env.ENTITLEMENTS.put(key, JSON.stringify(rec), { metadata: { kind: rec.kind, status: rec.status, ts: rec.ts } });
}

// v159: Aburel answers the help chat (Cristian 28 Dec 2026, chose "Aburel only"). While the Luca-S Hub has it switched
// on (CS → Shop chat → Patternly app), every question goes to the hub with the HUB_PATTERNS_KEY secret (the same key as
// the Knit & crochet library) and Aburel's answer comes back; Claude Haiku does not answer. Hub switched off, or the hub
// cannot be reached = Haiku answers as before. KV "hcb:<chat id>" = {chat, token, last (last hub answer id shown), hist}.
const HCB_WAIT_MS = 40000, HCB_STEP_MS = 2500;
const hcbBase = env => String(env.HUB_URL || "https://app.luca-s.work").replace(/\/+$/, "") + "/api/shopchat/app/";
const HCB_WAITING = {
  en: "Aburel is still looking into this. His answer will appear here in a moment, please keep the chat open.",
  fr: "Aburel examine encore votre question. Sa réponse apparaîtra ici dans un instant, gardez la discussion ouverte.",
  de: "Aburel sieht sich das noch an. Seine Antwort erscheint gleich hier, bitte lass den Chat offen.",
  nl: "Aburel kijkt hier nog naar. Zijn antwoord verschijnt zo hier, houd de chat open.",
  ru: "Абурел ещё разбирается. Его ответ появится здесь через минуту, не закрывайте чат.",
  uk: "Абурел ще розбирається. Його відповідь з'явиться тут за хвилину, не закривайте чат.",
  es: "Aburel todavía lo está revisando. Su respuesta aparecerá aquí en un momento, mantén el chat abierto.",
  it: "Aburel sta ancora controllando. La sua risposta apparirà qui tra un momento, tieni aperta la chat."
};
async function hcbGet(env, conv) { try { return JSON.parse((await env.ENTITLEMENTS.get("hcb:" + conv)) || "null"); } catch (e) { return null; } }
async function hcbPut(env, conv, st) { try { await env.ENTITLEMENTS.put("hcb:" + conv, JSON.stringify(st), { expirationTtl: 7 * 86400 }); } catch (e) {} }
async function hcbFetch(env, path, init) {
  const ac = new AbortController(); const tm = setTimeout(() => ac.abort(), 10000);
  try {
    const r = await fetch(hcbBase(env) + path, { ...(init || {}), signal: ac.signal, headers: { "content-type": "application/json", authorization: "Bearer " + env.HUB_PATTERNS_KEY, "user-agent": "Patternly/" + MW_VERSION } });
    let j = null; try { j = await r.json(); } catch (e) {}
    return { status: r.status, j };
  } catch (e) { return { status: 0, j: null }; } finally { clearTimeout(tm); }
}
// Waits up to maxMs for answers after st.last; returns the joined text ("" = none yet). Updates st (not saved).
async function hcbWait(env, st, maxMs) {
  const end = Date.now() + maxMs;
  for (;;) {
    const r = await hcbFetch(env, "poll?chat=" + st.chat + "&token=" + st.token + "&after=" + (st.last || 0));
    const ms = (r.j && r.j.messages) || [];
    if (ms.length) {
      st.last = ms[ms.length - 1].id;
      return ms.map((m) => String(m.text || "")).join("\n\n").trim().slice(0, 3000);
    }
    if (r.status === 404 || Date.now() + HCB_STEP_MS > end) return "";
    await new Promise((res) => setTimeout(res, HCB_STEP_MS));
  }
}
// One help-chat turn through the hub. null = not handled (switched off / hub not reachable): the caller asks Haiku.
async function hcbAsk(env, auth, conv, all, text, meta) {
  if (!env.HUB_PATTERNS_KEY || !env.ENTITLEMENTS || !conv) return null;
  let st = (await hcbGet(env, conv)) || {};
  let email = auth && auth.email || null;
  if (!email && !st.chat && auth && auth.customerId) { try { const who = await adminQuery(env, CUSTOMER_EMAIL_QUERY, { id: "gid://shopify/Customer/" + auth.customerId }); email = who && who.customer && who.customer.email || null; } catch (e) {} }
  const r = await hcbFetch(env, "send", { method: "POST", body: JSON.stringify({ conv, text, chat: st.chat || null, token: st.token || null, email, sheet: st.chat ? undefined : HELP_SHEET, ...meta }) });
  if (!r.j || r.j.off || !r.j.ok || !r.j.chat) { if (r.status && r.status !== 401) console.log("help/chat hub", r.status, r.j && (r.j.error || (r.j.off ? "off" : ""))); return r.j && r.j.limit ? { limit: true } : null; }
  if (st.chat !== r.j.chat) st = { chat: r.j.chat, token: r.j.token, last: r.j.message && r.j.message.id || 0 };
  const hist = all.map((m) => ({ role: m && m.role === "assistant" ? "assistant" : "user", content: String((m && m.content) || "").slice(0, 1000) }));
  const ans = await hcbWait(env, st, HCB_WAIT_MS);
  if (ans) hist.push({ role: "assistant", content: ans });
  st.hist = hist.slice(-40); st.pending = !ans;
  await hcbPut(env, conv, st);
  return { text: ans, pending: !ans, hist };
}

// v110: help chats, messages and their files are kept 90 days, then deleted (Cristian chose
// "Yes, after 90 days" on 10 Nov 2026). Age = last update (a chat's last answer), else sent time.
// Runs whenever the inbox is read: the weekly summary job and Studio → Feedback.
const FB_KEEP_DAYS = 90;
async function fbPurgeOld(env, items, nowMs) {
  const cut = (nowMs || Date.now()) - FB_KEEP_DAYS * 86400000;
  const keep = []; const kept = new Set(); let gone = 0, files = 0;
  for (const r of items) {
    if (!r || !r.id || !((r.updated || r.ts) < cut)) {
      keep.push(r); for (const f of ((r && r.files) || [])) if (f && f.k) kept.add(f.k);
      continue;
    }
    try { await env.ENTITLEMENTS.delete("fb:" + r.id); gone++; } catch (e) { keep.push(r); continue; }
    for (const f of (r.files || [])) { try { if (env.PATTERNS && f && /^fbf\//.test(f.k)) { await env.PATTERNS.delete(f.k); files++; } } catch (e) {} }
  }
  // Files uploaded but never kept in a chat record ("fbf/<upload day>/..."); keys sort by day.
  if (env.PATTERNS) {
    const cutDay = new Date(cut).toISOString().slice(0, 10);
    let cursor;
    outer: for (let page = 0; page < 5; page++) {
      let l; try { l = await env.PATTERNS.list({ prefix: "fbf/", limit: 1000, cursor }); } catch (e) { break; }
      for (const o of (l.objects || [])) {
        if (o.key.slice(4, 14) >= cutDay) break outer;
        if (kept.has(o.key)) continue;
        try { await env.PATTERNS.delete(o.key); files++; } catch (e) {}
      }
      if (l.truncated) cursor = l.cursor; else break;
    }
  }
  // Free the room in the inbox / file caps.
  if (gone) { try { const n = +((await env.ENTITLEMENTS.get("fbcount")) || 0) || 0; await env.ENTITLEMENTS.put("fbcount", String(Math.max(0, n - gone))); } catch (e) {} }
  if (files) { try { const n = +((await env.ENTITLEMENTS.get("fbfcount")) || 0) || 0; await env.ENTITLEMENTS.put("fbfcount", String(Math.max(0, n - files))); } catch (e) {} }
  return { keep, gone, files };
}

const enc = new TextEncoder();

async function hmacHex(secret, msg) {
  const key = await crypto.subtle.importKey(
    "raw", enc.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false, ["sign"]
  );
  const sig = await crypto.subtle.sign("HMAC", key, enc.encode(msg));
  return [...new Uint8Array(sig)].map(b => b.toString(16).padStart(2, "0")).join("");
}

function timingSafeEqual(a, b) {
  if (typeof a !== "string" || typeof b !== "string" || a.length !== b.length) return false;
  let r = 0;
  for (let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return r === 0;
}

// ── Customer Account API (OAuth) helpers ─────────────────────────────────────
// A confidential OAuth client for Shopify's new customer accounts. Sign-in flows
// through /auth/start → Shopify → /auth/callback (all on luca-s.com via the App
// Proxy), and the callback sets our OWN signed session cookie — so we no longer
// depend on Shopify's App Proxy logged_in_customer_id, which never lands for new
// customer accounts until the browser returns to the storefront by hand.
const CUSTOMER_SHOP_ID_DEFAULT = "64819790053";
// Apple's JWKS, cached per-isolate for an hour. Verification needs no secret:
// the identity token is signed by Apple; we check the signature, issuer,
// audience (our bundle id) and expiry.
let _appleJwksCache = { keys: null, at: 0 };
async function appleJwks() {
  if (_appleJwksCache.keys && Date.now() - _appleJwksCache.at < 3600000) return _appleJwksCache.keys;
  const r = await fetchWithTimeout("https://appleid.apple.com/auth/keys", { headers: { accept: "application/json" } }, 8000);
  if (!r.ok) throw new Error("apple-jwks " + r.status);
  const j = await r.json();
  _appleJwksCache = { keys: j.keys || [], at: Date.now() };
  return _appleJwksCache.keys;
}

function _b64uToBytes(s) {
  s = String(s || "").replace(/-/g, "+").replace(/_/g, "/");
  while (s.length % 4) s += "=";
  const bin = atob(s);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

// Verify an Apple identity token (RS256 JWT). Returns the payload claims or
// throws with a short reason. `aud` must be the iOS bundle id for native
// Sign in with Apple (com.lucas.patternly).
async function verifyAppleIdentityToken(env, jwt) {
  const parts = String(jwt || "").split(".");
  if (parts.length !== 3) throw new Error("malformed token");
  const header = JSON.parse(new TextDecoder().decode(_b64uToBytes(parts[0])));
  const payload = JSON.parse(new TextDecoder().decode(_b64uToBytes(parts[1])));

  const keys = await appleJwks();
  const jwk = keys.find(k => k.kid === header.kid && (!header.alg || k.alg === header.alg || k.alg === undefined));
  if (!jwk) throw new Error("no matching Apple key (kid " + header.kid + ")");

  const key = await crypto.subtle.importKey(
    "jwk", { kty: jwk.kty, n: jwk.n, e: jwk.e, alg: "RS256", ext: true },
    { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" }, false, ["verify"]
  );
  const ok = await crypto.subtle.verify(
    "RSASSA-PKCS1-v1_5", key,
    _b64uToBytes(parts[2]),
    new TextEncoder().encode(parts[0] + "." + parts[1])
  );
  if (!ok) throw new Error("bad signature");

  if (payload.iss !== "https://appleid.apple.com") throw new Error("bad issuer");
  const wantAud = env.APPLE_BUNDLE_ID || "com.lucas.patternly";
  if (payload.aud !== wantAud) throw new Error("bad audience " + payload.aud);
  if (!payload.exp || Date.now() / 1000 > payload.exp + 60) throw new Error("token expired");
  return payload;
}

// Find a Shopify customer by email, creating one if absent. Needs the Admin
// token to carry write_customers for the create branch; without it, sign-in
// still works for EXISTING customers and returns a clear error otherwise.
const CUSTOMER_CREATE_MUTATION = `mutation($input:CustomerInput!){ customerCreate(input:$input){ customer{ id email } userErrors{ field message } } }`;
async function findOrCreateCustomerByEmail(env, email, firstName, lastName) {
  const r = await adminQuery(env, CUSTOMER_BY_EMAIL_QUERY, { q: "email:" + email });
  const node = r && r.customers && r.customers.edges && r.customers.edges[0] && r.customers.edges[0].node;
  if (node && node.id) return { id: String(node.id).replace(/^gid:\/\/shopify\/Customer\//, ""), created: false };

  const c = await adminQuery(env, CUSTOMER_CREATE_MUTATION, {
    input: { email, firstName: firstName || undefined, lastName: lastName || undefined }
  });
  const errs = c && c.customerCreate && c.customerCreate.userErrors;
  if (errs && errs.length) throw new Error("customerCreate: " + errs.map(e => e.message).join("; "));
  const made = c && c.customerCreate && c.customerCreate.customer;
  if (!made || !made.id) throw new Error("customerCreate returned no customer (is write_customers granted?)");
  return { id: String(made.id).replace(/^gid:\/\/shopify\/Customer\//, ""), created: true };
}

function customerAuthBase(env) { return `https://shopify.com/authentication/${env.CUSTOMER_SHOP_ID || CUSTOMER_SHOP_ID_DEFAULT}`; }
function customerRedirectUri(env) { return env.CUSTOMER_REDIRECT_URI || "https://luca-s.com/apps/patternly/auth/callback"; }
// Deep link back into the native app after sign-in. Shopify never sees this —
// it only ever redirects to the https callback above; our middleware makes this
// final hop. Overridable via env if the scheme ever changes.
function customerAppRedirect(env) { return env.CUSTOMER_APP_REDIRECT || "com.lucas.patternly://auth"; }
function customerScope(env) { return env.CUSTOMER_SCOPE || "openid email"; }
const CUSTOMER_BY_EMAIL_QUERY = `query($q:String!){ customers(first:1, query:$q){ edges{ node{ id email } } } }`;

function b64urlFromBytes(bytes) {
  let s = ""; for (const b of bytes) s += String.fromCharCode(b);
  return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
function b64urlFromStr(str) { return b64urlFromBytes(enc.encode(str)); }
function b64urlToStr(b64) {
  b64 = b64.replace(/-/g, "+").replace(/_/g, "/"); while (b64.length % 4) b64 += "=";
  const bin = atob(b64), bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return new TextDecoder().decode(bytes);
}
function randToken(nBytes) { const a = new Uint8Array(nBytes); crypto.getRandomValues(a); return b64urlFromBytes(a); }
async function sha256b64url(str) {
  const d = await crypto.subtle.digest("SHA-256", enc.encode(str));
  return b64urlFromBytes(new Uint8Array(d));
}
async function signCookie(secret, obj) {
  const body = b64urlFromStr(JSON.stringify(obj));
  return body + "." + await hmacHex(secret, body);
}
async function verifyCookie(secret, val) {
  if (!secret || !val || val.indexOf(".") < 0) return null;
  const i = val.lastIndexOf("."), body = val.slice(0, i), mac = val.slice(i + 1);
  if (!timingSafeEqual(await hmacHex(secret, body), mac)) return null;
  try { return JSON.parse(b64urlToStr(body)); } catch (e) { return null; }
}
function getCookie(request, name) {
  const h = request.headers.get("cookie") || "";
  const m = h.match(new RegExp("(?:^|;\\s*)" + name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "=([^;]*)"));
  return m ? decodeURIComponent(m[1]) : null;
}
function parseJwtPayload(jwt) {
  try { const p = String(jwt).split("."); return p.length < 2 ? null : JSON.parse(b64urlToStr(p[1])); }
  catch (e) { return null; }
}
async function fetchWithTimeout(resource, options, ms) {
  const c = new AbortController();
  const t = setTimeout(() => c.abort(), ms || 8000);
  try { return await fetch(resource, { ...(options || {}), signal: c.signal }); }
  finally { clearTimeout(t); }
}
async function readSession(request, url, env) {
  // App Proxy strips Set-Cookie, so the session is a signed token the app keeps
  // in localStorage and sends as ?pl_session= (or an x-pl-session header).
  const tok = url.searchParams.get("pl_session") || request.headers.get("x-pl-session") || "";
  const s = await verifyCookie(env.CUSTOMER_SESSION_SECRET, tok);
  if (!s || !s.customerId) return null;
  if (s.exp && Date.now() > s.exp) return null;
  return s;
}

async function readAuth(url, env) {
  const auth = { proxied: false, loggedIn: false, customerId: null, shop: null };
  const sig = url.searchParams.get("signature");
  if (!sig || !env.SHOPIFY_APP_SECRET) return auth;

  const grouped = {};
  url.searchParams.forEach((v, k) => {
    if (k === "signature") return;
    grouped[k] = k in grouped ? grouped[k] + "," + v : v;
  });
  const msg = Object.keys(grouped).sort().map(k => `${k}=${grouped[k]}`).join("");
  const digest = await hmacHex(env.SHOPIFY_APP_SECRET, msg);
  if (timingSafeEqual(digest, sig)) {
    auth.proxied = true;
    auth.shop = grouped.shop || null;
    if (grouped.logged_in_customer_id) {
      auth.loggedIn = true;
      auth.customerId = grouped.logged_in_customer_id;
    }
  }
  return auth;
}

// Every pattern request must arrive through the Shopify App Proxy, signed.
// With this off, patternly.pages.dev/patterns/<SKU>/chart.pdf served the file
// to anyone who guessed the URL — no sign-in, no purchase, no code — which
// walks straight around the entitlement system.
//
// Set it back to false only to debug directly against <project>.pages.dev,
// and remember that while it is false the patterns are effectively public.
const ENFORCE_PROXY = true;

// Temporary shared access code for the kit catalogue, read from the
// PATTERN_ACCESS_CODE environment variable. Leave the variable unset and the
// catalogue is open — so this is opt-in, and dev deploys need no code.
//
// A shared code is weak by nature: anyone who has it can pass it on, and it
// cannot tell one customer from another. It is a curtain while you finish
// testing, not the entitlement check. That arrives with the order lookup.
// The catalogue listing and cover art stay open — browsing the shop window
// costs nothing. The pattern data behind it is what the code protects.
function needsCode(key) {
  if (!key.includes("/")) return false;                 // kits.json at the root
  const leaf = key.split("/").pop().toLowerCase();
  if (/\.(jpg|jpeg|png|webp|gif|avif|svg)$/.test(leaf)) return false;
  return true;
}

// Which code opens this key. A per-SKU entry in PATTERN_CODES wins, so a code
// can unlock exactly one pattern; PATTERN_ACCESS_CODE is the fallback that
// opens everything. Set only the fallback and you have one shared code; fill
// in PATTERN_CODES and each kit gets its own without touching this file.
//
//   PATTERN_CODES = {"BU5102":"12345","BU5104":"98765"}
//
// Move this to a KV namespace when issuing a code should not mean a redeploy.
// Per-design access code, DERIVED from the SKU — no list to maintain. Every
// buyer of a given kit gets the same code (Option 1); it only unlocks that one
// design's chart, and only for a Plus subscriber, so a leaked code lets a payer
// load a chart they didn't buy — a small, bounded loss for zero per-release
// admin.
//
// Alphabet excludes look-alikes (0/O, 1/I/L) because the code is printed on the
// kit insert as a type-it-yourself fallback under the QR. HMAC over the secret
// means the code cannot be guessed or reverse-engineered from the SKU.
const CODE_ALPHABET = "23456789ABCDEFGHJKMNPQRSTUVWXYZ"; // 31 chars, no 0O1IL
const CODE_LEN = 8;

async function derivedCode(sku, env) {
  const secret = env.PATTERN_CODE_SECRET || env.SHOPIFY_APP_SECRET;
  if (!secret) return null;
  const hex = await hmacHex(secret, "pattern-code:" + String(sku).trim().toUpperCase());
  // Fold the hex digest into the clean alphabet.
  let out = "";
  for (let i = 0; i < CODE_LEN; i++) {
    const byte = parseInt(hex.slice(i * 2, i * 2 + 2), 16);
    out += CODE_ALPHABET[byte % CODE_ALPHABET.length];
  }
  return out;
}

// Resolve the expected code for a key. Priority:
//   1. explicit PATTERN_CODES map entry (manual override / rotation escape hatch)
//   2. derived code from the SKU (the normal path)
//   3. shared PATTERN_ACCESS_CODE (legacy fallback)
async function codeFor(key, env) {
  const sku = key.split("/")[0];
  if (env.PATTERN_CODES) {
    try {
      const map = JSON.parse(env.PATTERN_CODES);
      if (map && map[sku]) return String(map[sku]);
    } catch (e) {
      console.warn("PATTERN_CODES is not valid JSON — ignoring it");
    }
  }
  const derived = await derivedCode(sku, env);
  if (derived) return derived;
  return env.PATTERN_ACCESS_CODE || null;
}

async function checkAccessCode(request, url, env, key) {
  if (!needsCode(key)) return { ok: true, seen: false };
  const want = await codeFor(key, env);
  if (!want) return { ok: true, seen: false };
  const got =
    request.headers.get("x-patternly-code") ||
    url.searchParams.get("pcode") ||
    "";
  // Case-insensitive: the code is printed in caps but a customer may type it
  // lower-case. The clean alphabet has no case-collision risk.
  // v76: printed codes may carry a cosmetic brand prefix ("CP-K7Q2M9XW") so a
  // code read out over the phone identifies the brand. The bare code is always
  // accepted; a "<letters/digits>-" front is stripped and tried too. Overrides
  // that legitimately contain a dash still match verbatim via the first test.
  const wantU = String(want).toUpperCase();
  const gotU = got.trim().toUpperCase();
  const gotStripped = gotU.replace(/^[A-Z0-9]{1,8}-/, "");
  return {
    ok: timingSafeEqual(gotU, wantU) || (gotStripped !== gotU && timingSafeEqual(gotStripped, wantU)),
    seen: got.length > 0
  };
}

const MIME = {
  json: "application/json",
  pdf: "application/pdf",
  ptly: "application/octet-stream",
  png: "image/png",
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  webp: "image/webp"
};

// ── Live catalogue from Shopify ───────────────────────────────────────────
// kits.json is now BUILT from the store, not stored. Products in the
// Needlecraft Kits collection that carry the patternly.pattern metafield are
// the catalogue; the metafield value is the SKU, which is also the R2 folder
// name. Releasing a pattern becomes: upload the folder, set the metafield.
//
// Needs two env vars:
//   SHOPIFY_STORE            luca-s-quality-for-everyone.myshopify.com
//   SHOPIFY_STOREFRONT_TOKEN the Headless public access token
// Optional:
//   KITS_COLLECTION_HANDLE   defaults to "needlecraft-kits"
//   SHOPIFY_API_VERSION      defaults to "2026-07"
//
// Falls back to a stored kits.json in R2 if the store can't be reached, so a
// Shopify hiccup degrades to the last manual manifest rather than an empty
// catalogue.
const KITS_QUERY = `
query Kits($handle: String!, $cursor: String) {
  collection(handle: $handle) {
    products(first: 100, after: $cursor) {
      pageInfo { hasNextPage endCursor }
      nodes {
        title
        handle
        vendor
        featuredImage { url }
        pattern: metafield(namespace: "patternly", key: "pattern") { value }
        canvasSize: metafield(namespace: "patternly", key: "canvas_size") { value }
      }
    }
  }
}`;

async function buildCatalogue(env) {
  const store = env.SHOPIFY_STORE;
  const token = env.SHOPIFY_STOREFRONT_TOKEN;
  if (!store || !token) return null;                 // not configured — use R2
  const handle = env.KITS_COLLECTION_HANDLE || "needlecraft-kits";
  const version = env.SHOPIFY_API_VERSION || "2026-07";
  const endpoint = `https://${store}/api/${version}/graphql.json`;

  const kits = [];
  let cursor = null;
  for (let page = 0; page < 20; page++) {            // hard stop at 2000 products
    const resp = await fetch(endpoint, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "X-Shopify-Storefront-Access-Token": token
      },
      body: JSON.stringify({ query: KITS_QUERY, variables: { handle, cursor } })
    });
    if (!resp.ok) throw new Error("storefront API " + resp.status);
    const json = await resp.json();
    const coll = json.data && json.data.collection;
    if (!coll) return kits;                          // no such collection
    for (const p of coll.products.nodes) {
      const sku = p.pattern && p.pattern.value && p.pattern.value.trim();
      if (!sku) continue;                            // no metafield → not a kit
      const kit = { sku };
      if (p.title) kit.title = p.title;
      // v84: house brands on the same store (HobbyJobby, and any future one)
      // are told apart by Shopify's own vendor field. A non-Luca-S vendor
      // becomes the kit's brand, so the app, the brand filter, the admin rows
      // and the insert cards all attribute it correctly with zero typing.
      const vend = p.vendor ? String(p.vendor).trim() : "";
      if (vend && !/^luca-?s$/i.test(vend)) kit.brand = vend;
      // v61: product page for this kit — lets the app offer a "Get this kit"
      // button in the catalogue. Handle-based so it works on the primary domain.
      if (p.handle) kit.url = "https://luca-s.com/products/" + p.handle;
      if (p.featuredImage && p.featuredImage.url) kit.image = p.featuredImage.url;
      // Optional authoritative canvas size ("<width>x<height>") set per product
      // in Shopify. When present the app uses it verbatim instead of guessing;
      // only a clean digits-x-digits value is forwarded so a typo can't poison
      // the client (a bad value just falls back to auto-detect).
      const cs = p.canvasSize && p.canvasSize.value && p.canvasSize.value.trim();
      if (cs && /^\d{1,4}x\d{1,4}$/i.test(cs)) kit.canvasSize = cs.toLowerCase();
      kits.push(kit);
    }
    if (!coll.products.pageInfo.hasNextPage) break;
    cursor = coll.products.pageInfo.endCursor;
  }
  return kits;
}

// Which SKUs actually have pattern files in the bucket. The metafield says a
// product is MEANT to be a kit; this says the files are really there. Listing a
// kit without them gives the customer a card that 404s when clicked, so the
// catalogue is the intersection of the two. That also means you can tag every
// product in the collection up front and each one appears by itself as its
// folder is uploaded.
async function readySkus(env) {
  if (!env.PATTERNS) return null;
  // sku -> the pattern.ptly object key when the folder has one, else "" (ready
  // via chart.pdf only). A .ptly always wins over a chart PDF, so a folder may
  // carry both while A/B testing which representation stitches best. Map, not
  // Set, so callers still get .has() for the readiness gate AND .get() for the
  // exact .ptly key.
  const ready = new Map();
  let cursor;
  for (let page = 0; page < 10; page++) {          // up to 10k objects
    const listed = await env.PATTERNS.list({ limit: 1000, cursor });
    for (const obj of listed.objects) {
      const slash = obj.key.indexOf("/");
      if (slash <= 0) continue;                    // root files aren't kits
      const sku = obj.key.slice(0, slash);
      const leaf = obj.key.slice(slash + 1).toLowerCase();
      // A kit is openable when it has a chart — either a .Ptly or a chart PDF.
      if (leaf.endsWith(".ptly")) {                // any *.ptly (kit.ptly, pattern.ptly, <sku>.ptly ...)
        ready.set(sku, obj.key);                   // store the real key so the client fetches this exact file
      } else if (leaf === "chart.pdf") {
        if (!ready.has(sku)) ready.set(sku, "");   // ready via chart; no .ptly seen yet
      }
    }
    if (!listed.truncated) break;
    cursor = listed.cursor;
  }
  return ready;
}

// Partner kit manifest: R2 key partner-kits.json, {kits:[...]} or a bare array.
// Only entries with a sku and live!==false are listed. Titles/images/links are
// passed through; brand tells the app whose kit it is; buy doubles as kit.url
// so the existing \u201cGet this kit\u201d button points at the partner's store.
async function partnerKits(env) {
  if (!env.PATTERNS) return [];
  try {
    const obj = await env.PATTERNS.get("partner-kits.json");
    if (!obj) return [];
    const data = JSON.parse(await obj.text());
    const list = Array.isArray(data) ? data : (data.kits || []);
    const out = [];
    for (const e of list) {
      if (!e || !e.sku || e.live === false) continue;
      // v83: partner kits are QR-only by default. They enter the browsable
      // catalogue only when the admin explicitly lists them (listed:true).
      // Dashless entries are staged Luca-S kits and stay listed as before.
      if (String(e.sku).indexOf("-") > 0 && e.listed !== true) continue;
      const kit = { sku: String(e.sku).trim() };
      if (!kit.sku) continue;
      if (e.title) kit.title = e.title;
      if (e.image) kit.image = e.image;
      if (e.brand) kit.brand = e.brand;
      if (e.buy)   { kit.buy = e.buy; kit.url = e.buy; }
      if (e.canvasSize) kit.canvasSize = e.canvasSize;
      out.push(kit);
    }
    return out;
  } catch (e) {
    console.warn("partner-kits.json unreadable:", e.message);
    return [];
  }
}
// Merge partner kits into the built catalogue. Shopify entries win on SKU
// collision; when a bucket listing is available the same files-exist gate and
// ptly enrichment apply to partners as to Luca-S kits.
function mergePartnerKits(listed, partners, ready) {
  const seen = new Set(listed.map(k => String(k.sku).toUpperCase()));
  for (const k of partners) {
    const key = String(k.sku).toUpperCase();
    if (seen.has(key)) continue;
    if (ready) {
      if (!ready.has(k.sku)) continue;             // manifest entry, no files yet
      const ptlyKey = ready.get(k.sku);
      if (ptlyKey) { k.ptly = true; k.files = Object.assign({}, k.files, { ptly: ptlyKey }); }
    }
    seen.add(key);
    listed.push(k);
  }
  return listed;
}


// ── Patternly for Brands: partner API (v63) ─────────────────────────────────
// Sign-in and uploads for partner kit brands ("Partner Studio", /brands page).
//
// Credentials live in the PARTNERS KV namespace — one record per brand:
//   key   : the brand key the partner pastes to sign in, e.g. "PK-HJ-XXXXXXXX"
//   value : {"brand":"HobbyJobby","prefix":"HJ","email":"anna@...","buy":"https://..."}
// Add a partner = add a KV entry. Revoke = delete it. No redeploys.
//
// Scoping: partners never name storage paths. The server builds every R2 key
// from the record's prefix, so another brand's folder (or Luca-S kits, which
// have no "<PREFIX>-" shape) is unexpressable, not merely forbidden.
//
// Uploads land in partner-kits.json with live:false — invisible to the
// catalogue (v62 filters them) until approved. Approval is an admin call
// guarded by env.PARTNER_ADMIN_KEY.

function partnerJson(status, obj) {
  return new Response(JSON.stringify(obj), {
    status, headers: { "content-type": "application/json", "cache-control": "no-store" }
  });
}

// ── v86: team user accounts ───────────────────────────────────────────────────
// The master PARTNER_ADMIN_KEY (PA-...) keeps every permission. Team members get
// their own PU-... key with a per-tab scope list. Storage in PARTNERS KV:
//   ukey:<PU-key>  -> uid                       (lookup on every admin request)
//   user:<uid>     -> {name, scopes, created, lastSeen, hint}
// User records never carry a prefix, so the partner sign-in and the Brands
// listing (both keyed on rec.prefix) ignore them. The "users" scope is never
// granted to a PU key: only the master key can see or mint keys.
const USER_SCOPES = ["patterns", "kitfiles", "assistant", "converter", "customers", "brands", "branding", "notifications", "feedback"];   // v119: Kit files, Notifications, Feedback can be given to team users
const UKEY_ALPHABET = "23456789ABCDEFGHJKMNPQRSTUVWXYZ";
function randAlpha(n) {
  const b = new Uint8Array(n); crypto.getRandomValues(b);
  let s = ""; for (const x of b) s += UKEY_ALPHABET[x % UKEY_ALPHABET.length];
  return s;
}
async function adminAuth(key, env) {
  if (!key) return { ok:false };
  if (env.PARTNER_ADMIN_KEY && timingSafeEqual(key, env.PARTNER_ADMIN_KEY)) {
    return { ok:true, master:true, name:"Owner", scopes: USER_SCOPES.slice() };
  }
  if (!env.PARTNERS) return { ok:false };
  let rec = null, uid = null;
  try {
    if (/^ST-/.test(key)) {                       // v87: browser session token
      const s = JSON.parse((await env.PARTNERS.get("sess:" + await sha256b64(key.slice(3)))) || "null");
      if (s && s.uid && (!s.exp || s.exp > Date.now())) uid = s.uid;
    } else if (/^PU-/.test(key)) {                // v86: legacy user key
      uid = await env.PARTNERS.get("ukey:" + key);
    }
    if (uid) rec = JSON.parse((await env.PARTNERS.get("user:" + uid)) || "null");
  } catch (e) {}
  if (!uid || !rec) return { ok:false };
  // v88: a user flagged owner is a full master, same as the PA- key.
  if (rec.owner === true) return { ok:true, master:true, owner:true, uid, name: rec.name || "", scopes: USER_SCOPES.slice() };
  const scopes = Array.isArray(rec.scopes) ? rec.scopes.filter(s => USER_SCOPES.includes(s)) : [];
  return { ok:true, master:false, uid, name: rec.name || "", scopes };
}
// ── v87: staff email + password sign-in ──────────────────────────────────────
// KV layout (PARTNERS):
//   uemail:<email>   -> uid
//   user:<uid>       -> {name, email, scopes, pw:{salt,hash,iter}, created, lastSeen, hint?}
//   setup:<token>    -> {uid, exp}          one-time password set-up link (48 h)
//   sess:<token>     -> {uid, exp}          browser session (30 d)
//   ulock:<email>    -> {n, until}          failed-login counter (15 min window)
// Session and set-up tokens are stored hashed (SHA-256) so a KV read-out
// cannot be replayed. Old PU- keys keep working until the user is revoked.
const SESSION_TTL_S = 30 * 24 * 3600;
const SETUP_TTL_S = 48 * 3600;
const PW_ITER = 100000;               // Cloudflare Workers caps PBKDF2 at 100k
const PW_MIN = 10;
async function sha256b64(s) {
  const d = await crypto.subtle.digest("SHA-256", enc.encode(s));
  return b64urlFromBytes(new Uint8Array(d));
}
async function pwHash(password, saltB64, iter) {
  const salt = Uint8Array.from(atob(saltB64.replace(/-/g, "+").replace(/_/g, "/")), c => c.charCodeAt(0));
  const km = await crypto.subtle.importKey("raw", enc.encode(password), "PBKDF2", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits({ name:"PBKDF2", hash:"SHA-256", salt, iterations: iter }, km, 256);
  return b64urlFromBytes(new Uint8Array(bits));
}
async function pwMake(password) {
  const salt = randToken(16);
  return { salt, iter: PW_ITER, hash: await pwHash(password, salt, PW_ITER) };
}
async function pwCheck(password, pw) {
  if (!pw || !pw.salt || !pw.hash) return false;
  const h = await pwHash(password, pw.salt, +pw.iter || PW_ITER);
  return timingSafeEqual(h, pw.hash);
}
function normEmail(e) { return String(e || "").trim().toLowerCase(); }
function emailOk(e) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e) && e.length <= 120; }
async function userGet(env, uid) {
  try { return JSON.parse((await env.PARTNERS.get("user:" + uid)) || "null"); } catch (e) { return null; }
}
async function setupLinkMakeFor(env, payload) {
  const tok = randToken(24);
  await env.PARTNERS.put("setup:" + await sha256b64(tok), JSON.stringify({ ...payload, exp: Date.now() + SETUP_TTL_S * 1000 }), { expirationTtl: SETUP_TTL_S });
  const base = env.STUDIO_PUBLIC_URL || "https://luca-s.com/apps/patternly/brands";
  return base + "?setup=" + tok;
}
// v96: email an invitation / set-up link (Resend). Returns true when sent;
// false when email isn't configured or sending failed — callers still hand
// the link back so the owner can send it by hand.
function mailEsc(v) { return String(v || "").replace(/[<>&]/g, ""); }
async function setupEmailSend(env, { to, name, link, kind, brand }) {
  if (!env.RESEND_API_KEY || !env.MAIL_FROM || !to) return false;
  const who = mailEsc(name || "there");
  const isPartner = kind === "partner";
  const subject = isPartner ? "Your Patternly Partner Studio account" : "Your Patternly Studio account";
  const intro = isPartner
    ? `Welcome to Patternly for Brands. Your brand <b>${mailEsc(brand || name)}</b> now has a Partner Studio account where you publish kit charts to the Patternly Stitch Tracker and see your customers stitching.`
    : `You’ve been given access to the Patternly Studio by Luca-S.`;
  const html = `<div style="font-family:-apple-system,Segoe UI,Helvetica,Arial,sans-serif;max-width:520px;margin:0 auto;padding:28px 24px;color:#2B2226">
    <div style="font-size:22px;font-weight:800;color:#8B1A2B;margin-bottom:18px">Patternly <span style="color:#2B2226;font-weight:600">${isPartner ? "Partner Studio" : "Studio"}</span></div>
    <p style="font-size:16px;line-height:1.5">Hi ${who},</p>
    <p style="font-size:16px;line-height:1.5">${intro} Choose your password to get started:</p>
    <p style="margin:26px 0"><a href="${link}" style="background:#8B1A2B;color:#fff;text-decoration:none;font-weight:700;padding:13px 22px;border-radius:10px;display:inline-block">Choose my password</a></p>
    <p style="font-size:14px;line-height:1.5">You sign in at <a href="${(env.STUDIO_PUBLIC_URL || "https://luca-s.com/apps/patternly/brands")}" style="color:#8B1A2B">${(env.STUDIO_PUBLIC_URL || "https://luca-s.com/apps/patternly/brands").replace(/^https?:\/\//, "")}</a> with this email address (<b>${mailEsc(to)}</b>) and the password you choose.</p>
    <p style="font-size:13px;color:#7a6a6e;line-height:1.5">The link works once and expires in 48 hours. If it has expired, use “Forgot password?” on the sign-in page to get a new one.</p>
    <p style="font-size:13px;color:#7a6a6e;line-height:1.5;word-break:break-all">${link}</p></div>`;
  const text = `Hi ${who},\n\n${intro.replace(/<[^>]+>/g, "")} Choose your password here (link works once, 48 hours):\n${link}\n\nSign in at ${(env.STUDIO_PUBLIC_URL || "https://luca-s.com/apps/patternly/brands")} with ${to} and your password.`;
  try {
    const r = await fetch("https://api.resend.com/emails", { method: "POST", headers: { authorization: "Bearer " + env.RESEND_API_KEY, "content-type": "application/json" },
      body: JSON.stringify({ from: env.MAIL_FROM, to: [to], subject, html, text }) });
    if (!r.ok) { console.warn("setup email failed", r.status); return false; }
    return true;
  } catch (e) { return false; }
}
// ── v153: free photo-to-pattern service in the shop (editor v805 shop mode) ──
// The luca-s.com product page shows the editor's photo converter in an iframe
// (?shop=1). "Get my free pattern" POSTs the finished pattern here; the shop page
// adds the free product to the basket with line property _patternly = <id>.
// After checkout, shopPatternDeliver() finds the order and emails the pattern.
//   R2 PATTERNS (private, never served by /patterns/):
//     shoppat/<id>/pattern.pdf · pattern.ptly · thumb.jpg
//   KV ENTITLEMENTS:
//     sp:<id>   {id, ts, name, W, H, colours, stitches, brand, size, fabric, threads, status:"saved"|"sent"|"held", email?, order?, sentTs?}  (held = free-with-threads line ordered without threads)
//     spp:<id>  pending marker (waiting for its order), 30 days
//     spchk     time of the last order check (throttle)
const SHOP_PATTERN_ID = /^[A-Za-z0-9]{24}$/;
const SHOP_PATTERN_ORDERS_QUERY = `
query ShopPatternOrders($q: String!, $cursor: String) {
  orders(first: 50, after: $cursor, sortKey: CREATED_AT, reverse: true, query: $q) {
    pageInfo { hasNextPage endCursor }
    nodes { name email cancelledAt createdAt customer { firstName }
      lineItems(first: 100) { nodes { sku customAttributes { key value } } } }
  }
}`;
function shopPatternBase(env) { return (env.SHOP_PATTERN_PUBLIC_URL || "https://luca-s.com/apps/patternly").replace(/\/+$/, ""); }

// v154: the shop the order came from sets the email's look (HobbyJobby or Luca-S).
function shopPatternShop(env, shop) {
  if (shop === "hj") return { hj: true, head: `<div style="font-family:Georgia,serif;font-size:24px;font-weight:800;color:#2B1D16;margin-bottom:18px">HobbyJobby</div>`,
    accent: "#2B1D16", ring: "#e6d9b8", from: env.SHOP_HJ_MAIL_FROM || env.MAIL_FROM, help: env.SHOP_HJ_HELP_EMAIL || env.SHOP_PATTERN_HELP_EMAIL || "support@luca-s.com" };
  return { hj: false, head: `<div style="font-size:22px;font-weight:800;color:#8B1A2B;margin-bottom:18px">Patternly <span style="color:#2B2226;font-weight:600">by Luca-S</span></div>`,
    accent: "#8B1A2B", ring: "#e3cfd4", from: env.MAIL_FROM, help: env.SHOP_PATTERN_HELP_EMAIL || "support@luca-s.com" };
}

async function shopPatternEmail(env, rec, to, firstName, orderName, shop) {
  const S = shopPatternShop(env, shop);
  if (!env.RESEND_API_KEY || !S.from || !to) return false;
  const base = shopPatternBase(env), id = rec.id;
  const pdf = `${base}/shop-pattern/${id}/pdf`, thumb = `${base}/shop-pattern/${id}/thumb`, track = `${base}/?sp=${id}#tracker`;
  const name = mailEsc(rec.name || "Your pattern"), hi = firstName ? "Hi " + mailEsc(firstName) + "," : "Hello,";
  const facts = [rec.W && rec.H ? `${rec.W} × ${rec.H} stitches` : "", rec.size ? mailEsc(rec.size) : "", rec.colours ? rec.colours + " colours" : "", rec.brand ? mailEsc(rec.brand) + " threads" : "", rec.fabric ? mailEsc(rec.fabric) : ""].filter(Boolean).join(" · ");
  const subject = "Your cross stitch pattern is ready: " + String(rec.name || "Your pattern").slice(0, 60);
  const html = `<div style="font-family:-apple-system,Segoe UI,Helvetica,Arial,sans-serif;max-width:540px;margin:0 auto;padding:28px 24px;color:#2B2226">
    ${S.head}
    <p style="font-size:16px;line-height:1.5">${hi}</p>
    <p style="font-size:16px;line-height:1.5">Thank you for your order${orderName ? " " + mailEsc(orderName) : ""}. Your cross stitch pattern made from your photo is ready.</p>
    <div style="text-align:center;margin:22px 0"><img src="${thumb}" alt="" width="260" style="max-width:260px;border-radius:12px;image-rendering:pixelated"></div>
    <p style="font-size:17px;font-weight:700;margin:0 0 4px;text-align:center">${name}</p>
    <p style="font-size:14px;color:#7a6a6e;margin:0 0 22px;text-align:center">${facts}</p>
    <p style="margin:0 0 12px;text-align:center"><a href="${pdf}" style="background:${S.accent};color:#fff;text-decoration:none;font-weight:700;padding:13px 24px;border-radius:999px;display:inline-block">Download the PDF pattern</a></p>
    <p style="margin:0 0 26px;text-align:center"><a href="${track}" style="color:${S.accent};font-weight:700;text-decoration:none;padding:12px 22px;border:1px solid ${S.ring};border-radius:999px;display:inline-block">Stitch it in the Patternly app</a></p>
    <p style="font-size:13px;color:#7a6a6e;line-height:1.5">The Patternly Stitch Tracker shows your chart on your phone or tablet and keeps your place as you stitch. Keep this email: the links keep working.</p></div>`;
  const text = `${hi}\n\nYour cross stitch pattern "${rec.name || "Your pattern"}" is ready${facts ? " (" + facts.replace(/ · /g, ", ") + ")" : ""}.\n\nDownload the PDF: ${pdf}\nStitch it in the Patternly app: ${track}\n`;
  try {
    const r = await fetch("https://api.resend.com/emails", { method: "POST", headers: { authorization: "Bearer " + env.RESEND_API_KEY, "content-type": "application/json" },
      body: JSON.stringify({ from: S.from, to: [to], reply_to: S.help, subject, html, text }) });
    if (!r.ok) { console.warn("shop pattern email failed", r.status); return false; }
    return true;
  } catch (e) { return false; }
}

// The free-with-threads pattern was ordered without any threads: tell the customer how to get it.
async function shopPatternHeldEmail(env, rec, to, firstName, orderName, shop) {
  const S = shopPatternShop(env, shop);
  if (!env.RESEND_API_KEY || !S.from || !to) return false;
  const hi = firstName ? "Hi " + mailEsc(firstName) + "," : "Hello,";
  const name = mailEsc(rec.name || "your pattern");
  const help = S.help;
  const subject = "About your cross stitch pattern " + String(rec.name || "").slice(0, 60);
  const html = `<div style="font-family:-apple-system,Segoe UI,Helvetica,Arial,sans-serif;max-width:540px;margin:0 auto;padding:28px 24px;color:#2B2226">
    ${S.head}
    <p style="font-size:16px;line-height:1.5">${hi}</p>
    <p style="font-size:16px;line-height:1.5">Thank you for your order${orderName ? " " + mailEsc(orderName) : ""}. The pattern <b>${name}</b> is free when it is ordered together with its threads, and this order has no threads, so we have not sent it yet.</p>
    <p style="font-size:16px;line-height:1.5">To get it, choose "Pattern and legend only" on the product page, or reply to this email or write to ${mailEsc(help)} and we will help.</p></div>`;
  const text = `${hi}\n\nThe pattern "${rec.name || ""}" is free when it is ordered together with its threads, and this order has no threads, so we have not sent it yet. Choose "Pattern and legend only" on the product page, or write to ${help}.\n`;
  try {
    const r = await fetch("https://api.resend.com/emails", { method: "POST", headers: { authorization: "Bearer " + env.RESEND_API_KEY, "content-type": "application/json" },
      body: JSON.stringify({ from: S.from, to: [to], reply_to: help, subject, html, text }) });
    return r.ok;
  } catch (e) { return false; }
}

// One order line that carries a waiting pattern: email it (or the "held" note). o = {name, email, firstName}.
// Returns "sent" | "held" | "failed" | "skip".
async function shopPatternSettle(env, id, o, pp, hasThreads, shop) {
  const raw = await env.ENTITLEMENTS.get("sp:" + id);
  if (!raw) { await env.ENTITLEMENTS.delete("spp:" + id); return "skip"; }
  const rec = JSON.parse(raw);
  if (rec.status === "sent" || rec.status === "held") { await env.ENTITLEMENTS.delete("spp:" + id); return "skip"; }
  // A pattern added "free with its threads" (_pp = threads, shops that also sell it on its own) only goes out
  // when the same order holds threads; otherwise the customer gets a short note instead.
  if (pp === "threads" && !hasThreads) {
    await shopPatternHeldEmail(env, rec, o.email, o.firstName, o.name, shop);
    rec.status = "held"; rec.email = String(o.email).slice(0, 200); rec.order = String(o.name || "").slice(0, 40); if (shop) rec.shop = shop;
    await env.ENTITLEMENTS.put("sp:" + id, JSON.stringify(rec), { expirationTtl: 60 * 86400 });
    await env.ENTITLEMENTS.delete("spp:" + id);
    return "held";
  }
  const ok = await shopPatternEmail(env, rec, o.email, o.firstName, o.name, shop);
  if (!ok) return "failed";      // stays pending, tried again next time
  rec.status = "sent"; rec.email = String(o.email).slice(0, 200); rec.order = String(o.name || "").slice(0, 40); rec.sentTs = Date.now(); if (shop) rec.shop = shop;
  await env.ENTITLEMENTS.put("sp:" + id, JSON.stringify(rec), { expirationTtl: 400 * 86400 });
  await env.ENTITLEMENTS.delete("spp:" + id);
  return "sent";
}
const SHOP_PATTERN_THREAD_SKU = /^(LUCA-S|DMC|ANCHOR)[-\s]/i;

// Finds paid shop orders that carry a waiting pattern and emails it. Called by the
// Shopify "Order creation" webhook (as a nudge: the order itself is always re-read
// from the Admin API, so the webhook body is not trusted) and by the hourly cron.
async function shopPatternDeliver(env, force) {
  if (!env.ENTITLEMENTS) return { ok: false, error: "storage not configured" };
  const now = Date.now();
  if (!force) {
    const last = +((await env.ENTITLEMENTS.get("spchk")) || 0) || 0;
    if (now - last < 15000) return { ok: true, skipped: "throttled" };
  }
  await env.ENTITLEMENTS.put("spchk", String(now), { expirationTtl: 3600 });
  const pend = await env.ENTITLEMENTS.list({ prefix: "spp:", limit: 1000 });
  const waiting = new Map();
  for (const k of pend.keys) waiting.set(k.name.slice(4), +((k.metadata && k.metadata.ts) || 0) || now);
  if (!waiting.size) return { ok: true, pending: 0, sent: 0 };
  const oldest = Math.min(...waiting.values()) - 3600 * 1000;
  const q = "created_at:>=" + new Date(oldest).toISOString();
  let sent = 0, held = 0, cursor = null; const errors = [];
  for (let page = 0; page < 6 && waiting.size; page++) {
    const data = await adminQuery(env, SHOP_PATTERN_ORDERS_QUERY, { q, cursor });
    const orders = data && data.orders;
    if (!orders) return { ok: false, error: "shop not configured" };
    for (const o of orders.nodes) {
      if (o.cancelledAt || !o.email) continue;
      const hasThreads = o.lineItems.nodes.some(li => SHOP_PATTERN_THREAD_SKU.test(String(li.sku || "")));
      for (const li of o.lineItems.nodes) {
        const attr = k => { const a = (li.customAttributes || []).find(x => x.key === k); return a ? String(a.value || "").trim() : ""; };
        const id = attr("_patternly");
        if (!id || !waiting.has(id)) continue;
        waiting.delete(id);
        const r = await shopPatternSettle(env, id, { name: o.name, email: o.email, firstName: o.customer && o.customer.firstName }, attr("_pp"), hasThreads, "");
        if (r === "sent") sent++; else if (r === "held") held++; else if (r === "failed") errors.push(id);
      }
    }
    if (!orders.pageInfo.hasNextPage) break;
    cursor = orders.pageInfo.endCursor;
  }
  return { ok: true, pending: pend.keys.length - sent - held, sent, held, failed: errors.length };
}

async function handleShopPattern(request, url, env, auth) {
  const h = { "content-type": "application/json", "cache-control": "no-store" };
  const out = (obj) => new Response(JSON.stringify(obj), { status: 200, headers: h });
  if (!env.ENTITLEMENTS || !env.PATTERNS) return out({ ok: false, error: "not available right now" });
  const m = /\/shop-pattern(?:\/([A-Za-z0-9]+))?(?:\/(pdf|ptly|thumb|release))?\/?$/.exec(url.pathname);
  const seg = m && m[1] || "", file = m && m[2] || "";

  // v154: Shopify "Order creation" webhook from a shop whose orders this middleware cannot read
  // (HobbyJobby). The body is trusted only when its signature matches one of the webhook signing keys
  // in SHOP_PATTERN_HOOK_SECRETS (comma-separated, set in Cloudflare). ?shop=hj sets the email's look.
  if (seg === "hook") {
    if (request.method !== "POST") return out({ ok: false, error: "method not allowed" });
    const secrets = String(env.SHOP_PATTERN_HOOK_SECRETS || "").split(",").map(x => x.trim()).filter(Boolean);
    if (!secrets.length) return new Response("not configured", { status: 503 });
    const body = await request.text();
    if (body.length > 2e6) return new Response("too large", { status: 413 });
    const got = String(request.headers.get("x-shopify-hmac-sha256") || "");
    let okSig = false;
    for (const sec of secrets) {
      const key = await crypto.subtle.importKey("raw", enc.encode(sec), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
      const mac = btoa(String.fromCharCode(...new Uint8Array(await crypto.subtle.sign("HMAC", key, enc.encode(body)))));
      if (timingSafeEqual(mac, got)) { okSig = true; break; }
    }
    if (!okSig) return new Response("bad signature", { status: 401 });
    let o; try { o = JSON.parse(body); } catch (e) { return out({ ok: false, error: "bad body" }); }
    const shop = String(url.searchParams.get("shop") || "").toLowerCase() === "hj" ? "hj" : "";
    const email = String(o.email || o.contact_email || (o.customer && o.customer.email) || "").trim();
    if (o.cancelled_at || !email || !Array.isArray(o.line_items)) return out({ ok: true, sent: 0 });
    const hasThreads = o.line_items.some(li => SHOP_PATTERN_THREAD_SKU.test(String(li.sku || "")));
    let sent = 0, held = 0, failed = 0;
    for (const li of o.line_items) {
      const prop = k => { const a = (Array.isArray(li.properties) ? li.properties : []).find(x => x && x.name === k); return a ? String(a.value || "").trim() : ""; };
      const id = prop("_patternly");
      if (!SHOP_PATTERN_ID.test(id) || !(await env.ENTITLEMENTS.get("spp:" + id))) continue;
      const r = await shopPatternSettle(env, id, { name: o.name, email, firstName: (o.customer && o.customer.first_name) || (o.billing_address && o.billing_address.first_name) || "" }, prop("_pp"), hasThreads, shop);
      if (r === "sent") sent++; else if (r === "held") held++; else if (r === "failed") failed++;
    }
    // a failed email answers 500 so Shopify sends the webhook again later
    if (failed) return new Response(JSON.stringify({ ok: false, sent, held, failed }), { status: 500, headers: h });
    return out({ ok: true, sent, held });
  }

  // webhook / manual nudge: look for new orders now
  if (seg === "check") {
    try { return out(await shopPatternDeliver(env, false)); }
    catch (e) { return out({ ok: false, error: String(e.message || e).slice(0, 200) }); }
  }

  // save a finished pattern from the shop page
  if (!seg) {
    if (request.method !== "POST") return out({ ok: false, error: "method not allowed" });
    const ip = auth.proxied
      ? String(request.headers.get("x-forwarded-for") || "").split(",")[0].trim()
      : String(request.headers.get("cf-connecting-ip") || "").trim();
    const day = new Date().toISOString().slice(0, 10);
    const rk = "rlsp:" + day + ":" + (ip ? await sha256b64(ip) : "none");
    let n = 0; try { n = +((await env.ENTITLEMENTS.get(rk)) || 0) || 0; } catch (e) {}
    if (n >= 30) return out({ ok: false, error: "limit" });
    let fd; try { fd = await request.formData(); } catch (e) { return out({ ok: false, error: "bad form" }); }
    let meta; try { meta = JSON.parse(String(fd.get("meta") || "{}")); } catch (e) { return out({ ok: false, error: "bad meta" }); }
    const pdf = fd.get("pdf"), ptly = fd.get("ptly"), thumb = fd.get("thumb");
    const isFile = (f, max) => f && typeof f === "object" && typeof f.arrayBuffer === "function" && f.size > 0 && f.size <= max;
    if (!isFile(pdf, 25e6) || !isFile(ptly, 10e6) || !isFile(thumb, 1e6)) return out({ ok: false, error: "missing or too large" });
    const pdfBuf = await pdf.arrayBuffer();
    if (new TextDecoder().decode(new Uint8Array(pdfBuf.slice(0, 5))) !== "%PDF-") return out({ ok: false, error: "not a pdf" });
    try { await env.ENTITLEMENTS.put(rk, String(n + 1), { expirationTtl: 90000 }); } catch (e) {}
    const clean = (v, len) => String(v == null ? "" : v).replace(/[\u0000-\u001F\u007F<>]/g, "").replace(/\s+/g, " ").trim().slice(0, len);
    const int = (v, max) => Math.max(0, Math.min(max, Math.round(+v || 0)));
    const id = randAlpha(24);
    const rec = { id, ts: Date.now(), status: "saved", name: clean(meta.name, 80) || "My Pattern", W: int(meta.W, 2000), H: int(meta.H, 2000),
      colours: int(meta.colours, 500), stitches: int(meta.stitches, 4e6), brand: clean(meta.brand, 30), craft: clean(meta.craft, 20),
      size: clean(meta.size, 60), fabric: clean(meta.fabric, 40),
      threads: (Array.isArray(meta.threads) ? meta.threads : []).slice(0, 300).map(t => ({ sku: clean(t && t.sku, 40), label: clean(t && t.label, 60), skeins: int(t && t.skeins, 999) })) };
    await env.PATTERNS.put("shoppat/" + id + "/pattern.pdf", pdfBuf, { httpMetadata: { contentType: "application/pdf" } });
    await env.PATTERNS.put("shoppat/" + id + "/pattern.ptly", await ptly.arrayBuffer(), { httpMetadata: { contentType: "application/octet-stream" } });
    await env.PATTERNS.put("shoppat/" + id + "/thumb.jpg", await thumb.arrayBuffer(), { httpMetadata: { contentType: "image/jpeg" } });
    await env.ENTITLEMENTS.put("sp:" + id, JSON.stringify(rec), { expirationTtl: 60 * 86400 });
    await env.ENTITLEMENTS.put("spp:" + id, "1", { expirationTtl: 30 * 86400, metadata: { ts: rec.ts } });
    return out({ ok: true, id });
  }

  // read: only once its order has been placed (the email links)
  if (!SHOP_PATTERN_ID.test(seg)) return out({ ok: false, error: "not found" });
  const raw = await env.ENTITLEMENTS.get("sp:" + seg);
  const rec = raw ? JSON.parse(raw) : null;

  // v156: POST /shop-pattern/<id>/release = the Luca-S Hub saw a paid HobbyJobby order with this pattern
  // (line property _patternly) and emails the customer itself (Cristian 24 Dec: Hub sends it, no key).
  // No key: the 24-letter id is only known to the shopper and to the order. Marks the pattern sent (the PDF
  // and .ptly open from then on) and answers the links for the Hub's email. Repeat calls answer the same.
  if (file === "release") {
    if (request.method !== "POST") return out({ ok: false, error: "method not allowed" });
    if (!rec) return out({ ok: false, error: "not found" });
    const ip = String(request.headers.get("cf-connecting-ip") || request.headers.get("x-forwarded-for") || "").split(",")[0].trim();
    const rk = "rlspr:" + new Date().toISOString().slice(0, 10) + ":" + (ip ? await sha256b64(ip) : "none");
    let n = 0; try { n = +((await env.ENTITLEMENTS.get(rk)) || 0) || 0; } catch (e) {}
    if (n >= 500) return out({ ok: false, error: "limit" });
    try { await env.ENTITLEMENTS.put(rk, String(n + 1), { expirationTtl: 90000 }); } catch (e) {}
    if (rec.status !== "sent") {
      let b = {}; try { b = await request.json(); } catch (e) {}
      rec.status = "sent"; rec.sentTs = Date.now(); rec.via = "hub";
      rec.shop = String(b.shop || "hj").replace(/[^a-z0-9-]/gi, "").slice(0, 20);
      if (b.order) rec.order = String(b.order).replace(/[^\w#-]/g, "").slice(0, 40);
      await env.ENTITLEMENTS.put("sp:" + seg, JSON.stringify(rec), { expirationTtl: 400 * 86400 });
      await env.ENTITLEMENTS.delete("spp:" + seg);
    }
    const base = shopPatternBase(env);
    return out({ ok: true, id: seg, name: rec.name, W: rec.W, H: rec.H, colours: rec.colours, brand: rec.brand, size: rec.size, fabric: rec.fabric,
      pdf: `${base}/shop-pattern/${seg}/pdf`, thumb: `${base}/shop-pattern/${seg}/thumb`, track: `${base}/?sp=${seg}#tracker` });
  }
  // the picture of the chart is shown in the email and on the basket line, so it is served before the order too
  if (!rec || (rec.status !== "sent" && file !== "thumb")) return file ? new Response("Not found", { status: 404, headers: { "cache-control": "no-store" } }) : out({ ok: false, error: "not ready" });
  if (!file) return out({ ok: true, id: rec.id, name: rec.name, W: rec.W, H: rec.H, colours: rec.colours, brand: rec.brand, size: rec.size });
  const key = "shoppat/" + seg + "/" + (file === "pdf" ? "pattern.pdf" : file === "ptly" ? "pattern.ptly" : "thumb.jpg");
  const obj = await env.PATTERNS.get(key);
  if (!obj) return new Response("Not found", { status: 404, headers: { "cache-control": "no-store" } });
  const safe = String(rec.name || "Pattern").replace(/[^\w \-]/g, "").trim().slice(0, 60) || "Pattern";
  const hd = { "content-type": file === "pdf" ? "application/pdf" : file === "ptly" ? "application/octet-stream" : "image/jpeg", "cache-control": file === "thumb" ? "public, max-age=86400" : "private, no-store" };
  if (file === "pdf") hd["content-disposition"] = `attachment; filename="${safe}.pdf"`;
  return new Response(obj.body, { headers: hd });
}

async function setupLinkMake(env, uid, url) {
  const tok = randToken(24);
  await env.PARTNERS.put("setup:" + await sha256b64(tok), JSON.stringify({ uid, exp: Date.now() + SETUP_TTL_S * 1000 }), { expirationTtl: SETUP_TTL_S });
  const base = env.STUDIO_PUBLIC_URL || "https://luca-s.com/apps/patternly/brands";
  return base + "?setup=" + tok;
}
async function sessionsRevoke(env, uid, pkey) {      // v123: pkey = a partner brand's sessions
  if (!uid && !pkey) return;
  let cursor;
  for (let page = 0; page < 5; page++) {
    const listed = await env.PARTNERS.list({ prefix: "sess:", limit: 1000, cursor });
    for (const k of listed.keys) {
      try { const s = JSON.parse((await env.PARTNERS.get(k.name)) || "null"); if (s && ((uid && s.uid === uid) || (pkey && s.pkey === pkey))) await env.PARTNERS.delete(k.name); } catch (e) {}
    }
    if (!listed.list_complete) cursor = listed.cursor; else break;
  }
}
// v126: true when a request asks for the Pattern Assistant file itself on a live host.
function assistantBlocked(url) {
  if (!/\/assistant(\.html)?\/?$/i.test(url.pathname)) return false;
  return !/^[a-z0-9-]+\.patternly\.pages\.dev$/i.test(url.hostname);
}
// ── v139: Knit & crochet library, copied from the Luca-S Hub ────────────────
// Cristian 16 Dec 2026: the hub's pattern PDFs (crochet, knitting) become
// available in Patternly by themselves. The hub (app.luca-s.work, Apps →
// Downloads) is the source; Patternly PULLS with the secret HUB_PATTERNS_KEY:
//   hub GET /api/downloads/patternly/list         pattern PDFs + products/shops
//   hub GET /api/downloads/patternly/file/<id>    the PDF (copied here once)
//   hub GET /api/downloads/patternly/owned?email= file ids this email bought
// Stored in PATTERNS (private, never served by /patterns/):
//   knit/manifest.json   {at, hubAt, error, files:[{id,name,title,lang,size,craft,group,products,key}]}
//   knit/<hub id>/<file name>
// Runs from the hourly cron (push-auto.yml) and the Studio button.
const KNIT_MAN = "knit/manifest.json";
const knitHubBase = env => String(env.HUB_URL || "https://app.luca-s.work").replace(/\/+$/, "") + "/api/downloads/patternly/";
async function knitHub(env, path) {
  const r = await fetch(knitHubBase(env) + path, { headers: { authorization: "Bearer " + env.HUB_PATTERNS_KEY, "user-agent": "Patternly/" + MW_VERSION } });
  if (!r.ok) { let m = ""; try { m = (await r.json()).error || ""; } catch (e) {} throw new Error("hub " + r.status + (m ? ": " + m : "")); }
  return r;
}
async function knitManifest(env) {
  try { const o = env.PATTERNS && await env.PATTERNS.get(KNIT_MAN); return o ? JSON.parse(await o.text()) : { files: [] }; } catch (e) { return { files: [] }; }
}
async function knitSync(env, budgetMs) {
  const t0 = Date.now();
  if (!env.PATTERNS) return { ok: false, error: "pattern store not configured" };
  const man = await knitManifest(env);
  if (!env.HUB_PATTERNS_KEY) { man.error = "HUB_PATTERNS_KEY is not set in Cloudflare Pages"; man.checked = Date.now(); await env.PATTERNS.put(KNIT_MAN, JSON.stringify(man), { httpMetadata: { contentType: "application/json" } }); return { ok: false, error: man.error }; }
  let list;
  let missing = [];   // v144: hub pattern products with no PDF yet (hub v9.89), shown in Studio as "PDF needed"
  try { const j = await (await knitHub(env, "list")).json(); list = j.files || []; missing = Array.isArray(j.missing) ? j.missing : []; }
  catch (e) { man.error = String(e.message || e).slice(0, 200); man.checked = Date.now(); await env.PATTERNS.put(KNIT_MAN, JSON.stringify(man), { httpMetadata: { contentType: "application/json" } }); return { ok: false, error: man.error }; }
  const had = new Map((man.files || []).map(f => [f.id, f]));
  const out = { ok: true, added: 0, removed: 0, waiting: 0, total: list.length };
  const files = [];
  for (const f of list.slice(0, 2000)) {
    const id = Number(f.id) | 0; if (!id) continue;
    const name = String(f.name || "pattern.pdf").replace(/[^\w.\- ()]+/g, "_").slice(0, 120);
    const rec = { id, name, title: String(f.title || name).slice(0, 200), lang: f.lang ? String(f.lang).toUpperCase().slice(0, 2) : null, size: f.size | 0,
      craft: ["crochet", "knitting", "cross-stitch"].includes(f.craft) ? f.craft : "other", group: String(f.group || ("f" + id)).slice(0, 120),
      products: (Array.isArray(f.products) ? f.products : []).slice(0, 10).map(p => ({ title: String(p.title || "").slice(0, 200), image: /^https:\/\//.test(p.image || "") ? p.image : null, skus: (p.skus || []).slice(0, 20).map(String),
        shops: (p.shops || []).slice(0, 8).filter(x => x && /^https:\/\//.test(x.url || "")).map(x => ({ name: String(x.name || "").slice(0, 60), url: x.url })) })), key: null };
    const old = had.get(id);
    if (old && old.key) { rec.key = old.key; rec.added = old.added; had.delete(id); files.push(rec); continue; }
    had.delete(id);
    if (Date.now() - t0 > (budgetMs || 20000)) { out.waiting++; files.push(rec); continue; }
    try {
      const r = await knitHub(env, "file/" + id);
      const key = "knit/" + id + "/" + name;
      await env.PATTERNS.put(key, r.body, { httpMetadata: { contentType: "application/pdf" } });
      rec.key = key; rec.added = Date.now(); out.added++;
    } catch (e) { out.waiting++; rec.err = String(e.message || e).slice(0, 120); }
    files.push(rec);
  }
  for (const gone of had.values()) { if (gone.key) { try { await env.PATTERNS.delete(gone.key); } catch (e) {} } out.removed++; }
  const need = missing.slice(0, 1000).map(p => ({ id: Number(p.id) | 0, title: String(p.title || "").slice(0, 200), craft: ["crochet", "knitting"].includes(p.craft) ? p.craft : "other",
    image: /^https:\/\//.test(p.image || "") ? p.image : null, skus: (p.skus || []).slice(0, 20).map(String), shop: ((p.shops || []).find(x => x && /^https:\/\//.test(x.url || "")) || null) })).filter(p => p.id)
    .map(p => ({ ...p, shop: p.shop ? { name: String(p.shop.name || "").slice(0, 60), url: p.shop.url } : null }));
  out.missing = need.length;
  const next = { at: Date.now(), checked: Date.now(), hubAt: null, error: null, files, missing: need };
  await env.PATTERNS.put(KNIT_MAN, JSON.stringify(next), { httpMetadata: { contentType: "application/json" } });
  return out;
}
// One card per pattern: its languages are the files of the same group.
function knitGroups(man) {
  const by = new Map();
  for (const f of (man.files || [])) { if (!f.key) continue; if (!by.has(f.group)) by.set(f.group, []); by.get(f.group).push(f); }
  const out = [];
  for (const [g, fs] of by) {
    fs.sort((a, b) => (a.lang === "EN" ? -1 : b.lang === "EN" ? 1 : String(a.lang || "").localeCompare(String(b.lang || ""))));
    const f0 = fs[0], p0 = (f0.products || [])[0] || {};
    const shop = (fs.flatMap(f => (f.products || []).flatMap(p => p.shops || [])))[0] || null;
    out.push({ g, title: String(f0.title || f0.name).replace(/\.pdf$/i, "").replace(/[\s_-]+[A-Z]{2}$/, "").replace(/[-_]+/g, " ").trim(), craft: f0.craft, image: p0.image || null,
      product: p0.title || null, skus: [...new Set(fs.flatMap(f => (f.products || []).flatMap(p => p.skus || [])))].slice(0, 10), buy: shop ? shop.url : null, shop: shop ? shop.name : null,
      files: fs.map(f => ({ id: f.id, lang: f.lang, size: f.size })), added: Math.max(...fs.map(f => f.added || 0)) });
  }
  out.sort((a, b) => b.added - a.added || a.title.localeCompare(b.title));
  return out;
}
// File ids this customer bought on any shop (hub), cached 10 minutes per account.
async function knitOwned(env, auth) {
  if (!auth || !auth.customerId || !env.HUB_PATTERNS_KEY) return [];
  const ck = "knitown:" + auth.customerId;
  try { const c = env.ENTITLEMENTS && JSON.parse((await env.ENTITLEMENTS.get(ck)) || "null"); if (c && c.ts > Date.now() - 600000) return c.ids || []; } catch (e) {}
  let email = auth.email || null;
  if (!email) { try { const who = await adminQuery(env, CUSTOMER_EMAIL_QUERY, { id: "gid://shopify/Customer/" + auth.customerId }); email = who && who.customer && who.customer.email; } catch (e) {} }
  if (!email) return [];
  let ids = [];
  try { ids = ((await (await knitHub(env, "owned?email=" + encodeURIComponent(email))).json()).file_ids || []).map(Number); } catch (e) { return []; }
  try { if (env.ENTITLEMENTS) await env.ENTITLEMENTS.put(ck, JSON.stringify({ ts: Date.now(), ids }), { expirationTtl: 3600 }); } catch (e) {}
  return ids;
}

// v140: who opens each Knit & crochet pattern, set by the team in Studio (Cristian 16 Dec: "I will set in patternly who should open it").
//   knit/access.json {default: mode, groups: {<group>: mode}}
//   modes: "plus-buyers" (Plus members + people who bought it, the default), "buyers" (only people who bought it),
//          "plus" (only Plus members), "free" (everyone, no sign-in), "hidden" (not shown in the app)
const KNIT_MODES = ["plus-buyers", "buyers", "plus", "free", "hidden"];
const KNIT_ACC = "knit/access.json";
async function knitAccess(env) {
  try { const o = env.PATTERNS && await env.PATTERNS.get(KNIT_ACC); const a = o ? JSON.parse(await o.text()) : {}; return { default: KNIT_MODES.includes(a.default) ? a.default : "plus-buyers", groups: (a.groups && typeof a.groups === "object") ? a.groups : {} }; }
  catch (e) { return { default: "plus-buyers", groups: {} }; }
}
const knitModeOf = (acc, g) => KNIT_MODES.includes(acc.groups[g]) ? acc.groups[g] : acc.default;

function scopeDenied(adm, scope) {
  if (adm.master || (adm.scopes && adm.scopes.includes(scope))) return null;
  return partnerJson(403, { ok:false, error:"Your account doesn\u2019t have access to " + scope + "." });
}
// v80: whitelist-validate a QR style. Shapes and sizes are enumerated, the
// colour must be a 6-digit hex dark enough to scan on white (relative
// luminance cap) — a pastel module colour is the classic way to print a QR
// that looks fine and scans never.
const QR_STYLE_SHAPES = ["dot", "rounded", "square", "cross", "star", "heart"];
function partnerCleanQrStyle(body) {
  if (!body || typeof body !== "object") return null;
  const shape = String(body.shape || "dot").toLowerCase();
  if (!QR_STYLE_SHAPES.includes(shape)) return null;
  const color = String(body.color || "#2b2226").toLowerCase();
  if (!/^#[0-9a-f]{6}$/.test(color)) return null;
  const r = parseInt(color.slice(1, 3), 16) / 255, g = parseInt(color.slice(3, 5), 16) / 255, b = parseInt(color.slice(5, 7), 16) / 255;
  const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  if (lum > 0.55) return null;                        // too light to scan on white
  const size = (+body.size === 600) ? 600 : 1200;
  return { shape, color, caption: !!body.caption, size };
}
// v95: partners sign in with email + password like staff. Their record stays
// keyed on the PK- brand key; pemail:<email> -> PK- key is the lookup index
// (written on create/update, back-filled lazily for brands made before v95).
async function partnerKeyByEmail(env, email) {
  if (!email) return null;
  let k = await env.PARTNERS.get("pemail:" + email);
  if (k) return k;
  let cursor;
  for (let page = 0; page < 5; page++) {
    const listed = await env.PARTNERS.list({ prefix: "PK-", limit: 1000, cursor });
    for (const kk of listed.keys) {
      try { const rec = JSON.parse((await env.PARTNERS.get(kk.name)) || "null");
        if (rec && rec.prefix && normEmail(rec.email) === email) { await env.PARTNERS.put("pemail:" + email, kk.name); return kk.name; } } catch (e) {}
    }
    if (!listed.list_complete) cursor = listed.cursor; else break;
  }
  return null;
}
// v123: a brand record lives under its brand key (normally "PK-<PREFIX>-…"). The same
// store also holds team users, sessions, set-up links, applications and lookup indexes;
// none of those may ever be read, edited or deleted through a route that takes a brand key.
function brandKeyOk(key) {
  return typeof key === "string" && key.length >= 4 && key.length <= 80 &&
    !/^(user|ukey|uemail|pemail|sess|setup|ulock|ufor|app):/i.test(key);
}
async function partnerAuth(request, env) {
  if (!env.PARTNERS) return { err: partnerJson(503, { ok:false, error:"partner-system-not-configured" }) };
  let key = (request.headers.get("x-brand-key") || "").trim();
  if (!key) return { err: partnerJson(401, { ok:false, error:"missing-key" }) };
  // v95: a Studio session token stands in for the brand key.
  if (/^ST-/.test(key)) {
    let s = null; try { s = JSON.parse((await env.PARTNERS.get("sess:" + await sha256b64(key.slice(3)))) || "null"); } catch (e) {}
    if (!s || !s.pkey || (s.exp && s.exp < Date.now())) return { err: partnerJson(401, { ok:false, error:"session-expired" }) };
    key = s.pkey;
  }
  // v123: only a brand key names a brand; no other record in this store can stand in for one.
  if (!brandKeyOk(key)) return { err: partnerJson(401, { ok:false, error:"bad-key" }) };
  let rec = null;
  try { rec = JSON.parse((await env.PARTNERS.get(key)) || "null"); } catch (e) {}
  if (!rec || !rec.prefix || !rec.brand) return { err: partnerJson(401, { ok:false, error:"bad-key" }) };
  return { key, brand: String(rec.brand), prefix: String(rec.prefix).toUpperCase(), email: rec.email || "", buy: rec.buy || "",
           limit: (Number.isFinite(+rec.limit) && +rec.limit > 0) ? +rec.limit : 200 };
}
async function partnerManifestRaw(env) {
  try {
    const obj = await env.PATTERNS.get("partner-kits.json");
    if (!obj) return [];
    const data = JSON.parse(await obj.text());
    return Array.isArray(data) ? data : (data.kits || []);
  } catch (e) { return []; }
}
async function partnerManifestWrite(env, list) {
  await env.PATTERNS.put("partner-kits.json", JSON.stringify({ kits: list }, null, 1), {
    httpMetadata: { contentType: "application/json" }
  });
}
function partnerCleanTitle(t) {
  return String(t || "").replace(/[<>]/g, "").trim().slice(0, 120);
}
function partnerSkuFor(auth, raw) {
  // "hj-001", "HJ 001", "001" all become HJ-001. Anything outside A-Z0-9 in the
  // body is rejected rather than repaired — the SKU is a permanent id.
  let s = String(raw || "").trim().toUpperCase();
  if (s.startsWith(auth.prefix)) s = s.slice(auth.prefix.length);
  s = s.replace(/^[-_ ]+/, "");
  if (!/^[A-Z0-9]{1,24}$/.test(s)) return null;
  return auth.prefix + "-" + s;
}


// ── Partner customers (v69) ─────────────────────────────────────────────────
// Read-only views over the progress store for a brand's own kits. Progress
// lives in ENTITLEEMENTS as prog:<customerId>:<SKU>; nothing here writes to it
// and nothing here is on the sync path. The stitch bitmap (rec.data) is never
// returned — brands get summaries only.
function partnerMaskEmail(email) {
  const s = String(email || "");
  const at = s.indexOf("@");
  if (at <= 0) return s ? "***" : "";
  const local = s.slice(0, at);
  const keep = local.slice(0, Math.min(2, local.length));
  return keep + "***" + s.slice(at);
}
function partnerProgSummary(sku, rec, titles) {
  const done = rec.done | 0, total = rec.total | 0;
  return {
    sku,
    title: titles[sku.toUpperCase()] || "",
    done, total,
    pct: total > 0 ? Math.min(100, Math.round(done * 100 / total)) : 0,
    threads: rec.threads | 0,
    timeMs: rec.timeMs | 0,
    sessions: rec.sessions | 0,
    lastActive: rec.ts || 0
  };
}
// v75: releasing a Luca-S kit from the admin hub. Kits are manufactured before
// their Shopify product exists, so upload and linking are separate steps: the
// pattern file lands in R2 immediately (access codes and QR derive from the
// SKU alone, so insert cards can be printed on day one), and the product's
// patternly.pattern metafield is set whenever the product appears — attempted
// automatically at upload time and again from the Studio's "Link Shopify"
// button. Linking never throws: an unlinked upload is a normal state.
const LUCA_PRODUCT_BY_SKU_QUERY = `
query ProductBySku($q: String!) {
  productVariants(first: 5, query: $q) {
    nodes { sku product { id title handle status featuredImage { url } canvas: metafield(namespace: "patternly", key: "canvas_size") { value } } }
  }
}`;
const LUCA_SET_METAFIELD_MUTATION = `
mutation SetPatternMetafield($metafields: [MetafieldsSetInput!]!) {
  metafieldsSet(metafields: $metafields) {
    metafields { id }
    userErrors { field message }
  }
}`;
// v143: setting the metafield and dropping the staging entry are now separate
// steps. Before, linking deleted the staging entry straight away even when the
// product was not (yet) in the Storefront catalogue (wrong collection, not
// published to the Headless channel), which would make a live kit vanish from
// the app. Now the staging entry is only dropped once the SKU really is in the
// catalogue; otherwise it is kept and marked shopify:true (metafield set).
async function lucaSetPatternMeta(env, sku) {
  try {
    const d = await adminQuery(env, LUCA_PRODUCT_BY_SKU_QUERY, { q: "sku:" + sku });
    if (!d) return { linked: false, note: "Shopify Admin API is not configured." };
    const nodes = (d.productVariants && d.productVariants.nodes) || [];
    const hit = nodes.find(n => n && n.sku && String(n.sku).trim().toUpperCase() === sku && n.product && n.product.id);
    if (!hit) return { linked: false, note: "No Shopify product with SKU " + sku + " yet. It links by itself once a product variant carries this exact SKU." };
    // v147 (Cristian 18 Dec): a product with this SKU is all a link needs. The
    // patternly.pattern metafield is still written so the product also joins the
    // Storefront catalogue, but a failure there no longer leaves the kit unlinked.
    const p = hit.product;
    let metaNote = "";
    try {
      const m = await adminQuery(env, LUCA_SET_METAFIELD_MUTATION, { metafields: [{
        ownerId: p.id, namespace: "patternly", key: "pattern",
        type: "single_line_text_field", value: sku
      }]});
      const errs = m && m.metafieldsSet && m.metafieldsSet.userErrors;
      if (errs && errs.length) metaNote = " (metafield not set: " + errs.map(e => e.message).join("; ") + ")";
    } catch (e) { metaNote = " (metafield not set: " + e.message + ")"; }
    const cs = p.canvas && p.canvas.value && String(p.canvas.value).trim();
    return {
      linked: true, title: p.title || sku, metaNote,
      buy: (p.handle && p.status === "ACTIVE") ? "https://luca-s.com/products/" + p.handle : "",
      image: (p.featuredImage && p.featuredImage.url) || "",
      canvasSize: (cs && /^\d{1,4}x\d{1,4}$/i.test(cs)) ? cs.toLowerCase() : ""
    };
  } catch (e) {
    return { linked: false, note: "Could not link (" + e.message + "). It is retried by itself, or press Link Shopify." };
  }
}
// Applies link results to the partner manifest in ONE write, re-reading it
// first so a Studio save in between is not lost. results: Map UPPER sku ->
// {linked, note}. inCat: Set of UPPER skus in the Storefront catalogue, or null
// when it could not be read (then nothing is dropped).
async function lucaApplyLinks(env, results, inCat) {
  const list = await partnerManifestRaw(env);
  const now = Date.now();
  let changed = false;
  for (let i = list.length - 1; i >= 0; i--) {
    const e = list[i];
    if (!e || typeof e.sku !== "string" || e.sku.indexOf("-") >= 0) continue;
    const r = results.get(e.sku.toUpperCase());
    if (!r) continue;
    changed = true;
    if (r.linked && inCat && inCat.has(e.sku.toUpperCase())) { list.splice(i, 1); continue; }
    e.linkTs = now;
    if (r.linked) {
      // v147: linked by SKU. The Studio entry keeps serving the app (no
      // collection or Headless channel needed) and takes the product's shop
      // link, its photo when the kit has none, and its canvas size.
      e.shopify = true;
      e.linkNote = "Linked to Shopify product \u201c" + (r.title || e.sku) + "\u201d" + (r.metaNote || "") + ".";
      if (r.buy) e.buy = r.buy;
      if (r.image && !e.image) e.image = r.image;
      if (r.canvasSize) e.canvasSize = r.canvasSize;
    }
    else { delete e.shopify; e.linkNote = r.note || ""; }
  }
  if (changed) await partnerManifestWrite(env, list);
}
async function lucaCatalogueSet(env) {
  try {
    const kits = await buildCatalogue(env);
    if (!kits) return null;
    return new Set(kits.map(k => String(k.sku).toUpperCase()));
  } catch (e) { return null; }
}
async function lucaLinkSku(env, sku) {
  const r = await lucaSetPatternMeta(env, sku);
  let inCat = null;
  if (r.linked) inCat = await lucaCatalogueSet(env);
  try { await lucaApplyLinks(env, new Map([[sku, r]]), inCat); } catch (e) {}
  if (!r.linked) return r;
  return { linked: true, note: "Linked to \u201c" + r.title + "\u201d." + (r.metaNote || "") };
}
// v143: staged kits link themselves. Kits are made before their Shopify
// product exists, so the link tried at upload usually finds nothing and the
// kit stayed "not linked" for good (nobody pressed Link Shopify). Each time the
// Studio pattern list loads and (v147) on the hourly cron, staged kits are
// tried again (at most 40 per run): unlinked ones hourly, linked ones daily.
const LUCA_AUTOLINK_EVERY_MS = 3600 * 1000;            // v147: not linked yet: retry hourly
const LUCA_AUTOLINK_RECHECK_MS = 24 * 3600 * 1000;     // linked: refresh shop link / photo daily
async function lucaAutoLink(env) {
  const list = await partnerManifestRaw(env);
  const now = Date.now();
  const due = [];
  for (const e of list) {
    if (!e || typeof e.sku !== "string" || e.sku.indexOf("-") >= 0) continue;
    const sku = e.sku.trim().toUpperCase();
    if (!/^[A-Z0-9]{2,24}$/.test(sku)) continue;
    if (e.linkTs && now - e.linkTs < (e.shopify ? LUCA_AUTOLINK_RECHECK_MS : LUCA_AUTOLINK_EVERY_MS)) continue;
    due.push(sku);
    if (due.length >= 40) break;
  }
  if (!due.length) return { tried: 0, linked: 0 };
  const results = new Map();
  for (const sku of due) results.set(sku, await lucaSetPatternMeta(env, sku));
  let inCat = null;
  for (const r of results.values()) if (r.linked) { inCat = await lucaCatalogueSet(env); break; }
  await lucaApplyLinks(env, results, inCat);
  const linked = [...results.values()].filter(r => r.linked).length;
  console.log("autolink: " + due.length + " tried, " + linked + " linked");
  return { tried: due.length, linked };
}
// v74: the Luca-S catalogue for admin views — read-only. Built from Shopify
// exactly like kits.json (buildCatalogue), falling back to the stored
// kits.json object so a Shopify hiccup shows the last known list instead of
// nothing. Never written to: Luca-S kits stay managed in Shopify + R2, so the
// partner manifest never learns about them and the two pipelines can't
// shadow each other.
async function lucaKitsRaw(env) {
  let kits = null;
  try { kits = await buildCatalogue(env); } catch (e) {}
  if (!kits && env.PATTERNS) {
    try {
      const obj = await env.PATTERNS.get("kits.json");
      if (obj) {
        const data = JSON.parse(await obj.text());
        kits = Array.isArray(data) ? data : (data.kits || []);
      }
    } catch (e) {}
  }
  const out = [];
  for (const k of (kits || [])) {
    if (!k || !k.sku) continue;
    const sku = String(k.sku).trim();
    if (!sku) continue;
    out.push({ sku, title: k.title || "", brand: k.brand || "", image: k.image || "", url: k.url || "" });
  }
  return out;
}
async function partnerTitleMap(env) {
  const titles = {};
  try {
    for (const e of await partnerManifestRaw(env)) {
      if (e && e.sku) titles[String(e.sku).toUpperCase()] = e.title || "";
    }
  } catch (e) {}
  return titles;
}
// Scan prog:* keys and collect this brand's kits, grouped by customer id.
// The SKU is in the key name, so non-brand keys are skipped without a read.
// Page cap mirrors the /progress lister; at thousands of stitchers this wants
// a write-time index instead of a scan — revisit then, not before.
async function partnerProgressScan(env, prefix) {
  const byCustomer = new Map();
  let cursor;
  for (let page = 0; page < 5; page++) {
    const listed = await env.ENTITLEMENTS.list({ prefix: "prog:", limit: 1000, cursor });
    for (const k of listed.keys) {
      const parts = k.name.split(":");
      if (parts.length < 3) continue;
      const sku = parts[parts.length - 1].toUpperCase();
      if (!sku.startsWith(prefix + "-")) continue;
      const cid = parts.slice(1, -1).join(":");
      const raw = await env.ENTITLEMENTS.get(k.name);
      if (!raw) continue;
      let rec; try { rec = JSON.parse(raw); } catch (e) { continue; }
      if (!byCustomer.has(cid)) byCustomer.set(cid, []);
      byCustomer.get(cid).push({ sku, rec });
    }
    if (!listed.list_complete) cursor = listed.cursor; else break;
  }
  return byCustomer;
}
const PARTNER_CUSTOMER_NODES_QUERY =
  `query($ids:[ID!]!){ nodes(ids:$ids){ ... on Customer { id email } } }`;
async function partnerResolveEmails(env, ids) {
  const out = {};
  for (let i = 0; i < ids.length; i += 50) {
    const chunk = ids.slice(i, i + 50).map(id => "gid://shopify/Customer/" + id);
    try {
      const d = await adminQuery(env, PARTNER_CUSTOMER_NODES_QUERY, { ids: chunk });
      for (const n of (d && d.nodes) || []) {
        if (n && n.id) out[String(n.id).replace(/^gid:\/\/shopify\/Customer\//, "")] = n.email || "";
      }
    } catch (e) { console.warn("partner email resolve failed:", e.message); }
  }
  return out;
}

// Remove one partner kit completely: manifest entry + its stored files.
async function partnerRemoveKit(env, sku) {
  const list = await partnerManifestRaw(env);
  const idx = list.findIndex(e => e && typeof e.sku === "string" && e.sku.toUpperCase() === sku);
  if (idx < 0) return false;
  list.splice(idx, 1);
  await partnerManifestWrite(env, list);
  const gone = [sku + "/pattern.Ptly", sku + "/cover.jpg", sku + "/cover.png", sku + "/cover.webp"];
  for (const k of gone) { try { await env.PATTERNS.delete(k); } catch (e) {} }
  return true;
}

// ── v93: push notifications ──────────────────────────────────────────────────
// Devices register from the app (POST /push/register) and live in ENTITLEMENTS:
//   push:<platform>:<token> -> {token, platform, lang, cid, plus, app, ts, seen}
// Sending is a job (pushjob:<id>) processed in chunks of PUSH_CHUNK devices per
// request, so a big audience never trips the per-invocation subrequest limit;
// the Studio keeps calling admin/push/run until the job reports done.
//   pushlog:<ts>  -> {id, title, body, url, audience, sent, failed, pruned, by, ts}
// Secrets (Cloudflare → Settings → Variables): APNS_KEY_ID, APNS_TEAM_ID,
// APNS_KEY_P8 (the .p8 file contents), FCM_SA_JSON (Firebase service-account
// JSON). APNS_BUNDLE_ID defaults to the iOS bundle id. Nothing here is logged.
const PUSH_CHUNK = 40;
const PUSH_BUNDLE_ID_DEFAULT = "com.lucas.patternly";
const PUSH_PLATFORMS = ["ios", "android"];
const PUSH_LANGS = ["en", "fr", "de", "nl", "ru", "uk", "es", "it"];
function pemToDer(pem) {
  const b64 = String(pem || "").replace(/-----[^-]+-----/g, "").replace(/\s+/g, "");
  return Uint8Array.from(atob(b64), c => c.charCodeAt(0)).buffer;
}
const b64urlStr = s => b64urlFromBytes(enc.encode(s));
let apnsJwtCache = { tok: null, iat: 0 };
async function apnsJwt(env) {
  const now = Math.floor(Date.now() / 1000);
  if (apnsJwtCache.tok && now - apnsJwtCache.iat < 45 * 60) return apnsJwtCache.tok;
  const key = await crypto.subtle.importKey("pkcs8", pemToDer(env.APNS_KEY_P8), { name: "ECDSA", namedCurve: "P-256" }, false, ["sign"]);
  const head = b64urlStr(JSON.stringify({ alg: "ES256", kid: env.APNS_KEY_ID }));
  const body = b64urlStr(JSON.stringify({ iss: env.APNS_TEAM_ID, iat: now }));
  const sig = await crypto.subtle.sign({ name: "ECDSA", hash: "SHA-256" }, key, enc.encode(head + "." + body));
  apnsJwtCache = { tok: head + "." + body + "." + b64urlFromBytes(new Uint8Array(sig)), iat: now };
  return apnsJwtCache.tok;
}
let fcmTokCache = { tok: null, exp: 0, pid: null };
async function fcmToken(env) {
  const now = Math.floor(Date.now() / 1000);
  if (fcmTokCache.tok && fcmTokCache.exp > now + 60) return fcmTokCache;
  const sa = JSON.parse(env.FCM_SA_JSON);
  const key = await crypto.subtle.importKey("pkcs8", pemToDer(sa.private_key), { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" }, false, ["sign"]);
  const head = b64urlStr(JSON.stringify({ alg: "RS256", typ: "JWT" }));
  const body = b64urlStr(JSON.stringify({ iss: sa.client_email, scope: "https://www.googleapis.com/auth/firebase.messaging", aud: "https://oauth2.googleapis.com/token", iat: now, exp: now + 3000 }));
  const sig = await crypto.subtle.sign("RSASSA-PKCS1-v1_5", key, enc.encode(head + "." + body));
  const r = await fetch("https://oauth2.googleapis.com/token", { method: "POST", headers: { "content-type": "application/x-www-form-urlencoded" },
    body: "grant_type=urn%3Aietf%3Aparams%3Aoauth%3Agrant-type%3Ajwt-bearer&assertion=" + head + "." + body + "." + b64urlFromBytes(new Uint8Array(sig)) });
  const j = await r.json();
  if (!j.access_token) throw new Error("FCM token: " + (j.error_description || j.error || r.status));
  fcmTokCache = { tok: j.access_token, exp: now + (j.expires_in || 3000), pid: sa.project_id };
  return fcmTokCache;
}
// Returns {ok, gone} — gone=true means the token is dead and should be pruned.
async function pushSendOne(env, dev, msg) {
  try {
    if (dev.platform === "ios") {
      const r = await fetch("https://api.push.apple.com/3/device/" + dev.token, { method: "POST",
        headers: { authorization: "bearer " + await apnsJwt(env), "apns-topic": env.APNS_BUNDLE_ID || PUSH_BUNDLE_ID_DEFAULT, "apns-push-type": "alert", "apns-priority": "10", "content-type": "application/json" },
        body: JSON.stringify({ aps: { alert: { title: msg.title, body: msg.body }, sound: "default" }, url: msg.url || "" }) });
      if (r.ok) return { ok: true };
      let reason = ""; try { reason = (await r.json()).reason || ""; } catch (e) {}
      return { ok: false, gone: r.status === 410 || reason === "BadDeviceToken" || reason === "Unregistered" || reason === "DeviceTokenNotForTopic", err: r.status + " " + reason };
    }
    const f = await fcmToken(env);
    const r = await fetch("https://fcm.googleapis.com/v1/projects/" + f.pid + "/messages:send", { method: "POST",
      headers: { authorization: "Bearer " + f.tok, "content-type": "application/json" },
      body: JSON.stringify({ message: { token: dev.token, notification: { title: msg.title, body: msg.body }, data: { url: msg.url || "" }, android: { priority: "high", notification: { sound: "default" } } } }) });
    if (r.ok) return { ok: true };
    let code = ""; try { const j = await r.json(); code = (j.error && (j.error.status || "")) + " " + ((j.error && j.error.details || []).map(d => d.errorCode).join(",")); } catch (e) {}
    return { ok: false, gone: r.status === 404 || /UNREGISTERED|INVALID_ARGUMENT/.test(code), err: r.status + " " + code };
  } catch (e) { return { ok: false, gone: false, err: String(e.message || e) }; }
}
function pushAudienceOk(dev, aud) {
  if (aud.platform && aud.platform !== "all" && dev.platform !== aud.platform) return false;
  if (aud.lang && aud.lang !== "all" && (dev.lang || "en") !== aud.lang) return false;
  if (aud.plus === "plus" && !dev.plus) return false;
  if (aud.plus === "free" && dev.plus) return false;
  if (aud.cid && String(dev.cid || "") !== String(aud.cid)) return false;
  return true;
}
// One chunk of a job: walk the device list from job.cursor, send to matches,
// prune dead tokens, save progress. Returns the updated job.
async function pushJobRun(env, job) {
  const listed = await env.ENTITLEMENTS.list({ prefix: "push:", limit: PUSH_CHUNK, cursor: job.cursor || undefined });
  const devs = [];
  for (const k of listed.keys) {
    try { const d = JSON.parse((await env.ENTITLEMENTS.get(k.name)) || "null"); if (d && d.token) devs.push({ key: k.name, ...d }); } catch (e) {}
  }
  const targets = devs.filter(d => pushAudienceOk(d, job.audience || {}));
  const pick = d => { const v = job.msg.i18n && job.msg.i18n[d.lang || "en"]; return v ? { title: v.title, body: v.body, url: job.msg.url } : job.msg; };   // v98: per-device language
  const results = await Promise.all(targets.map(d => pushSendOne(env, d, pick(d))));
  for (let i = 0; i < targets.length; i++) {
    const r = results[i];
    if (r.ok) job.sent++;
    else { job.failed++; if (r.gone) { job.pruned++; try { await env.ENTITLEMENTS.delete(targets[i].key); } catch (e) {} } else if (job.errors.length < 5) job.errors.push(targets[i].platform + ": " + r.err); }
  }
  job.scanned += devs.length;
  job.cursor = listed.list_complete ? null : listed.cursor;
  job.done = !job.cursor;
  job.updated = Date.now();
  if (job.done) {
    job.finished = Date.now();
    try { await env.ENTITLEMENTS.put("pushlog:" + String(job.created).padStart(14, "0"), JSON.stringify({ id: job.id, title: job.msg.title, body: job.msg.body, url: job.msg.url || "", langs: Object.keys(job.msg.i18n || {}), audience: job.audience, test: !!job.test, sent: job.sent, failed: job.failed, pruned: job.pruned, by: job.by, ts: job.created, finished: job.finished }), { expirationTtl: 400 * 86400 }); } catch (e) {}
  }
  await env.ENTITLEMENTS.put("pushjob:" + job.id, JSON.stringify(job), { expirationTtl: 86400 });
  return job;
}
function pushJobPublic(job) { return { id: job.id, done: job.done, scanned: job.scanned, sent: job.sent, failed: job.failed, pruned: job.pruned, errors: job.errors, test: !!job.test }; }

// ── v97: automatic notifications ────────────────────────────────────────────
// Rules fire from events (progress sync) or from the hourly job (admin/push/
// auto-run, called by GitHub Actions with x-cron-key = PUSH_CRON_KEY):
//   milestone 25/50/75 %, finished, first stitches  — on sync, instant
//   inactive (unfinished project untouched X days), win-back (all done,
//   nothing new for Y weeks)                          — rolling daily scan
// Guard rails: one automatic message per person per cap_days; quiet hours in
// the device's own timezone (queued, sent by the next hourly run); a project
// seen for the first time is baselined, never congratulated retroactively.
// KV (ENTITLEMENTS): pushauto:cfg · pushauto:u:<cid> {last, sent:{}} ·
// pushauto:pending:<cid> · pushauto:scan {cursor,daily} · pushauto:stats:<day>
// · pushauto:titles (6 h cache) · pushcid:<cid>:<sha(token)> -> device key
const PUSH_AUTO_DEFAULT = { milestones: true, finished: true, first: true, inactive: { on: true, days: 7 }, winback: { on: false, weeks: 4 }, weekly: { on: true, days: 7 }, unopened: { on: true, days: 7 }, nearly: { on: true, days: 3 }, newkit: { on: true }, plus: { on: true }, summary: { on: true }, streak: { on: true }, atrisk: { on: true, min: 5 }, monthly: { on: true, min: 3 }, cap_days: 3, quiet: { from: 22, to: 8 }, shop_url: "https://luca-s.com/collections/needlecraft-kits" };
const PUSH_AUTO_T = {
  en: { m: ["{pct}% done — keep going!", "You’re {pct}% through {name}. Lovely progress!"], f: ["You finished {name}! 🎉", "Ready for a new project? Explore the kits →"], s: ["Great start on {name}", "Tap each stitch as you finish it — Patternly keeps your place."], i: ["{name} is waiting", "You’re {pct}% done — a few stitches today?"], w: ["Time for a new project?", "Explore the latest kits and start something fresh."] },
  fr: { m: ["{pct} % réalisés — continuez !", "Vous en êtes à {pct} % de {name}. Beau travail !"], f: ["Vous avez terminé {name} ! 🎉", "Envie d’un nouveau projet ? Découvrez les kits →"], s: ["Beau début sur {name}", "Touchez chaque point terminé — Patternly garde votre place."], i: ["{name} vous attend", "Vous en êtes à {pct} % — quelques points aujourd’hui ?"], w: ["Un nouveau projet ?", "Découvrez les derniers kits et lancez-vous."] },
  de: { m: ["{pct} % geschafft — weiter so!", "Du bist bei {pct} % von {name}. Toller Fortschritt!"], f: ["{name} ist fertig! 🎉", "Bereit für ein neues Projekt? Kits entdecken →"], s: ["Guter Start mit {name}", "Tippe jeden fertigen Stich an — Patternly merkt sich deine Stelle."], i: ["{name} wartet auf dich", "Du bist bei {pct} % — ein paar Stiche heute?"], w: ["Zeit für ein neues Projekt?", "Entdecke die neuesten Kits und fang etwas Neues an."] },
  nl: { m: ["{pct}% klaar — ga zo door!", "Je bent op {pct}% van {name}. Mooie voortgang!"], f: ["Je hebt {name} afgemaakt! 🎉", "Klaar voor een nieuw project? Bekijk de kits →"], s: ["Goed begin met {name}", "Tik elke steek aan als hij klaar is — Patternly onthoudt waar je bent."], i: ["{name} wacht op je", "Je bent op {pct}% — een paar steken vandaag?"], w: ["Tijd voor een nieuw project?", "Bekijk de nieuwste kits en begin iets nieuws."] },
  ru: { m: ["{pct}% готово — так держать!", "Вы прошли {pct}% работы {name}. Отличный прогресс!"], f: ["{name} завершена! 🎉", "Готовы к новому проекту? Смотрите наборы →"], s: ["Отличное начало: {name}", "Отмечайте каждый готовый стежок — Patternly запомнит, где вы остановились."], i: ["{name} ждёт вас", "Готово {pct}% — несколько стежков сегодня?"], w: ["Пора начать новый проект?", "Посмотрите новые наборы и начните что-то новое."] },
  uk: { m: ["{pct}% готово — так тримати!", "Ви пройшли {pct}% роботи {name}. Чудовий прогрес!"], f: ["{name} завершено! 🎉", "Готові до нового проєкту? Перегляньте набори →"], s: ["Чудовий початок: {name}", "Позначайте кожен готовий стібок — Patternly запам’ятає, де ви зупинилися."], i: ["{name} чекає на вас", "Готово {pct}% — кілька стібків сьогодні?"], w: ["Час для нового проєкту?", "Перегляньте нові набори й почніть щось нове."] },
  es: { m: ["{pct}% hecho — ¡sigue así!", "Llevas el {pct}% de {name}. ¡Qué buen progreso!"], f: ["¡Has terminado {name}! 🎉", "¿Lista para un nuevo proyecto? Descubre los kits →"], s: ["Buen comienzo con {name}", "Toca cada puntada al terminarla — Patternly guarda tu sitio."], i: ["{name} te espera", "Llevas el {pct}% — ¿unas puntadas hoy?"], w: ["¿Hora de un nuevo proyecto?", "Descubre los últimos kits y empieza algo nuevo."] },
  it: { m: ["{pct}% fatto — continua così!", "Sei al {pct}% di {name}. Ottimi progressi!"], f: ["Hai finito {name}! 🎉", "Pronta per un nuovo progetto? Scopri i kit →"], s: ["Ottimo inizio con {name}", "Tocca ogni punto appena finito — Patternly ricorda dove sei."], i: ["{name} ti aspetta", "Sei al {pct}% — qualche punto oggi?"], w: ["Tempo di un nuovo progetto?", "Scopri gli ultimi kit e inizia qualcosa di nuovo."] }
};
// v99: weekly-touch pool — rotating tips/nudges for people who had no automatic
// message for `weekly.days`. Index per person so nothing repeats back-to-back.
const PUSH_WEEKLY = {
  en: [["Find a colour fast", "Long-press any stitch to light up just that thread.", "t"], ["Make it yours", "Tint finished stitches in your favourite colour — Settings in the chart.", "t"], ["Little and often", "15 minutes today is a few more rows done.", "t"], ["Something new?", "New kits arrive regularly — have a look at what’s new.", "s"], ["Stitch anywhere", "Your progress syncs to all your devices — tablet at home, phone on the go.", "t"], ["Made a slip?", "Erase mode and Undo fix it in seconds.", "t"], ["Which thread next?", "Open Colours to see the stitches left for each thread.", "t"], ["Show it off", "A finished piece deserves a photo — we’d love to see it.", "t"]],
  fr: [["Trouvez une couleur vite", "Appuyez longuement sur un point pour n’éclairer que ce fil.", "t"], ["À votre goût", "Teintez les points terminés de votre couleur préférée — Réglages du diagramme.", "t"], ["Peu mais souvent", "15 minutes aujourd’hui, c’est quelques rangs de plus.", "t"], ["Du nouveau ?", "De nouveaux kits arrivent régulièrement — jetez un œil.", "s"], ["Brodez partout", "Votre progression se synchronise sur tous vos appareils.", "t"], ["Une erreur ?", "Le mode gomme et Annuler la corrigent en quelques secondes.", "t"], ["Quel fil ensuite ?", "Ouvrez Couleurs pour voir les points restants par fil.", "t"], ["Montrez-le", "Un ouvrage terminé mérite une photo — on adorerait le voir.", "t"]],
  de: [["Farbe schnell finden", "Halte einen Stich gedrückt, um nur diesen Faden hervorzuheben.", "t"], ["Ganz nach dir", "Färbe fertige Stiche in deiner Lieblingsfarbe — Einstellungen im Chart.", "t"], ["Wenig, aber oft", "15 Minuten heute sind ein paar Reihen mehr.", "t"], ["Lust auf Neues?", "Regelmäßig kommen neue Kits — schau mal rein.", "s"], ["Sticken überall", "Dein Fortschritt synchronisiert sich auf allen Geräten.", "t"], ["Verstickt?", "Radiermodus und Rückgängig richten es in Sekunden.", "t"], ["Welcher Faden als Nächstes?", "Öffne Farben und sieh die restlichen Stiche pro Faden.", "t"], ["Zeig es her", "Ein fertiges Stück verdient ein Foto — wir würden es gern sehen.", "t"]],
  nl: [["Snel een kleur vinden", "Houd een steek ingedrukt om alleen die draad op te lichten.", "t"], ["Helemaal jouw stijl", "Kleur voltooide steken in je favoriete kleur — Instellingen in het patroon.", "t"], ["Klein maar vaak", "15 minuten vandaag is weer een paar rijen verder.", "t"], ["Iets nieuws?", "Er komen regelmatig nieuwe kits — neem eens een kijkje.", "s"], ["Overal borduren", "Je voortgang synchroniseert op al je apparaten.", "t"], ["Foutje?", "Wismodus en Ongedaan maken lossen het in seconden op.", "t"], ["Welke draad nu?", "Open Kleuren om de resterende steken per draad te zien.", "t"], ["Laat het zien", "Een afgewerkt werk verdient een foto — we zien het graag.", "t"]],
  ru: [["Быстро найти цвет", "Удерживайте стежок, чтобы подсветить только эту нить.", "t"], ["По-вашему", "Окрасьте готовые стежки в любимый цвет — Настройки схемы.", "t"], ["Понемногу, но часто", "15 минут сегодня — ещё несколько рядов.", "t"], ["Что-то новое?", "Новые наборы появляются регулярно — загляните.", "s"], ["Вышивайте где угодно", "Прогресс синхронизируется на всех ваших устройствах.", "t"], ["Ошиблись?", "Режим стирания и Отмена исправят за секунды.", "t"], ["Какая нить дальше?", "Откройте Цвета и посмотрите остаток стежков по нитям.", "t"], ["Покажите работу", "Готовая вышивка заслуживает фото — нам будет приятно увидеть.", "t"]],
  uk: [["Швидко знайти колір", "Утримуйте стібок, щоб підсвітити лише цю нитку.", "t"], ["По-вашому", "Зафарбуйте готові стібки улюбленим кольором — Налаштування схеми.", "t"], ["Потроху, але часто", "15 хвилин сьогодні — ще кілька рядів.", "t"], ["Щось нове?", "Нові набори з’являються регулярно — зазирніть.", "s"], ["Вишивайте будь-де", "Прогрес синхронізується на всіх ваших пристроях.", "t"], ["Помилилися?", "Режим стирання та Скасувати виправлять за секунди.", "t"], ["Яка нитка далі?", "Відкрийте Кольори й перегляньте залишок стібків по нитках.", "t"], ["Покажіть роботу", "Готова вишивка заслуговує на фото — нам буде приємно побачити.", "t"]],
  es: [["Encuentra un color rápido", "Mantén pulsada una puntada para iluminar solo ese hilo.", "t"], ["A tu gusto", "Colorea las puntadas terminadas con tu color favorito — Ajustes del gráfico.", "t"], ["Poco y a menudo", "15 minutos hoy son unas filas más.", "t"], ["¿Algo nuevo?", "Llegan kits nuevos con regularidad — echa un vistazo.", "s"], ["Borda donde quieras", "Tu progreso se sincroniza en todos tus dispositivos.", "t"], ["¿Un despiste?", "El modo borrar y Deshacer lo arreglan en segundos.", "t"], ["¿Qué hilo sigue?", "Abre Colores para ver las puntadas que faltan por hilo.", "t"], ["Presúmelo", "Una pieza terminada merece una foto — nos encantaría verla.", "t"]],
  it: [["Trova un colore al volo", "Tieni premuto un punto per evidenziare solo quel filo.", "t"], ["A modo tuo", "Colora i punti finiti con il tuo colore preferito — Impostazioni dello schema.", "t"], ["Poco ma spesso", "15 minuti oggi sono qualche riga in più.", "t"], ["Qualcosa di nuovo?", "Arrivano kit nuovi regolarmente — dai un’occhiata.", "s"], ["Ricama ovunque", "I tuoi progressi si sincronizzano su tutti i dispositivi.", "t"], ["Un errore?", "Modalità gomma e Annulla lo sistemano in pochi secondi.", "t"], ["Quale filo adesso?", "Apri Colori per vedere i punti rimasti per ogni filo.", "t"], ["Fallo vedere", "Un lavoro finito merita una foto — ci piacerebbe vederlo.", "t"]]
};
// v100: more rule texts — same shape, one entry per kind per language
const PUSH_AUTO_T2 = {
  en: { a: ["Don\u2019t lose your {n}-day streak!", "A few stitches before midnight keeps it alive."], u: ["Your {name} chart is ready", "Open it in the app and make the first stitch."], n: ["Only {left} stitches left!", "{name} is {pct}% done — you can finish it this week."], k: ["New from {brand}: {name}", "Just published — have a look."], t: ["Your Plus trial ends in {d} days", "Keep syncing and tracking on every device — continue with Patternly Plus."], l: ["Your Plus has ended", "Your projects are safe. Resubscribe to keep syncing across devices."], y: ["This week: {n} stitches", "Across {k} project(s). Lovely work — see you next week!"], r: ["{n} days in a row! 🔥", "You’ve stitched {n} days running. Keep the streak alive today."], o: ["{n} new kits this month", "Fresh designs just arrived — take a look."] },
  fr: { a: ["Ne perdez pas votre s\u00e9rie de {n} jours\u202f!", "Quelques points avant minuit et elle continue."], u: ["Votre diagramme {name} est prêt", "Ouvrez-le dans l’appli et faites le premier point."], n: ["Plus que {left} points !", "{name} est à {pct} % — vous pouvez le finir cette semaine."], k: ["Nouveau chez {brand} : {name}", "Tout juste publié — jetez un œil."], t: ["Votre essai Plus se termine dans {d} jours", "Gardez la synchronisation sur tous vos appareils — continuez avec Patternly Plus."], l: ["Votre Plus est terminé", "Vos projets sont en sécurité. Réabonnez-vous pour continuer la synchronisation."], y: ["Cette semaine : {n} points", "Sur {k} projet(s). Beau travail — à la semaine prochaine !"], r: ["{n} jours d’affilée ! 🔥", "Vous brodez depuis {n} jours. Gardez la série aujourd’hui."], o: ["{n} nouveaux kits ce mois-ci", "De nouveaux modèles viennent d’arriver — regardez."] },
  de: { a: ["Verlier deine {n}-Tage-Serie nicht!", "Ein paar Stiche vor Mitternacht halten sie am Leben."], u: ["Dein Chart {name} ist bereit", "Öffne es in der App und mach den ersten Stich."], n: ["Nur noch {left} Stiche!", "{name} ist zu {pct} % fertig — diese Woche schaffst du es."], k: ["Neu von {brand}: {name}", "Gerade veröffentlicht — schau mal rein."], t: ["Dein Plus-Test endet in {d} Tagen", "Behalte Sync und Tracking auf allen Geräten — weiter mit Patternly Plus."], l: ["Dein Plus ist abgelaufen", "Deine Projekte sind sicher. Abonniere erneut, um weiter zu synchronisieren."], y: ["Diese Woche: {n} Stiche", "In {k} Projekt(en). Tolle Arbeit — bis nächste Woche!"], r: ["{n} Tage am Stück! 🔥", "Du stickst seit {n} Tagen. Halte die Serie heute am Leben."], o: ["{n} neue Kits diesen Monat", "Frische Designs sind da — schau sie dir an."] },
  nl: { a: ["Verlies je reeks van {n} dagen niet!", "Een paar steken voor middernacht houden hem in leven."], u: ["Je patroon {name} staat klaar", "Open het in de app en zet de eerste steek."], n: ["Nog maar {left} steken!", "{name} is {pct}% klaar — deze week kun je het afmaken."], k: ["Nieuw van {brand}: {name}", "Net gepubliceerd — neem een kijkje."], t: ["Je Plus-proefperiode eindigt over {d} dagen", "Blijf synchroniseren op al je apparaten — ga door met Patternly Plus."], l: ["Je Plus is afgelopen", "Je projecten zijn veilig. Abonneer opnieuw om te blijven synchroniseren."], y: ["Deze week: {n} steken", "In {k} project(en). Mooi werk — tot volgende week!"], r: ["{n} dagen op rij! 🔥", "Je borduurt al {n} dagen achter elkaar. Houd de reeks vandaag vol."], o: ["{n} nieuwe kits deze maand", "Nieuwe ontwerpen zijn binnen — kijk eens."] },
  ru: { a: ["Не потеряйте серию из {n} дн.!", "Несколько стежков до полуночи \u2014 и она продолжится."], u: ["Схема {name} готова", "Откройте её в приложении и сделайте первый стежок."], n: ["Осталось всего {left} стежков!", "{name} готова на {pct}% — можно закончить на этой неделе."], k: ["Новинка от {brand}: {name}", "Только что опубликовано — взгляните."], t: ["Пробный период Plus закончится через {d} дн.", "Сохраните синхронизацию на всех устройствах — продолжите с Patternly Plus."], l: ["Подписка Plus закончилась", "Ваши проекты в сохранности. Оформите подписку снова, чтобы продолжить синхронизацию."], y: ["За неделю: {n} стежков", "В {k} проект(ах). Отличная работа — до следующей недели!"], r: ["{n} дней подряд! 🔥", "Вы вышиваете уже {n} дней подряд. Не прерывайте серию сегодня."], o: ["{n} новых наборов в этом месяце", "Свежие дизайны уже здесь — посмотрите."] },
  uk: { a: ["Не втратьте серію з {n} дн.!", "Кілька стібків до півночі \u2014 і вона триватиме."], u: ["Схема {name} готова", "Відкрийте її в застосунку й зробіть перший стібок."], n: ["Лишилося всього {left} стібків!", "{name} готова на {pct}% — можна завершити цього тижня."], k: ["Новинка від {brand}: {name}", "Щойно опубліковано — погляньте."], t: ["Пробний період Plus закінчиться через {d} дн.", "Збережіть синхронізацію на всіх пристроях — продовжте з Patternly Plus."], l: ["Підписка Plus закінчилася", "Ваші проєкти в безпеці. Оформіть підписку знову, щоб продовжити синхронізацію."], y: ["За тиждень: {n} стібків", "У {k} проєкт(ах). Чудова робота — до наступного тижня!"], r: ["{n} днів поспіль! 🔥", "Ви вишиваєте вже {n} днів поспіль. Не переривайте серію сьогодні."], o: ["{n} нових наборів цього місяця", "Свіжі дизайни вже тут — погляньте."] },
  es: { a: ["\u00a1No pierdas tu racha de {n} d\u00edas!", "Unas puntadas antes de medianoche la mantienen viva."], u: ["Tu gráfico {name} está listo", "Ábrelo en la app y da la primera puntada."], n: ["¡Solo quedan {left} puntadas!", "{name} va por el {pct}% — puedes terminarlo esta semana."], k: ["Novedad de {brand}: {name}", "Recién publicado — échale un vistazo."], t: ["Tu prueba de Plus termina en {d} días", "Sigue sincronizando en todos tus dispositivos — continúa con Patternly Plus."], l: ["Tu Plus ha terminado", "Tus proyectos están a salvo. Vuelve a suscribirte para seguir sincronizando."], y: ["Esta semana: {n} puntadas", "En {k} proyecto(s). Buen trabajo — ¡hasta la semana que viene!"], r: ["¡{n} días seguidos! 🔥", "Llevas {n} días bordando. Mantén la racha hoy."], o: ["{n} kits nuevos este mes", "Acaban de llegar diseños nuevos — míralos."] },
  it: { a: ["Non perdere la tua serie di {n} giorni!", "Qualche punto prima di mezzanotte la tiene viva."], u: ["Il tuo schema {name} è pronto", "Aprilo nell’app e fai il primo punto."], n: ["Solo {left} punti rimasti!", "{name} è al {pct}% — puoi finirlo questa settimana."], k: ["Novità da {brand}: {name}", "Appena pubblicato — dai un’occhiata."], t: ["La tua prova Plus finisce tra {d} giorni", "Continua a sincronizzare su tutti i dispositivi — prosegui con Patternly Plus."], l: ["Il tuo Plus è terminato", "I tuoi progetti sono al sicuro. Riabbonati per continuare a sincronizzare."], y: ["Questa settimana: {n} punti", "Su {k} progetto/i. Ottimo lavoro — alla prossima settimana!"], r: ["{n} giorni di fila! 🔥", "Ricami da {n} giorni consecutivi. Mantieni la serie oggi."], o: ["{n} nuovi kit questo mese", "Nuovi design appena arrivati — dai un’occhiata."] }
};
function pushAutoText(lang, kind, vars) {
  const k2 = { unopened: "u", nearly: "n", newkit: "k", trial: "t", lapsed: "l", summary: "y", streak: "r", monthly: "o", atrisk: "a" }[kind];
  if (k2) { const T2 = PUSH_AUTO_T2[lang] || PUSH_AUTO_T2.en; const fill = s => s.replace(/\{(\w+)\}/g, (m, v) => vars[v] != null ? String(vars[v]) : m); return { title: fill(T2[k2][0]), body: fill(T2[k2][1]), shop: kind === "newkit" || kind === "monthly" }; }
  if (kind === "weekly") {
    const P = PUSH_WEEKLY[lang] || PUSH_WEEKLY.en; const i = ((vars.i | 0) % P.length + P.length) % P.length;
    return { title: P[i][0], body: P[i][1], shop: P[i][2] === "s" };
  }
  const T = PUSH_AUTO_T[lang] || PUSH_AUTO_T.en;
  const k = { milestone: "m", finished: "f", first: "s", inactive: "i", winback: "w" }[kind];
  const fill = s => s.replace(/\{(\w+)\}/g, (m, v) => vars[v] != null ? String(vars[v]) : m);
  return { title: fill(T[k][0]), body: fill(T[k][1]) };
}
const qh = (v, d) => (Number.isFinite(+v) && v !== null && v !== "" && +v >= 0 && +v <= 23) ? Math.floor(+v) : d;
async function pushAutoCfg(env) {
  let c = null; try { c = JSON.parse((await env.ENTITLEMENTS.get("pushauto:cfg")) || "null"); } catch (e) {}
  const d = PUSH_AUTO_DEFAULT;
  if (!c) return JSON.parse(JSON.stringify(d));
  return { milestones: c.milestones !== false, finished: c.finished !== false, first: c.first !== false,
    inactive: { on: c.inactive ? !!c.inactive.on : d.inactive.on, days: Math.min(60, Math.max(2, +(c.inactive && c.inactive.days) || d.inactive.days)) },
    winback: { on: c.winback ? !!c.winback.on : d.winback.on, weeks: Math.min(26, Math.max(1, +(c.winback && c.winback.weeks) || d.winback.weeks)) },
    weekly: { on: c.weekly ? !!c.weekly.on : d.weekly.on, days: Math.min(60, Math.max(3, +(c.weekly && c.weekly.days) || d.weekly.days)) },
    unopened: { on: c.unopened ? !!c.unopened.on : d.unopened.on, days: Math.min(60, Math.max(1, +(c.unopened && c.unopened.days) || d.unopened.days)) },
    nearly: { on: c.nearly ? !!c.nearly.on : d.nearly.on, days: Math.min(30, Math.max(1, +(c.nearly && c.nearly.days) || d.nearly.days)) },
    newkit: { on: c.newkit ? !!c.newkit.on : d.newkit.on }, plus: { on: c.plus ? !!c.plus.on : d.plus.on }, summary: { on: c.summary ? !!c.summary.on : d.summary.on }, streak: { on: c.streak ? !!c.streak.on : d.streak.on },
    atrisk: { on: c.atrisk ? !!c.atrisk.on : d.atrisk.on, min: Math.min(365, Math.max(2, +(c.atrisk && c.atrisk.min) || d.atrisk.min)) },
    monthly: { on: c.monthly ? !!c.monthly.on : d.monthly.on, min: Math.min(20, Math.max(1, +(c.monthly && c.monthly.min) || d.monthly.min)) },
    cap_days: Math.min(30, Math.max(0, +c.cap_days >= 0 ? +c.cap_days : d.cap_days)),
    quiet: { from: qh(c.quiet && c.quiet.from, d.quiet.from), to: qh(c.quiet && c.quiet.to, d.quiet.to) },
    shop_url: /^https:\/\//.test(c.shop_url || "") ? String(c.shop_url).slice(0, 300) : d.shop_url };
}
function pushQuietNow(cfg, tz) {
  if (cfg.quiet.from === cfg.quiet.to) return false;
  let h;
  try { h = +new Intl.DateTimeFormat("en-GB", { hour: "numeric", hour12: false, timeZone: tz || "Europe/London" }).format(new Date()); } catch (e) { h = new Date().getUTCHours(); }
  if (!Number.isFinite(h)) h = new Date().getUTCHours();
  const f = cfg.quiet.from, t = cfg.quiet.to;
  return f < t ? (h >= f && h < t) : (h >= f || h < t);
}
async function pushDevicesForCid(env, cid) {
  const out = [];
  const listed = await env.ENTITLEMENTS.list({ prefix: "pushcid:" + cid + ":", limit: 50 });
  for (const k of listed.keys) {
    const dk = await env.ENTITLEMENTS.get(k.name);
    let d = null; if (dk) { try { d = JSON.parse((await env.ENTITLEMENTS.get(dk)) || "null"); } catch (e) {} }
    if (!d || String(d.cid || "") !== String(cid)) { try { await env.ENTITLEMENTS.delete(k.name); } catch (e) {} continue; }
    out.push({ key: dk, ...d });
  }
  return out;
}
async function pushAutoStat(env, kind, n) {
  const day = new Date().toISOString().slice(0, 10), key = "pushauto:stats:" + day;
  let s = null; try { s = JSON.parse((await env.ENTITLEMENTS.get(key)) || "null"); } catch (e) {}
  s = s || {}; s[kind] = (s[kind] || 0) + n;
  await env.ENTITLEMENTS.put(key, JSON.stringify(s), { expirationTtl: 40 * 86400 });
}
// Deliver one automatic message to a customer (all their devices, each in its
// own language), or queue it if they are in quiet hours. Returns sent count.
async function pushAutoDeliver(env, cfg, cid, kind, vars, url, opts) {
  const devs = await pushDevicesForCid(env, cid);
  if (!devs.length) return 0;
  const tz = devs[0].tz || "";
  if (!(opts && opts.fromQueue) && pushQuietNow(cfg, tz)) {
    await env.ENTITLEMENTS.put("pushauto:pending:" + cid, JSON.stringify({ kind, vars, url, ts: Date.now() }), { expirationTtl: 36 * 3600 });
    return 0;
  }
  let sent = 0;
  const results = await Promise.all(devs.map(d => { const t = pushAutoText(d.lang || "en", kind, vars); return pushSendOne(env, d, { title: t.title, body: t.body, url: t.shop ? cfg.shop_url : url }); }));
  for (let i = 0; i < results.length; i++) { if (results[i].ok) sent++; else if (results[i].gone) { try { await env.ENTITLEMENTS.delete(devs[i].key); } catch (e) {} } }
  if (sent) await pushAutoStat(env, kind, 1);
  return sent;
}
async function pushAutoUser(env, cid) { let u = null; try { u = JSON.parse((await env.ENTITLEMENTS.get("pushauto:u:" + cid)) || "null"); } catch (e) {} return u || { last: 0, sent: {} }; }
async function pushAutoUserSave(env, cid, u) { await env.ENTITLEMENTS.put("pushauto:u:" + cid, JSON.stringify(u), { expirationTtl: 400 * 86400 }); }
async function kitTitleFor(env, sku) {
  let map = null; try { map = JSON.parse((await env.ENTITLEMENTS.get("pushauto:titles")) || "null"); } catch (e) {}
  if (!map) {
    map = {};
    try { for (const k of (await partnerManifestRaw(env))) if (k && k.sku && k.title) map[String(k.sku).toUpperCase()] = String(k.title); } catch (e) {}
    try { const kits = await buildCatalogue(env); if (kits) for (const k of kits) if (k && k.sku && k.title) map[String(k.sku).toUpperCase()] = String(k.title); } catch (e) {}
    try { await env.ENTITLEMENTS.put("pushauto:titles", JSON.stringify(map), { expirationTtl: 6 * 3600 }); } catch (e) {}
  }
  return map[String(sku || "").toUpperCase()] || "";
}
// Called (via waitUntil) after a progress record is saved. Never throws.
async function pushAutoOnProgress(env, cid, id, rec, nameHint) {
  try {
    if (!env.ENTITLEMENTS || !cid) return;
    const total = rec.total | 0, done = rec.done | 0;
    if (total <= 0) return;
    const pct = Math.min(100, Math.floor(done * 100 / total));
    const cfg = await pushAutoCfg(env);
    const u = await pushAutoUser(env, cid);
    const sent = u.sent || (u.sent = {});
    const base = String(id);
    // v100: activity days + streak (only when stitches were added since last sync of this project)
    let streakMsg = 0;
    if (done > (sent[base + ":done"] | 0)) {
      const day = new Date(Date.now()).toISOString().slice(0, 10);
      const act = Array.isArray(u.act) ? u.act : (u.act = []);
      if (act[act.length - 1] !== day) { act.push(day); if (act.length > 60) act.splice(0, act.length - 60); }
      let st = 1; for (let i = act.length - 1; i > 0; i--) { const a = Date.parse(act[i]), b = Date.parse(act[i - 1]); if (a - b === 86400000) st++; else break; }
      u.streak = st; u.best = Math.max(u.best | 0, st);
      if (cfg.streak && [3, 7, 14, 30, 60].includes(st) && sent["streak:" + st] !== act[act.length - 1]) { sent["streak:" + st] = act[act.length - 1]; streakMsg = st; }
    }
    sent[base + ":done"] = done;
    // First sight of this project: baseline every milestone already passed.
    if (!sent[base + ":seen"]) {
      sent[base + ":seen"] = Date.now();
      for (const m of [25, 50, 75, 100]) if (pct >= m) sent[base + ":m" + m] = Date.now();
      if (pct > 0) sent[base + ":first"] = Date.now();
      await pushAutoUserSave(env, cid, u);
      return;
    }
    const capMs = cfg.cap_days * 86400000;
    const capped = u.last && (Date.now() - u.last) < capMs;
    let kind = null, m = 0;
    if (pct >= 100 && !sent[base + ":m100"]) { kind = cfg.finished ? "finished" : null; m = 100; }
    else { for (const mm of [75, 50, 25]) { if (pct >= mm && !sent[base + ":m" + mm]) { kind = cfg.milestones ? "milestone" : null; m = mm; break; } } }
    if (!m && pct > 0 && pct < 10 && !sent[base + ":first"] && done >= 20) { kind = cfg.first ? "first" : null; m = -1; }
    if (m === 100) for (const mm of [25, 50, 75, 100]) sent[base + ":m" + mm] = Date.now();
    else if (m > 0) for (const mm of [25, 50, 75]) if (mm <= m) sent[base + ":m" + mm] = Date.now();
    else if (m === -1) sent[base + ":first"] = Date.now();
    sent[base + ":pct"] = pct;
    if (kind && !capped) {
      const name = nameHint || (await kitTitleFor(env, id)) || (/^[A-Z0-9_-]{1,12}$/.test(base) ? base : "your project");
      const n = await pushAutoDeliver(env, cfg, cid, kind, { pct: m > 0 ? m : pct, name }, kind === "finished" ? cfg.shop_url : "#tracker");
      if (n || await env.ENTITLEMENTS.get("pushauto:pending:" + cid)) u.last = Date.now();
    } else if (streakMsg && !capped) {
      const n = await pushAutoDeliver(env, cfg, cid, "streak", { n: streakMsg }, "#tracker");
      if (n || await env.ENTITLEMENTS.get("pushauto:pending:" + cid)) u.last = Date.now();
    }
    await pushAutoUserSave(env, cid, u);
  } catch (e) { try { console.warn("pushAuto progress hook:", e.message); } catch (_) {} }
}
// Hourly job: flush the quiet-hours queue, then advance the rolling scan for
// inactive projects / win-back. Bounded work per call.
// v102: the run is called through the Shopify App Proxy, which gives up after 60 s (504) —
// every scheduled run hit that. Records are now read in parallel, and each scan stops at a
// time budget. v103: each scan gets its own slice of the budget (pending + progress scan to
// 20 s, weekly scan to 30 s, streak-at-risk to 40 s) and always moves its cursor on, so a slow
// batch can never block the run: what a stopped scan skipped comes round on its next pass.
const PUSH_AUTO_BUDGET_MS = 40000;
async function kvJsonMany(env, names) {
  const out = new Array(names.length);
  for (let i = 0; i < names.length; i += 50) {
    const part = await Promise.all(names.slice(i, i + 50).map(n => env.ENTITLEMENTS.get(n).then(v => { try { return JSON.parse(v || "null"); } catch (e) { return null; } }, () => null)));
    part.forEach((v, j) => out[i + j] = v);
  }
  return out;
}
async function pushAutoRun(env) {
  const t0 = Date.now(), late = (ms) => Date.now() - t0 > (ms || PUSH_AUTO_BUDGET_MS);
  const cfg = await pushAutoCfg(env);
  const out = { queued_sent: 0, inactive: 0, winback: 0, scanned: 0 };
  // 1. pending queue
  const pend = await env.ENTITLEMENTS.list({ prefix: "pushauto:pending:", limit: 200 });
  const pendVals = await kvJsonMany(env, pend.keys.map(k => k.name));
  for (let pi = 0; pi < pend.keys.length; pi++) {
    if (late(15000)) { out.partial = true; break; }
    const k = pend.keys[pi], cid = k.name.slice("pushauto:pending:".length);
    const p = pendVals[pi];
    if (!p) { await env.ENTITLEMENTS.delete(k.name); continue; }
    const devs = await pushDevicesForCid(env, cid);
    if (!devs.length) { await env.ENTITLEMENTS.delete(k.name); continue; }
    if (pushQuietNow(cfg, devs[0].tz || "")) continue;
    const n = await pushAutoDeliver(env, cfg, cid, p.kind, p.vars, p.url, { fromQueue: true });
    out.queued_sent += n; await env.ENTITLEMENTS.delete(k.name);
  }
  // 2. rolling scan of progress records (inactive / win-back)
  // v100: catalogue diff (every 6 h) → recent new kits; first run only baselines
  let newKits = [];
  try {
    let cat = null; try { cat = JSON.parse((await env.ENTITLEMENTS.get("pushauto:cat")) || "null"); } catch (e) {}
    let nk = null; try { nk = JSON.parse((await env.ENTITLEMENTS.get("pushauto:newkits")) || "null"); } catch (e) {}
    nk = Array.isArray(nk) ? nk.filter(k => Date.now() - k.ts < 30 * 86400000) : [];
    if (!cat || Date.now() - cat.ts > 6 * 3600000) {
      await kitTitleFor(env, "__refresh__");   // ensures the 6 h title cache exists
      let map = {}; try { map = JSON.parse((await env.ENTITLEMENTS.get("pushauto:titles")) || "{}"); } catch (e) {}
      const skus = Object.keys(map);
      if (cat && Array.isArray(cat.skus)) {
        const old = new Set(cat.skus);
        let brands = {}; try { for (const b of (await partnerManifestRaw(env))) if (b && b.sku) brands[String(b.sku).toUpperCase()] = b.brand || ""; } catch (e) {}
        for (const sku of skus) if (!old.has(sku) && !nk.find(k => k.sku === sku)) nk.push({ sku, title: map[sku], prefix: sku.includes("-") ? sku.split("-")[0] : "LUCA", brand: brands[sku] || "Luca-S", ts: Date.now() });
      }
      await env.ENTITLEMENTS.put("pushauto:cat", JSON.stringify({ skus, ts: Date.now() }));
      await env.ENTITLEMENTS.put("pushauto:newkits", JSON.stringify(nk));
    }
    newKits = nk.filter(k => Date.now() - k.ts < 14 * 86400000);
    // monthly "new kits" broadcast: ≥ min new SKUs in 30 days, at most once per 30 days
    if (cfg.monthly.on && nk.length >= cfg.monthly.min) {
      let last = null; try { last = JSON.parse((await env.ENTITLEMENTS.get("pushauto:monthly")) || "null"); } catch (e) {}
      if (!last || Date.now() - last.ts > 30 * 86400000) {
        const i18n = {}; for (const l of PUSH_LANGS) { const t = pushAutoText(l, "monthly", { n: nk.length }); i18n[l] = { title: t.title, body: t.body }; }
        const en = i18n.en; const job = { id: randToken(9), created: Date.now(), by: "auto", msg: { title: en.title, body: en.body, url: cfg.shop_url, i18n }, audience: { platform: "all", lang: "all", plus: "all" }, test: false, cursor: null, scanned: 0, sent: 0, failed: 0, pruned: 0, errors: [], done: false };
        await pushJobRun(env, job);
        await env.ENTITLEMENTS.put("pushauto:monthly", JSON.stringify({ ts: Date.now(), n: nk.length, job: job.id }));
        await env.ENTITLEMENTS.put("pushauto:runjob", job.id);   // continued below on later runs
        out.monthly = job.sent;
      }
    }
    const rj = await env.ENTITLEMENTS.get("pushauto:runjob");
    if (rj) { let job = null; try { job = JSON.parse((await env.ENTITLEMENTS.get("pushjob:" + rj)) || "null"); } catch (e) {} if (job && !job.done) { await pushJobRun(env, job); out.monthly = (out.monthly || 0) + job.sent; } else await env.ENTITLEMENTS.delete("pushauto:runjob"); }
  } catch (e) { try { console.warn("pushAuto catalogue:", e.message); } catch (_) {} }
  if (cfg.inactive.on || cfg.winback.on || cfg.nearly.on || cfg.newkit.on || cfg.summary.on) {
    let st = null; try { st = JSON.parse((await env.ENTITLEMENTS.get("pushauto:scan")) || "null"); } catch (e) {}
    st = st || { cursor: null };
    const listed = await env.ENTITLEMENTS.list({ prefix: "prog:", limit: 100, cursor: st.cursor || undefined });
    const byCid = {}, progVals = await kvJsonMany(env, listed.keys.map(k => k.name));
    let stopped = false;
    for (let ki = 0; ki < listed.keys.length; ki++) {
      const k = listed.keys[ki], parts = k.name.split(":"); if (parts.length < 3) continue;
      const cid = parts.slice(1, -1).join(":"), sku = parts[parts.length - 1];
      const r = progVals[ki];
      if (!r || !(r.total | 0)) continue;
      (byCid[cid] = byCid[cid] || []).push({ sku, pct: Math.min(100, Math.floor((r.done | 0) * 100 / (r.total | 0))), ts: +r.ts || 0, done: r.done | 0, total: r.total | 0 });
    }
    out.scanned = listed.keys.length;
    const now = Date.now();
    for (const cid of Object.keys(byCid)) {
      if (late(20000)) { stopped = true; out.partial = true; break; }
      const u = await pushAutoUser(env, cid); const sent = u.sent || (u.sent = {});
      if (u.last && now - u.last < cfg.cap_days * 86400000) continue;
      const projs = byCid[cid];
      const open = projs.filter(p => p.pct > 0 && p.pct < 100).sort((a, b) => b.ts - a.ts);
      let did = false;
      // v100: weekly summary — Sunday from 17:00 local, once per week, real numbers only
      if (cfg.summary.on) {
        const devs = await pushDevicesForCid(env, cid);
        if (devs.length) {
          const tz = devs[0].tz || "Europe/London";
          let wd = 0, hh = 12; try { const f = new Intl.DateTimeFormat("en-GB", { weekday: "short", hour: "numeric", hour12: false, timeZone: tz }).formatToParts(new Date()); wd = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf((f.find(x => x.type === "weekday") || {}).value); hh = +(f.find(x => x.type === "hour") || {}).value; } catch (e) {}
          const weekId = Math.floor((now + 3 * 86400000) / (7 * 86400000));   // week index (Sunday-based enough for once-a-week)
          if (wd === 0 && hh >= 17 && u.sumwk !== weekId) {
            const total = projs.reduce((a, p) => a + (p.done | 0), 0);
            const touched = projs.filter(p => now - p.ts < 7 * 86400000).length;
            if (u.snap && total > u.snap.total && touched) {
              const n = await pushAutoDeliver(env, cfg, cid, "summary", { n: (total - u.snap.total).toLocaleString("en-GB"), k: touched }, "#tracker");
              if (n || await env.ENTITLEMENTS.get("pushauto:pending:" + cid)) { u.last = now; out.summary = (out.summary || 0) + n; did = true; }
            }
            u.snap = { ts: now, total }; u.sumwk = weekId; await pushAutoUserSave(env, cid, u);
            if (did) continue;
          }
        }
      }
      // v100: nearly there — 90 %+ and idle N days, once per project
      if (!did && cfg.nearly.on) {
        const p = open.find(x => x.pct >= 90 && now - x.ts > cfg.nearly.days * 86400000 && !sent[x.sku + ":near"]);
        if (p) { const name = (await kitTitleFor(env, p.sku)) || p.sku; const n = await pushAutoDeliver(env, cfg, cid, "nearly", { left: Math.max(1, p.total - p.done).toLocaleString("en-GB"), pct: p.pct, name }, "#tracker"); sent[p.sku + ":near"] = now; if (n || await env.ENTITLEMENTS.get("pushauto:pending:" + cid)) { u.last = now; out.nearly = (out.nearly || 0) + n; } did = true; }
      }
      // v100: new kit from a brand this person has stitched (last 14 days of catalogue additions)
      if (!did && cfg.newkit.on && newKits.length) {
        const prefixes = new Set(projs.map(p => p.sku.includes("-") ? p.sku.split("-")[0] : "LUCA"));
        const nk = newKits.find(k => prefixes.has(k.prefix) && !sent["newkit:" + k.sku]);
        if (nk) { const n = await pushAutoDeliver(env, cfg, cid, "newkit", { brand: nk.brand, name: nk.title }, cfg.shop_url); sent["newkit:" + nk.sku] = now; if (n || await env.ENTITLEMENTS.get("pushauto:pending:" + cid)) { u.last = now; out.newkit = (out.newkit || 0) + n; } did = true; }
      }
      if (cfg.inactive.on && open.length) {
        const p = open[0], idle = now - p.ts;
        if (idle > cfg.inactive.days * 86400000 && (!sent[p.sku + ":inactive"] || now - sent[p.sku + ":inactive"] > cfg.inactive.days * 86400000)) {
          const name = (await kitTitleFor(env, p.sku)) || p.sku;
          const n = await pushAutoDeliver(env, cfg, cid, "inactive", { pct: p.pct, name }, "#tracker");
          sent[p.sku + ":inactive"] = now; if (n || await env.ENTITLEMENTS.get("pushauto:pending:" + cid)) { u.last = now; out.inactive += n; } did = true;
        }
      }
      if (!did && cfg.winback.on && !open.length && projs.length) {
        const last = Math.max(...projs.map(p => p.ts));
        if (now - last > cfg.winback.weeks * 7 * 86400000 && (!sent["winback"] || now - sent["winback"] > cfg.winback.weeks * 7 * 86400000)) {
          const n = await pushAutoDeliver(env, cfg, cid, "winback", {}, cfg.shop_url);
          sent["winback"] = now; if (n || await env.ENTITLEMENTS.get("pushauto:pending:" + cid)) { u.last = now; out.winback += n; } did = true;
        }
      }
      if (did) await pushAutoUserSave(env, cid, u);
    }
    st.cursor = listed.list_complete ? null : listed.cursor; st.last = now; if (stopped) st.stopped = now;
    await env.ENTITLEMENTS.put("pushauto:scan", JSON.stringify(st));
  }
  // 3. weekly touch: anyone (with or without projects) silent for weekly.days
  out.weekly = 0;
  if ((cfg.weekly.on || cfg.unopened.on || cfg.plus.on) && !late(28000)) {
    let ws = null; try { ws = JSON.parse((await env.ENTITLEMENTS.get("pushauto:wscan")) || "null"); } catch (e) {}
    ws = ws || { cursor: null };
    const listed = await env.ENTITLEMENTS.list({ prefix: "push:", limit: 120, cursor: ws.cursor || undefined });
    const now = Date.now(), gap = cfg.weekly.days * 86400000, seenCid = new Set(), devVals = await kvJsonMany(env, listed.keys.map(k => k.name));
    let wstopped = false;
    for (let ki = 0; ki < listed.keys.length; ki++) {
      if (late(30000)) { wstopped = true; out.partial = true; break; }
      const k = listed.keys[ki], d = devVals[ki];
      if (!d || !d.token) continue;
      const sid = d.cid ? String(d.cid) : ("anon:" + k.name.slice(-24));
      if (seenCid.has(sid)) continue; seenCid.add(sid);
      const u = await pushAutoUser(env, sid);
      // v100: per-customer checks that need no project — kit bought but never opened; Plus trial / lapsed
      if (d.cid && !(u.last && now - u.last < cfg.cap_days * 86400000)) {
        let didc = false;
        if (cfg.plus.on) {
          try {
            const tr = JSON.parse((await env.ENTITLEMENTS.get("trial:" + d.cid)) || "null");
            if (tr && tr.endsAt) { const left = Math.ceil((tr.endsAt - now) / 86400000); if (left >= 1 && left <= 2 && !u.sent["trialend"]) { const n = await pushAutoDeliver(env, cfg, sid, "trial", { d: left }, "#pricing"); u.sent["trialend"] = now; if (n) { u.last = now; out.plus = (out.plus || 0) + n; } didc = true; } }
            if (!didc) { const ia = JSON.parse((await env.ENTITLEMENTS.get("plusiap:" + d.cid)) || "null"); if (ia && ia.active === false && ia.expiresMs && now - ia.expiresMs > 3 * 86400000 && now - ia.expiresMs < 10 * 86400000 && u.sent["lapsed"] !== ia.expiresMs) { const n = await pushAutoDeliver(env, cfg, sid, "lapsed", {}, "#pricing"); u.sent["lapsed"] = ia.expiresMs; if (n) { u.last = now; out.plus = (out.plus || 0) + n; } didc = true; } }
          } catch (e) {}
        }
        if (!didc && cfg.unopened.on && (!u.ownts || now - u.ownts > 86400000)) {
          try {
            const owned = await ownedSkus(d.cid, env); u.ownts = now;
            if (owned && owned.size) {
              const first = u.ownfirst || (u.ownfirst = {});
              const have = new Set((await env.ENTITLEMENTS.list({ prefix: "prog:" + d.cid + ":", limit: 500 })).keys.map(k => k.name.split(":").pop()));
              for (const sku of owned) if (!have.has(sku) && !first[sku]) first[sku] = now;
              const due = [...owned].find(sku => !have.has(sku) && first[sku] && now - first[sku] > cfg.unopened.days * 86400000 && !u.sent["unopened:" + sku]);
              if (due) { const name = (await kitTitleFor(env, due)) || due; const n = await pushAutoDeliver(env, cfg, sid, "unopened", { name }, "#tracker"); u.sent["unopened:" + due] = now; if (n) { u.last = now; out.unopened = (out.unopened || 0) + n; } didc = true; }
            }
          } catch (e) {}
        }
        if (didc) { await pushAutoUserSave(env, sid, u); continue; }
        if (u.ownts === now) await pushAutoUserSave(env, sid, u);
      }
      if (!cfg.weekly.on) continue;
      const since = Math.max(u.last || 0, d.ts || 0);
      if (now - since < gap) continue;
      if (await env.ENTITLEMENTS.get("pushauto:pending:" + sid)) continue;
      const idx = (u.wk | 0);
      let n = 0;
      if (d.cid) n = await pushAutoDeliver(env, cfg, sid, "weekly", { i: idx }, "#tracker");
      else { if (pushQuietNow(cfg, d.tz || "")) continue; const t = pushAutoText(d.lang || "en", "weekly", { i: idx }); const r = await pushSendOne(env, { key: k.name, ...d }, { title: t.title, body: t.body, url: t.shop ? cfg.shop_url : "#tracker" }); if (r.ok) { n = 1; await pushAutoStat(env, "weekly", 1); } else if (r.gone) { try { await env.ENTITLEMENTS.delete(k.name); } catch (e) {} } }
      if (n || await env.ENTITLEMENTS.get("pushauto:pending:" + sid)) { u.last = now; u.wk = idx + 1; await pushAutoUserSave(env, sid, u); out.weekly += n; }
    }
    ws.cursor = listed.list_complete ? null : listed.cursor; ws.last = now; if (wstopped) ws.stopped = now;
    await env.ENTITLEMENTS.put("pushauto:wscan", JSON.stringify(ws));
  }
  // 4. v101: streak at risk — streak ≥ min, nothing stitched today (their time),
  // evening window 19:00–21:59 local. Deliberately ignores the cap (it is the
  // one time-critical message), still once per day per person.
  out.atrisk = 0;
  if (cfg.atrisk.on && !late()) {
    let as = null; try { as = JSON.parse((await env.ENTITLEMENTS.get("pushauto:ascan")) || "null"); } catch (e) {}
    as = as || { cursor: null };
    const listed = await env.ENTITLEMENTS.list({ prefix: "pushauto:u:", limit: 300, cursor: as.cursor || undefined });
    const uVals = await kvJsonMany(env, listed.keys.map(k => k.name));
    let astopped = false;
    for (let ki = 0; ki < listed.keys.length; ki++) {
      if (late()) { astopped = true; out.partial = true; break; }
      const k = listed.keys[ki], cid = k.name.slice("pushauto:u:".length); if (cid.startsWith("anon:")) continue;
      const u = uVals[ki];
      if (!u || (u.streak | 0) < cfg.atrisk.min || !Array.isArray(u.act) || !u.act.length) continue;
      const devs = await pushDevicesForCid(env, cid); if (!devs.length) continue;
      const tz = devs[0].tz || "Europe/London";
      let hh = 12, today = new Date(Date.now()).toISOString().slice(0, 10);
      try { const f = new Intl.DateTimeFormat("en-CA", { hour: "numeric", hour12: false, year: "numeric", month: "2-digit", day: "2-digit", timeZone: tz }).formatToParts(new Date(Date.now())); const g = t => (f.find(x => x.type === t) || {}).value; hh = +g("hour"); today = g("year") + "-" + g("month") + "-" + g("day"); } catch (e) {}
      if (!(hh >= 19 && hh <= 21)) continue;
      const lastAct = u.act[u.act.length - 1];
      if (lastAct >= today) continue;                                  // already stitched today
      const yday = new Date(Date.parse(today) - 86400000).toISOString().slice(0, 10);
      if (lastAct !== yday) continue;                                  // streak already broken — nothing to save
      if (u.atrisk === today) continue;
      let sent = 0;
      const results = await Promise.all(devs.map(d => { const t = pushAutoText(d.lang || "en", "atrisk", { n: u.streak | 0 }); return pushSendOne(env, d, { title: t.title, body: t.body, url: "#tracker" }); }));
      for (let i = 0; i < results.length; i++) { if (results[i].ok) sent++; else if (results[i].gone) { try { await env.ENTITLEMENTS.delete(devs[i].key); } catch (e) {} } }
      u.atrisk = today; await pushAutoUserSave(env, cid, u);
      if (sent) { out.atrisk += 1; await pushAutoStat(env, "atrisk", 1); }
    }
    as.cursor = listed.list_complete ? null : listed.cursor; as.last = Date.now(); if (astopped) as.stopped = as.last;
    await env.ENTITLEMENTS.put("pushauto:ascan", JSON.stringify(as));
  }
  out.ms = Date.now() - t0;
  await env.ENTITLEMENTS.put("pushauto:lastrun", JSON.stringify({ ts: Date.now(), ...out }));
  return out;
}

async function handlePartnerApi(request, url, env, context) {
  const sub = url.pathname.slice(url.pathname.indexOf("/partner/") + "/partner/".length).replace(/\/+$/, "");

  // v79: partner application form (public — the /brands landing page posts
  // here). No email is sent anywhere: applications are stored in the PARTNERS
  // KV under "app:" keys and read in the admin hub's Brands tab. Brand records
  // there are keyed "PK-..." and applications carry no prefix field, so the
  // two can never be confused (admin/brands skips records without a prefix).
  // Guards: a hidden honeypot field, length caps, and a hard cap on stored
  // applications so the namespace can't be flooded.
  if (sub === "apply" && request.method === "POST") {
    if (!env.PARTNERS) return partnerJson(503, { ok:false, error:"not available right now" });
    let body = null; try { body = await request.json(); } catch (e) {}
    if (!body) return partnerJson(400, { ok:false, error:"bad request" });
    // Honeypot: real people never see this field. Bots that fill it get a
    // success response and nothing is stored.
    if (String(body.company || "").trim()) return partnerJson(200, { ok:true });
    const brand = String(body.brand || "").trim().slice(0, 80);
    const email = String(body.email || "").trim().slice(0, 120);
    // v104: keep the website only as a plain http(s) link ("brand.com" -> https://brand.com),
    // so nothing like javascript: can be stored and later clicked in the Studio.
    let website = String(body.website || "").trim().slice(0, 200);
    if (website) {
      try {
        const wu = new URL(/^[a-z][a-z0-9+.-]*:/i.test(website) ? website : "https://" + website.replace(/^\/+/, ""));
        website = (wu.protocol === "https:" || wu.protocol === "http:") ? wu.href.slice(0, 200) : "";
      } catch (e) { website = ""; }
    }
    const message = String(body.message || "").trim().slice(0, 1200);
    if (brand.length < 2) return partnerJson(400, { ok:false, error:"Tell us your brand name." });
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return partnerJson(400, { ok:false, error:"Enter a valid email address." });
    try {
      const existing = await env.PARTNERS.list({ prefix: "app:", limit: 250 });
      if (existing.keys.length >= 200) return partnerJson(503, { ok:false, error:"Applications are paused right now — please email us instead." });
    } catch (e) {}
    const id = "app:" + Date.now() + ":" + Math.random().toString(36).slice(2, 8);
    await env.PARTNERS.put(id, JSON.stringify({ brand, email, website, message, ts: Date.now() }));
    return partnerJson(200, { ok:true });
  }

  // v83: single-kit lookup for QR opens. An unlisted partner kit is not in the
  // public kits.json, so the tracker asks for exactly one SKU here when a QR
  // or access-code deep link names a kit it cannot see. This serves only what
  // a listed catalogue entry would have made public anyway (title, cover,
  // brand, buy link, file pointers) - the chart itself stays code-gated.
  if (sub === "kit-info" && request.method === "GET") {
    if (!env.PATTERNS) return partnerJson(503, { ok:false, error:"pattern store not configured" });
    const sku = String(url.searchParams.get("sku") || "").trim().toUpperCase();
    if (!/^[A-Z0-9-]{2,32}$/.test(sku)) return partnerJson(400, { ok:false, error:"bad sku" });
    let kit = null;
    try {
      for (const e of await partnerManifestRaw(env)) {
        if (e && typeof e.sku === "string" && e.sku.toUpperCase() === sku && e.live !== false) {
          kit = { sku: e.sku, title: e.title || "", brand: e.brand || "", image: e.image || "", buy: e.buy || "", url: e.buy || "" };
          if (e.canvasSize) kit.canvasSize = e.canvasSize;
          break;
        }
      }
    } catch (e) {}
    if (!kit) {
      try {
        for (const k of await lucaKitsRaw(env)) {
          if (String(k.sku).toUpperCase() === sku) { kit = { sku: k.sku, title: k.title || "", brand: k.brand || "Luca-S", image: k.image || "", url: k.url || "" }; break; }
        }
      } catch (e) {}
    }
    if (!kit) return partnerJson(200, { ok:true, found:false });
    // Same readiness gate as the catalogue: no chart file, no kit.
    let ptlyKey = "", chart = false;
    try {
      const listed = await env.PATTERNS.list({ prefix: kit.sku + "/", limit: 100 });
      for (const o of listed.objects) {
        const leaf = o.key.slice(kit.sku.length + 1).toLowerCase();
        if (leaf.endsWith(".ptly")) ptlyKey = o.key;
        else if (leaf === "chart.pdf") chart = true;
      }
    } catch (e) {}
    if (!ptlyKey && !chart) return partnerJson(200, { ok:true, found:false });
    if (ptlyKey) { kit.ptly = true; kit.files = { ptly: ptlyKey }; }
    if (await isFreeKit(env, kit.sku)) kit.free = true;   // v133
    return partnerJson(200, { ok:true, found:true, kit });
  }

  // ── v87: staff sign-in (public) ───────────────────────────────────────────
  if (sub === "staff/setup-info" && request.method === "GET") {
    if (!env.PARTNERS) return partnerJson(503, { ok:false, error:"not configured" });
    const tok = String(url.searchParams.get("t") || "").trim();
    let s = null; try { s = JSON.parse((await env.PARTNERS.get("setup:" + await sha256b64(tok))) || "null"); } catch (e) {}
    if (!tok || !s || (s.exp && s.exp < Date.now())) return partnerJson(410, { ok:false, error:"This link has expired or was already used. Ask the owner for a new one." });
    if (s.pkey) {   // v95: partner brand
      let prec = null; try { prec = JSON.parse((await env.PARTNERS.get(s.pkey)) || "null"); } catch (e) {}
      if (!prec) return partnerJson(410, { ok:false, error:"This account no longer exists." });
      return partnerJson(200, { ok:true, name: prec.brand || "", email: prec.email || "", partner: true });
    }
    const rec = await userGet(env, s.uid);
    if (!rec) return partnerJson(410, { ok:false, error:"This account no longer exists." });
    return partnerJson(200, { ok:true, name: rec.name || "", email: rec.email || "" });
  }
  if (sub === "staff/setup" && request.method === "POST") {
    if (!env.PARTNERS) return partnerJson(503, { ok:false, error:"not configured" });
    let body = {}; try { body = await request.json(); } catch (e) {}
    const tok = String(body.token || "").trim();
    const password = String(body.password || "");
    const skey = "setup:" + await sha256b64(tok);
    let s = null; try { s = JSON.parse((await env.PARTNERS.get(skey)) || "null"); } catch (e) {}
    if (!tok || !s || (s.exp && s.exp < Date.now())) return partnerJson(410, { ok:false, error:"This link has expired or was already used. Ask the owner for a new one." });
    if (password.length < PW_MIN) return partnerJson(400, { ok:false, error:"Use at least " + PW_MIN + " characters." });
    if (s.pkey) {   // v95: partner brand
      let prec = null; try { prec = JSON.parse((await env.PARTNERS.get(s.pkey)) || "null"); } catch (e) {}
      if (!prec) return partnerJson(410, { ok:false, error:"This account no longer exists." });
      prec.pw = await pwMake(password);
      await env.PARTNERS.put(s.pkey, JSON.stringify(prec));
      if (prec.email) await env.PARTNERS.put("pemail:" + normEmail(prec.email), s.pkey);
      await env.PARTNERS.delete(skey);
      try { await sessionsRevoke(env, null, s.pkey); } catch (e) {}   // v123: a new password signs every old session out
      return partnerJson(200, { ok:true, email: prec.email || "", partner: true });
    }
    const rec = await userGet(env, s.uid);
    if (!rec) return partnerJson(410, { ok:false, error:"This account no longer exists." });
    rec.pw = await pwMake(password);
    await env.PARTNERS.put("user:" + s.uid, JSON.stringify(rec));
    await env.PARTNERS.delete(skey);
    try { await sessionsRevoke(env, s.uid); } catch (e) {}            // v123: a new password signs every old session out
    return partnerJson(200, { ok:true, email: rec.email || "" });
  }
  if (sub === "staff/login" && request.method === "POST") {
    if (!env.PARTNERS) return partnerJson(503, { ok:false, error:"not configured" });
    let body = {}; try { body = await request.json(); } catch (e) {}
    const email = normEmail(body.email), password = String(body.password || "");
    const bad = () => partnerJson(401, { ok:false, error:"That email and password don\u2019t match." });
    if (!emailOk(email) || !password) return bad();
    // Rate limit: 10 failed tries per email per 15 minutes.
    const lkey = "ulock:" + email;
    let lock = null; try { lock = JSON.parse((await env.PARTNERS.get(lkey)) || "null"); } catch (e) {}
    if (lock && lock.n >= 10 && lock.until > Date.now()) return partnerJson(429, { ok:false, error:"Too many attempts. Try again in a few minutes." });
    const uid = await env.PARTNERS.get("uemail:" + email);
    const rec = uid ? await userGet(env, uid) : null;
    if (!rec) {
      // v95: not a team user — maybe a partner brand.
      const pkey = await partnerKeyByEmail(env, email);
      let prec = null; if (pkey) { try { prec = JSON.parse((await env.PARTNERS.get(pkey)) || "null"); } catch (e) {} }
      if (prec && !prec.pw) return partnerJson(403, { ok:false, error:"This brand account has no password yet. Use \u201cForgot password?\u201d to set one, or ask Luca-S for a set-up link.", nopw: true });
      if (!prec || !(await pwCheck(password, prec.pw))) {
        const n = (lock && lock.until > Date.now()) ? lock.n + 1 : 1;
        await env.PARTNERS.put(lkey, JSON.stringify({ n, until: Date.now() + 15 * 60000 }), { expirationTtl: 900 });
        return bad();
      }
      await env.PARTNERS.delete(lkey);
      const ptok = randToken(32);
      await env.PARTNERS.put("sess:" + await sha256b64(ptok), JSON.stringify({ pkey, exp: Date.now() + SESSION_TTL_S * 1000 }), { expirationTtl: SESSION_TTL_S });
      prec.lastSeen = Date.now(); await env.PARTNERS.put(pkey, JSON.stringify(prec));
      return partnerJson(200, { ok:true, kind: "partner", token: "ST-" + ptok, brand: prec.brand, prefix: String(prec.prefix).toUpperCase(), email: prec.email || "", buy: prec.buy || "", brandKey: pkey });
    }
    if (!(await pwCheck(password, rec.pw))) {
      const n = (lock && lock.until > Date.now()) ? lock.n + 1 : 1;
      await env.PARTNERS.put(lkey, JSON.stringify({ n, until: Date.now() + 15 * 60000 }), { expirationTtl: 900 });
      return bad();
    }
    await env.PARTNERS.delete(lkey);
    const tok = randToken(32);
    await env.PARTNERS.put("sess:" + await sha256b64(tok), JSON.stringify({ uid, exp: Date.now() + SESSION_TTL_S * 1000 }), { expirationTtl: SESSION_TTL_S });
    rec.lastSeen = Date.now(); await env.PARTNERS.put("user:" + uid, JSON.stringify(rec));
    const scopes = Array.isArray(rec.scopes) ? rec.scopes.filter(x => USER_SCOPES.includes(x)) : [];
    return partnerJson(200, { ok:true, kind: "staff", token: "ST-" + tok, name: rec.name || "", email: rec.email || "", scopes });
  }
  // ── v94: forgot password → emailed reset link ────────────────────────────
  // Always answers ok (so an attacker can't probe which emails exist); the
  // reset link is a one-hour set-up token, sent with Resend (RESEND_API_KEY,
  // MAIL_FROM). Three requests per email per hour.
  if (sub === "staff/forgot" && request.method === "POST") {
    if (!env.PARTNERS) return partnerJson(503, { ok:false, error:"not configured" });
    if (!env.RESEND_API_KEY || !env.MAIL_FROM) return partnerJson(503, { ok:false, error:"Password reset emails aren’t set up yet. Ask the owner to reset your password from the Users tab." });
    let body = {}; try { body = await request.json(); } catch (e) {}
    const email = normEmail(body.email);
    if (!emailOk(email)) return partnerJson(400, { ok:false, error:"Enter the email you sign in with." });
    const rkey = "ufor:" + email;
    let rl = null; try { rl = JSON.parse((await env.PARTNERS.get(rkey)) || "null"); } catch (e) {}
    if (rl && rl.n >= 3 && rl.until > Date.now()) return partnerJson(429, { ok:false, error:"A reset link was already sent. Check your inbox (and spam), or try again in an hour." });
    await env.PARTNERS.put(rkey, JSON.stringify({ n: (rl && rl.until > Date.now()) ? rl.n + 1 : 1, until: Date.now() + 3600000 }), { expirationTtl: 3600 });
    const uid = await env.PARTNERS.get("uemail:" + email);
    let rec = uid ? await userGet(env, uid) : null;
    let pkey = null;
    if (!rec) { pkey = await partnerKeyByEmail(env, email); if (pkey) { try { const prec = JSON.parse((await env.PARTNERS.get(pkey)) || "null"); if (prec) rec = { name: prec.brand, email: prec.email }; } catch (e) {} } }
    if (rec && rec.email) {
      const tok = randToken(24);
      await env.PARTNERS.put("setup:" + await sha256b64(tok), JSON.stringify(pkey ? { pkey, exp: Date.now() + 3600000, reset: true } : { uid, exp: Date.now() + 3600000, reset: true }), { expirationTtl: 3600 });
      const base = env.STUDIO_PUBLIC_URL || "https://luca-s.com/apps/patternly/brands";
      const link = base + "?setup=" + tok + "&reset=1";
      const name = rec.name || "there";
      const html = `<div style="font-family:-apple-system,Segoe UI,Helvetica,Arial,sans-serif;max-width:520px;margin:0 auto;padding:28px 24px;color:#2B2226">
        <div style="font-size:22px;font-weight:800;color:#8B1A2B;margin-bottom:18px">Patternly <span style="color:#2B2226;font-weight:600">Partner Studio</span></div>
        <p style="font-size:16px;line-height:1.5">Hi ${name.replace(/[<>&]/g, "")},</p>
        <p style="font-size:16px;line-height:1.5">Someone asked to reset the password for this Studio account. If that was you, choose a new password here:</p>
        <p style="margin:26px 0"><a href="${link}" style="background:#8B1A2B;color:#fff;text-decoration:none;font-weight:700;padding:13px 22px;border-radius:10px;display:inline-block">Choose a new password</a></p>
        <p style="font-size:13px;color:#7a6a6e;line-height:1.5">The link works once and expires in 1 hour. If you didn’t ask for this, you can ignore this email — your password stays as it is.</p>
        <p style="font-size:13px;color:#7a6a6e;line-height:1.5;word-break:break-all">${link}</p></div>`;
      try {
        const r = await fetch("https://api.resend.com/emails", { method: "POST", headers: { authorization: "Bearer " + env.RESEND_API_KEY, "content-type": "application/json" },
          body: JSON.stringify({ from: env.MAIL_FROM, to: [rec.email], subject: "Reset your Patternly Studio password", html, text: `Hi ${name},\n\nChoose a new password for your Patternly Studio account (link works once, 1 hour):\n${link}\n\nIf you didn’t ask for this, ignore this email.` }) });
        if (!r.ok) { console.warn("resend failed", r.status, (await r.text()).slice(0, 200)); return partnerJson(502, { ok:false, error:"The reset email could not be sent. Try again in a minute." }); }
      } catch (e) { return partnerJson(502, { ok:false, error:"The reset email could not be sent. Try again in a minute." }); }
    }
    return partnerJson(200, { ok:true });
  }
  if (sub === "staff/logout" && request.method === "POST") {
    const k = (request.headers.get("x-admin-key") || "").trim();
    if (env.PARTNERS && /^ST-/.test(k)) { try { await env.PARTNERS.delete("sess:" + await sha256b64(k.slice(3))); } catch (e) {} }
    return partnerJson(200, { ok:true });
  }

  if (sub === "signin" && request.method === "POST") {
    if (!env.PARTNERS) return partnerJson(503, { ok:false, error:"partner-system-not-configured" });
    let body = {};
    try { body = await request.json(); } catch (e) {}
    const key = String(body.key || "").trim();
    const email = String(body.email || "").trim().toLowerCase();
    let rec = null;
    try { if (brandKeyOk(key)) rec = JSON.parse((await env.PARTNERS.get(key)) || "null"); } catch (e) {}   // v123: brand keys only
    if (!rec || !rec.prefix || !email || String(rec.email || "").toLowerCase() !== email) {
      return partnerJson(401, { ok:false, error:"That email and brand key don\u2019t match." });
    }
    return partnerJson(200, { ok:true, brand: rec.brand, prefix: String(rec.prefix).toUpperCase(), email: rec.email, buy: rec.buy || "" });
  }

  if (sub === "mine" && request.method === "GET") {
    const auth = await partnerAuth(request, env);
    if (auth.err) return auth.err;
    const all = await partnerManifestRaw(env);
    const mine = all.filter(e => e && typeof e.sku === "string" && e.sku.toUpperCase().startsWith(auth.prefix + "-"));
    const out = [];
    for (const e of mine.slice(0, 100)) {
      let hasFile = false;
      try { hasFile = !!(await env.PATTERNS.head(e.sku + "/pattern.Ptly")); } catch (er) {}
      // v64: hand the partner their kits' access codes and ready QR links.
      // codeFor() derives server-side (and honours PATTERN_CODES overrides),
      // scoped to this partner's own SKUs — the code secret never leaves here.
      let code = null;
      try { code = await codeFor(e.sku, env); } catch (er) {}
      const link = code
        ? "https://luca-s.com/apps/patternly?sku=" + encodeURIComponent(e.sku) + "&code=" + encodeURIComponent(code) + "#tracker"
        : "";
      out.push({ sku: e.sku, title: e.title || "", live: e.live !== false, listed: e.listed === true, image: e.image || "", uploadedAt: e.uploadedAt || "", hasFile, code: code || "", link });
    }
    return partnerJson(200, { ok:true, brand: auth.brand, kits: out });
  }

  // v80: per-brand QR style — module shape, colour, caption and size chosen
  // once in My Account → Branding and stored next to the logo, so it follows
  // the brand across devices and the admin hub renders their kits the same way.
  if (sub === "qr-style" && request.method === "GET") {
    const auth = await partnerAuth(request, env);
    if (auth.err) return auth.err;
    if (!env.PATTERNS) return partnerJson(503, { ok:false, error:"pattern store not configured" });
    const obj = await env.PATTERNS.get("brand-assets/" + auth.prefix + "/qr-style.json");
    if (!obj) return partnerJson(200, { ok:true, found:false });
    try { return partnerJson(200, { ok:true, found:true, style: JSON.parse(await obj.text()) }); }
    catch (e) { return partnerJson(200, { ok:true, found:false }); }
  }
  if (sub === "qr-style" && request.method === "POST") {
    const auth = await partnerAuth(request, env);
    if (auth.err) return auth.err;
    if (!env.PATTERNS) return partnerJson(503, { ok:false, error:"pattern store not configured" });
    let body = null; try { body = await request.json(); } catch (e) {}
    const style = partnerCleanQrStyle(body);
    if (!style) return partnerJson(400, { ok:false, error:"bad style" });
    await env.PATTERNS.put("brand-assets/" + auth.prefix + "/qr-style.json", JSON.stringify(style), { httpMetadata: { contentType: "application/json" } });
    return partnerJson(200, { ok:true });
  }

  // v76: brand logo for styled QR downloads. Stored per brand under
  // brand-assets/<PREFIX>/logo.png — a path the server builds from the signed-in
  // brand's prefix, so no brand can read or replace another's logo. The folder
  // name contains a dash, so it can never collide with a kit SKU folder and is
  // invisible to the catalogue and the awaiting-Shopify scan.
  if (sub === "logo" && request.method === "GET") {
    const auth = await partnerAuth(request, env);
    if (auth.err) return auth.err;
    if (!env.PATTERNS) return partnerJson(503, { ok:false, error:"pattern store not configured" });
    const obj = await env.PATTERNS.get("brand-assets/" + auth.prefix + "/logo.png");
    if (!obj) return partnerJson(404, { ok:true, found:false });
    return new Response(obj.body, { headers: { "content-type": "image/png", "cache-control": "no-store" } });
  }
  if (sub === "logo" && request.method === "POST") {
    const auth = await partnerAuth(request, env);
    if (auth.err) return auth.err;
    if (!env.PATTERNS) return partnerJson(503, { ok:false, error:"pattern store not configured" });
    let form = null;
    try { form = await request.formData(); } catch (e) {
      return partnerJson(400, { ok:false, error:"Expected a multipart form upload." });
    }
    if (String(form.get("remove") || "") === "1") {
      try { await env.PATTERNS.delete("brand-assets/" + auth.prefix + "/logo.png"); } catch (e) {}
      return partnerJson(200, { ok:true, removed:true });
    }
    const logo = form.get("logo");
    if (!logo || typeof logo.arrayBuffer !== "function" || !logo.size) return partnerJson(400, { ok:false, error:"Attach a PNG logo." });
    if (logo.size > 1000000) return partnerJson(400, { ok:false, error:"The logo is over 1 MB." });
    const buf = await logo.arrayBuffer();
    const sig = new Uint8Array(buf.slice(0, 8));
    const pngOk = sig.length === 8 && [137,80,78,71,13,10,26,10].every((v,i) => sig[i] === v);
    if (!pngOk) return partnerJson(400, { ok:false, error:"The logo must be a PNG image." });
    await env.PATTERNS.put("brand-assets/" + auth.prefix + "/logo.png", buf, { httpMetadata: { contentType: "image/png" } });
    return partnerJson(200, { ok:true });
  }

  if (sub === "customers" && request.method === "GET") {
    const auth = await partnerAuth(request, env);
    if (auth.err) return auth.err;
    if (!env.ENTITLEMENTS) return partnerJson(503, { ok:false, error:"progress store not configured" });
    const titles = await partnerTitleMap(env);
    const byCustomer = await partnerProgressScan(env, auth.prefix);
    const ids = [...byCustomer.keys()].slice(0, 250);
    const emails = ids.length ? await partnerResolveEmails(env, ids) : {};
    const customers = ids.map(cid => {
      const kits = byCustomer.get(cid).map(({ sku, rec }) => partnerProgSummary(sku, rec, titles));
      kits.sort((a, b) => b.lastActive - a.lastActive);
      return {
        // Masked on purpose: the browsable list never hands full addresses to a
        // partner. Support gets the full record via customer-lookup, where the
        // customer has already given the brand their address themselves.
        email: partnerMaskEmail(emails[cid]),
        kits,
        lastActive: kits.length ? kits[0].lastActive : 0
      };
    });
    customers.sort((a, b) => b.lastActive - a.lastActive);
    return partnerJson(200, { ok:true, brand: auth.brand, customers, truncated: byCustomer.size > ids.length });
  }

  if (sub === "customer-lookup" && request.method === "POST") {
    const auth = await partnerAuth(request, env);
    if (auth.err) return auth.err;
    if (!env.ENTITLEMENTS) return partnerJson(503, { ok:false, error:"progress store not configured" });
    let body = {}; try { body = await request.json(); } catch (e) {}
    const email = String(body.email || "").trim().toLowerCase();
    if (!email || email.indexOf("@") <= 0) return partnerJson(400, { ok:false, error:"Enter the customer’s email address." });
    // One shape for every miss — no account, and account with none of THIS
    // brand's kits, are indistinguishable, so a brand key cannot be used to
    // probe which emails have Patternly accounts.
    const notFound = () => partnerJson(200, { ok:true, found:false });
    let cid = null;
    try {
      const d = await adminQuery(env, CUSTOMER_BY_EMAIL_QUERY, { q: "email:" + email });
      const node = d && d.customers && d.customers.edges && d.customers.edges[0] && d.customers.edges[0].node;
      if (node && node.id) cid = String(node.id).replace(/^gid:\/\/shopify\/Customer\//, "");
    } catch (e) {
      return partnerJson(503, { ok:false, error:"Customer lookup is unavailable right now — try again shortly." });
    }
    if (!cid) return notFound();
    const titles = await partnerTitleMap(env);
    const kits = [];
    let cursor;
    for (let page = 0; page < 3; page++) {
      const listed = await env.ENTITLEMENTS.list({ prefix: "prog:" + cid + ":", limit: 1000, cursor });
      for (const k of listed.keys) {
        const sku = k.name.split(":").pop().toUpperCase();
        if (!sku.startsWith(auth.prefix + "-")) continue;
        const raw = await env.ENTITLEMENTS.get(k.name);
        if (!raw) continue;
        try { kits.push(partnerProgSummary(sku, JSON.parse(raw), titles)); } catch (e) {}
      }
      if (!listed.list_complete) cursor = listed.cursor; else break;
    }
    if (!kits.length) return notFound();
    kits.sort((a, b) => b.lastActive - a.lastActive);
    return partnerJson(200, { ok:true, found:true, email, kits });
  }

  if (sub === "upload" && request.method === "POST") {
    const auth = await partnerAuth(request, env);
    if (auth.err) return auth.err;
    let form = null;
    try { form = await request.formData(); } catch (e) {
      return partnerJson(400, { ok:false, error:"Expected a multipart form upload." });
    }
    const sku = partnerSkuFor(auth, form.get("sku"));
    if (!sku) return partnerJson(400, { ok:false, error:"SKU must be 1\u201324 letters or digits (your prefix is added automatically)." });
    const title = partnerCleanTitle(form.get("title"));
    if (!title) return partnerJson(400, { ok:false, error:"Give the pattern a title." });
    // v73: "publish hidden" — stage a pattern out of the catalogue (e.g. until
    // the kit ships); the partner presses Show when ready.
    const wantHidden = String(form.get("hidden") || "") === "1";
    const ptly = form.get("ptly");
    if (!ptly || typeof ptly.arrayBuffer !== "function") return partnerJson(400, { ok:false, error:"Attach the .Ptly pattern file." });
    if (ptly.size > 8000000) return partnerJson(400, { ok:false, error:"The pattern file is over 8 MB." });
    const ptlyBuf = await ptly.arrayBuffer();
    // v66: a real .Ptly is the binary Patternly container — magic bytes "PTNLY1"
    // at offset 0 (the chart inside is obfuscated by design, so no XML sniffing
    // can ever match it). Accept the magic; as a courtesy also accept a plain
    // OXS/XML chart in any common encoding.
    const magic = new Uint8Array(ptlyBuf.slice(0, 6));
    const isPtnly = magic.length === 6 && String.fromCharCode(...magic) === "PTNLY1";
    let looksXml = false;
    if (!isPtnly) {
      const head = new TextDecoder().decode(ptlyBuf.slice(0, 4096)).replace(/[\u0000\ufffd]/g, "");
      looksXml = head.indexOf("<") >= 0 && /chart|oxs|palette/i.test(head);
    }
    if (!isPtnly && !looksXml) {
      return partnerJson(400, { ok:false, error:"That doesn\u2019t look like a .Ptly file \u2014 export it from the converter first." });
    }
    const cover = form.get("cover");
    let coverExt = null, coverBuf = null, coverType = null;
    if (cover && typeof cover.arrayBuffer === "function" && cover.size > 0) {
      const t = String(cover.type || "").toLowerCase();
      coverExt = t === "image/jpeg" ? "jpg" : t === "image/png" ? "png" : t === "image/webp" ? "webp" : null;
      if (!coverExt) return partnerJson(400, { ok:false, error:"Cover must be a JPG, PNG or WebP image." });
      if (cover.size > 3000000) return partnerJson(400, { ok:false, error:"Cover image is over 3 MB." });
      coverBuf = await cover.arrayBuffer(); coverType = t;
    }
    const perKitBuy = String(form.get("buy") || "").trim();
    if (perKitBuy && !/^https:\/\//i.test(perKitBuy)) return partnerJson(400, { ok:false, error:"The shop link must start with https://" });

    await env.PATTERNS.put(sku + "/pattern.Ptly", ptlyBuf, { httpMetadata: { contentType: "application/xml" } });
    if (coverBuf) await env.PATTERNS.put(sku + "/cover." + coverExt, coverBuf, { httpMetadata: { contentType: coverType } });

    const list = await partnerManifestRaw(env);
    const now = new Date().toISOString();
    const idx = list.findIndex(e => e && typeof e.sku === "string" && e.sku.toUpperCase() === sku);
    // v68: per-brand kit cap (KV "limit", default 200). Guards the catalogue and
    // the bucket if a brand key ever leaks — replacing an existing kit is exempt.
    if (idx < 0) {
      const owned = list.filter(e => e && typeof e.sku === "string" && e.sku.toUpperCase().startsWith(auth.prefix + "-")).length;
      if (owned >= auth.limit) {
        return partnerJson(400, { ok:false, error:"Your brand has reached its " + auth.limit + "-pattern limit \u2014 contact Luca-S to raise it." });
      }
    }
    const prev = idx >= 0 ? list[idx] : null;
    const entry = {
      sku, title,
      brand: auth.brand,
      buy: perKitBuy || (prev && prev.buy) || auth.buy || "",
      image: coverBuf ? ("https://luca-s.com/apps/patternly/patterns/" + sku + "/cover." + coverExt)
                      : ((prev && prev.image) || ""),
      // v67: uploads publish immediately — brand keys only go to trusted
      // partners, and the chart is theirs to approve in the converter preview.
      // The admin approve endpoint with {live:false} remains as a kill switch.
      // v73: unless the partner chose to publish hidden.
      live: wantHidden ? false : (prev ? (prev.live !== false) : true),
      email: auth.email, uploadedAt: now
    };
    if (idx >= 0) list[idx] = entry; else list.push(entry);
    await partnerManifestWrite(env, list);
    return partnerJson(200, { ok:true, sku, live: entry.live,
      note: entry.live ? "Published \u2014 customers open it with the kit\u2019s QR code or access code."
                       : "Published hidden \u2014 press Show on My Patterns when you\u2019re ready." });
  }

  if (sub === "delete" && request.method === "POST") {
    const auth = await partnerAuth(request, env);
    if (auth.err) return auth.err;
    let body = {}; try { body = await request.json(); } catch (e) {}
    const sku = String(body.sku || "").trim().toUpperCase();
    if (!sku.startsWith(auth.prefix + "-")) return partnerJson(400, { ok:false, error:"That kit is not yours to delete." });
    const ok = await partnerRemoveKit(env, sku);
    if (!ok) return partnerJson(404, { ok:false, error:"No such kit." });
    return partnerJson(200, { ok:true, sku, deleted:true });
  }

  // v72: "Download progress" — on-request export of a customer's CURRENT saved
  // progress on one of the brand's kits. Read-only; same probe-proof shape as
  // customer-lookup (no account and no progress are indistinguishable).
  if (sub === "progress-download" && request.method === "POST") {
    const auth = await partnerAuth(request, env);
    if (auth.err) return auth.err;
    if (!env.ENTITLEMENTS) return partnerJson(503, { ok:false, error:"progress store not configured" });
    let body = {}; try { body = await request.json(); } catch (e) {}
    const email = String(body.email || "").trim().toLowerCase();
    const sku = String(body.sku || "").trim().toUpperCase();
    if (!email || email.indexOf("@") <= 0) return partnerJson(400, { ok:false, error:"Enter the customer’s email address." });
    if (!sku.startsWith(auth.prefix + "-")) return partnerJson(400, { ok:false, error:"That kit is not yours." });
    let cid = null;
    try {
      const d = await adminQuery(env, CUSTOMER_BY_EMAIL_QUERY, { q: "email:" + email });
      const node = d && d.customers && d.customers.edges && d.customers.edges[0] && d.customers.edges[0].node;
      if (node && node.id) cid = String(node.id).replace(/^gid:\/\/shopify\/Customer\//, "");
    } catch (e) {
      return partnerJson(503, { ok:false, error:"Customer lookup is unavailable right now — try again shortly." });
    }
    if (!cid) return partnerJson(200, { ok:true, found:false });
    let rec = null;
    try { rec = JSON.parse((await env.ENTITLEMENTS.get("prog:" + cid + ":" + sku)) || "null"); } catch (e) {}
    if (!rec) return partnerJson(200, { ok:true, found:false });
    return partnerJson(200, { ok:true, found:true, email, sku, exported: new Date().toISOString(), progress: rec });
  }

  // v70: hide/show a kit without deleting it. Printed codes keep working the
  // moment it is shown again; hidden kits simply leave the catalogue.
  if (sub === "toggle" && request.method === "POST") {
    const auth = await partnerAuth(request, env);
    if (auth.err) return auth.err;
    let body = {}; try { body = await request.json(); } catch (e) {}
    const sku = String(body.sku || "").trim().toUpperCase();
    if (!sku.startsWith(auth.prefix + "-")) return partnerJson(400, { ok:false, error:"That kit is not yours." });
    const list = await partnerManifestRaw(env);
    const e = list.find(x => x && typeof x.sku === "string" && x.sku.toUpperCase() === sku);
    if (!e) return partnerJson(404, { ok:false, error:"No such kit." });
    e.live = body.live !== false;
    await partnerManifestWrite(env, list);
    return partnerJson(200, { ok:true, sku, live: e.live });
  }

  // v70: edit a kit's metadata — title, shop link, cover — without re-uploading
  // the pattern file. The chart itself only ever changes through a full upload.
  if (sub === "update" && request.method === "POST") {
    const auth = await partnerAuth(request, env);
    if (auth.err) return auth.err;
    let form = null;
    try { form = await request.formData(); } catch (e) {
      return partnerJson(400, { ok:false, error:"Expected a multipart form." });
    }
    const sku = String(form.get("sku") || "").trim().toUpperCase();
    if (!sku.startsWith(auth.prefix + "-")) return partnerJson(400, { ok:false, error:"That kit is not yours." });
    const list = await partnerManifestRaw(env);
    const e = list.find(x => x && typeof x.sku === "string" && x.sku.toUpperCase() === sku);
    if (!e) return partnerJson(404, { ok:false, error:"No such kit." });
    const title = partnerCleanTitle(form.get("title"));
    if (title) e.title = title;
    const buy = String(form.get("buy") || "").trim();
    if (buy) {
      if (!/^https:\/\//i.test(buy)) return partnerJson(400, { ok:false, error:"The shop link must start with https://" });
      e.buy = buy;
    }
    const cover = form.get("cover");
    if (cover && typeof cover.arrayBuffer === "function" && cover.size > 0) {
      const t = String(cover.type || "").toLowerCase();
      const ext = t === "image/jpeg" ? "jpg" : t === "image/png" ? "png" : t === "image/webp" ? "webp" : null;
      if (!ext) return partnerJson(400, { ok:false, error:"Cover must be a JPG, PNG or WebP image." });
      if (cover.size > 3000000) return partnerJson(400, { ok:false, error:"Cover image is over 3 MB." });
      await env.PATTERNS.put(sku + "/cover." + ext, await cover.arrayBuffer(), { httpMetadata: { contentType: t } });
      e.image = "https://luca-s.com/apps/patternly/patterns/" + sku + "/cover." + ext;
    }
    await partnerManifestWrite(env, list);
    return partnerJson(200, { ok:true, sku, title: e.title || "", buy: e.buy || "", image: e.image || "" });
  }

  // ── admin: review queue ───────────────────────────────────────────────────
  const adminKey = (request.headers.get("x-admin-key") || "").trim();
  const ADM = await adminAuth(adminKey, env);          // v86: master or team user
  const adminOk = ADM.ok;

  // ── v86: who am I / team users (master only) ──────────────────────────────
  if (sub === "admin/whoami" && request.method === "GET") {
    if (!adminOk) return partnerJson(401, { ok:false, error:"admin key required" });
    if (!ADM.master && env.PARTNERS) {
      try {
        const rec = JSON.parse((await env.PARTNERS.get("user:" + ADM.uid)) || "null");
        if (rec) { rec.lastSeen = Date.now(); await env.PARTNERS.put("user:" + ADM.uid, JSON.stringify(rec)); }
      } catch (e) {}
    }
    return partnerJson(200, { ok:true, master: ADM.master, owner: !!ADM.owner, uid: ADM.uid || "", name: ADM.name, scopes: ADM.scopes });
  }
  // ── v97: hourly automatic-notification job (GitHub Actions cron) ─────────
  if (sub === "admin/push/auto-run" && request.method === "POST" && !adminKey) {
    const ck = (request.headers.get("x-cron-key") || url.searchParams.get("k") || "").trim();
    if (!env.PUSH_CRON_KEY || !ck || !timingSafeEqual(ck, env.PUSH_CRON_KEY)) return partnerJson(401, { ok:false, error:"cron key required" });
    if (!env.ENTITLEMENTS) return partnerJson(500, { ok:false, error:"storage not configured" });
    const pa = await pushAutoRun(env);
    let knit = null; try { knit = await knitSync(env, 15000); } catch (e) { knit = { ok:false, error: String(e.message || e).slice(0, 200) }; }   // v139
    // v147: hourly, staged Studio kits link to a Shopify product that now has their SKU.
    let autolink = null; try { autolink = await lucaAutoLink(env); } catch (e) { autolink = { error: String(e.message || e).slice(0, 200) }; }
    // v153: shop photo patterns whose order the webhook missed
    let shoppat = null; try { shoppat = await shopPatternDeliver(env, true); } catch (e) { shoppat = { error: String(e.message || e).slice(0, 200) }; }
    return partnerJson(200, { ok:true, ...pa, knit, autolink, shoppat });
  }
  // ── v114: Kit files (Luca-S team only) ─────────────────────────────────────
  // The design picture and the XSPro exports for a Luca-S kit, kept together
  // per SKU so legends and covers can be made from them later. Team sign-in
  // (owner, or a team user with the "patterns" scope); partner brand keys never
  // reach these routes because adminAuth only accepts the owner key and team
  // users. R2 PATTERNS layout, outside every public pattern folder:
  //   kitsrc/<SKU>/kit.json           {sku, name, fields, parsed, files:[{n,k,s,t,role,ts}], created, updated, by}
  //   kitsrc/<SKU>/<rand>-<file name> the uploaded file itself
  // Routes (x-admin-key):
  //   GET  admin/kitsrc                       -> {items:[kit.json…] newest first}
  //   GET  admin/kitsrc/file?k=kitsrc/…       -> the file
  //   POST admin/kitsrc/save   {sku, name, fields, parsed}  -> {item}
  //   POST admin/kitsrc/upload?sku=&role=&name=  body = the file  -> {item}
  //   POST admin/kitsrc/remove {sku, k}        -> one file out
  //   POST admin/kitsrc/delete {sku}           -> the kit and all its files
  // v126: Pattern Assistant (Luca-S team only: owner or a team user with the "assistant" scope).
  // The page is a static file (assistant.html) that the public can never open directly (see
  // assistantBlocked); the Studio fetches it here with its key and shows it inside the tab.
  // Sent as text/plain so nothing on the way treats it as a page.
  if (sub === "admin/assistant") {
    if (!adminOk) return partnerJson(401, { ok:false, error:"admin key required" });
    { const d = scopeDenied(ADM, "assistant"); if (d) return d; }
    if (!env.ASSETS) return partnerJson(503, { ok:false, error:"site files not available" });
    // Pages serves .html files at their clean address and redirects the other spelling, so try both.
    let page = null;
    for (const path of ["/assistant", "/assistant.html"]) {
      let r = await env.ASSETS.fetch(new Request(new URL(path, url.origin).toString()));
      const loc = r.status >= 300 && r.status < 400 ? r.headers.get("location") : null;
      if (loc) r = await env.ASSETS.fetch(new Request(new URL(loc, url.origin).toString()));
      if (r.ok) { page = r; break; }
    }
    if (!page) return partnerJson(404, { ok:false, error:"assistant page not found" });
    return new Response(await page.text(), { headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "no-store", "x-content-type-options": "nosniff" } });
  }

  // ── v139: Knit & crochet (patterns from the Luca-S Hub) ──────────────────
  if (sub === "admin/knit" || sub === "admin/knit/sync") {
    if (!adminOk) return partnerJson(401, { ok:false, error:"admin key required" });
    { const d = scopeDenied(ADM, "patterns"); if (d) return d; }
    if (sub === "admin/knit/sync" && request.method === "POST") { const r = await knitSync(env, 25000); return partnerJson(r.ok ? 200 : 502, { ...r, manifest: await knitManifest(env) }); }
    if (sub === "admin/knit" && request.method === "POST") {   // v140 {default?: mode} and/or {g, mode} (mode null = follow the default)
      let b; try { b = await request.json(); } catch (e) { return partnerJson(400, { ok:false, error:"bad json" }); }
      const acc = await knitAccess(env);
      if (b.default !== undefined) { if (!KNIT_MODES.includes(b.default)) return partnerJson(400, { ok:false, error:"bad mode" }); acc.default = b.default; }
      if (b.g !== undefined) { const g = String(b.g).slice(0, 120); if (!g) return partnerJson(400, { ok:false, error:"bad pattern" }); if (b.mode == null) delete acc.groups[g]; else if (KNIT_MODES.includes(b.mode)) acc.groups[g] = b.mode; else return partnerJson(400, { ok:false, error:"bad mode" }); }
      acc.updated = Date.now(); acc.by = ADM.name || (ADM.master ? "Owner" : "Team");
      await env.PATTERNS.put(KNIT_ACC, JSON.stringify(acc), { httpMetadata: { contentType: "application/json" } });
      return partnerJson(200, { ok:true, access: acc });
    }
    if (request.method === "GET") { const man = await knitManifest(env); return partnerJson(200, { ok:true, keySet: !!env.HUB_PATTERNS_KEY, hub: knitHubBase(env).replace(/\/api\/.*$/, ""), manifest: man, groups: knitGroups(man), access: await knitAccess(env), modes: KNIT_MODES }); }
    return partnerJson(405, { ok:false, error:"method not allowed" });
  }
  if (sub === "admin/kitsrc" || sub.startsWith("admin/kitsrc/")) {
    if (!adminOk) return partnerJson(401, { ok:false, error:"admin key required" });
    { const d = scopeDenied(ADM, "kitfiles"); if (d) return d; }
    if (!env.PATTERNS) return partnerJson(503, { ok:false, error:"pattern store not configured" });
    const KS_MAX = 25 * 1024 * 1024, KS_FILES = 30;
    const ksSku = v => { const s = String(v || "").trim().toUpperCase(); return /^[A-Z0-9]{2,24}$/.test(s) ? s : null; };
    const ksGet = async sku => { try { const o = await env.PATTERNS.get("kitsrc/" + sku + "/kit.json"); return o ? JSON.parse(await o.text()) : null; } catch (e) { return null; } };
    const ksPut = rec => env.PATTERNS.put("kitsrc/" + rec.sku + "/kit.json", JSON.stringify(rec), { httpMetadata: { contentType: "application/json" } });
    const ksClean = (v, n) => String(v == null ? "" : v).replace(/[<>]/g, "").trim().slice(0, n);
    const who = ADM.name || (ADM.master ? "Owner" : "Team");
    if (sub === "admin/kitsrc" && request.method === "GET") {
      const names = []; let cursor;
      for (let page = 0; page < 5; page++) {
        const listed = await env.PATTERNS.list({ prefix: "kitsrc/", delimiter: "/", cursor });
        for (const p of (listed.delimitedPrefixes || [])) names.push(p.split("/")[1]);
        if (listed.truncated) cursor = listed.cursor; else break;
      }
      const items = (await Promise.all(names.slice(0, 500).map(ksGet))).filter(Boolean);
      items.sort((a, b) => (b.updated || 0) - (a.updated || 0));
      return partnerJson(200, { ok:true, items });
    }
    // v127: the kit's Patternly link for the legend QR, from the SKU alone (works before the kit is in Patterns;
    // codeFor is the same stable SKU code the app checks, so the printed QR keeps working once the chart is uploaded)
    if (sub === "admin/kitsrc/qr" && request.method === "GET") {
      const sku = ksSku(url.searchParams.get("sku"));
      if (!sku) return partnerJson(400, { ok:false, error:"bad SKU" });
      let code = null; try { code = await codeFor(sku, env); } catch (e) {}
      if (!code) return partnerJson(503, { ok:false, error:"code not available" });
      return partnerJson(200, { ok:true, sku, code, link: "https://luca-s.com/apps/patternly?sku=" + encodeURIComponent(sku) + "&code=" + encodeURIComponent(code) + "#tracker" });
    }
    if (sub === "admin/kitsrc/file" && request.method === "GET") {
      const k = String(url.searchParams.get("k") || "");
      if (!/^kitsrc\/[A-Z0-9]{2,24}\/[^/]+$/.test(k) || k.indexOf("..") >= 0) return partnerJson(400, { ok:false, error:"bad file" });
      const obj = await env.PATTERNS.get(k);
      if (!obj) return partnerJson(404, { ok:false, error:"file not found" });
      const fname = k.split("/").pop().replace(/^[a-z0-9]{6}-/, "");
      return new Response(obj.body, { headers: { "content-type": (obj.httpMetadata && obj.httpMetadata.contentType) || "application/octet-stream", "content-disposition": "inline; filename=\"" + fname.replace(/["\\]/g, "") + "\"", "cache-control": "no-store", "x-content-type-options": "nosniff" } });
    }
    if (sub === "admin/kitsrc/upload" && request.method === "POST") {
      const sku = ksSku(url.searchParams.get("sku"));
      if (!sku) return partnerJson(400, { ok:false, error:"SKU must be 2–24 letters or digits with no dash." });
      const rec = await ksGet(sku);
      if (!rec) return partnerJson(404, { ok:false, error:"Save the kit first." });
      if ((rec.files || []).length >= KS_FILES) return partnerJson(400, { ok:false, error:"This kit already has " + KS_FILES + " files. Remove some first." });
      const role = String(url.searchParams.get("role") || "other");
      if (!["picture", "preview", "key", "keycolor", "notes", "chart", "other"].includes(role)) return partnerJson(400, { ok:false, error:"bad file type" });
      const name = ksClean(url.searchParams.get("name"), 120).replace(/[\/\\?#%"]/g, "_") || "file";
      const len = +(request.headers.get("content-length") || 0);
      if (len > KS_MAX) return partnerJson(400, { ok:false, error:"The file is over 25 MB." });
      const buf = await request.arrayBuffer();
      if (!buf.byteLength) return partnerJson(400, { ok:false, error:"The file is empty." });
      if (buf.byteLength > KS_MAX) return partnerJson(400, { ok:false, error:"The file is over 25 MB." });
      const type = ksClean(request.headers.get("content-type"), 80).split(";")[0] || "application/octet-stream";
      const k = "kitsrc/" + sku + "/" + randAlpha(6).toLowerCase() + "-" + name;
      await env.PATTERNS.put(k, buf, { httpMetadata: { contentType: type } });
      // One design picture per kit: a new one replaces the old.
      if (role === "picture") {
        for (const f of (rec.files || [])) if (f.role === "picture") { try { await env.PATTERNS.delete(f.k); } catch (e) {} }
        rec.files = (rec.files || []).filter(f => f.role !== "picture");
      }
      rec.files = (rec.files || []).concat([{ n: name, k, s: buf.byteLength, t: type, role, ts: Date.now() }]);
      rec.updated = Date.now(); rec.by = who;
      await ksPut(rec);
      return partnerJson(200, { ok:true, item: rec });
    }
    if (request.method !== "POST") return partnerJson(405, { ok:false, error:"method not allowed" });
    let b; try { b = await request.json(); } catch (e) { return partnerJson(400, { ok:false, error:"bad json" }); }
    const sku = ksSku(b && b.sku);
    if (!sku) return partnerJson(400, { ok:false, error:"SKU must be 2–24 letters or digits with no dash." });
    if (sub === "admin/kitsrc/save") {
      const name = ksClean(b.name, 120);
      if (!name) return partnerJson(400, { ok:false, error:"Type the model name." });
      const fields = {};
      for (const [key, n] of [["nameRo", 120], ["nameRu", 120], ["designer", 80], ["skill", 1], ["ean", 14], ["notes", 1000], ["qr", 300], ["layout", 1], ["cover", 1], ["covcol", 8], ["legcol", 8]]) {
        const v = ksClean(b.fields && b.fields[key], n); if (v) fields[key] = v;
      }
      if (fields.skill && !/^[1-5]$/.test(fields.skill)) delete fields.skill;
      if (fields.layout && !/^[A-Z]$/.test(fields.layout)) delete fields.layout;   // v116: legend layout picked in Kit files
      if (fields.cover && !/^[A-Z]$/.test(fields.cover)) delete fields.cover;      // v117: cover layout picked in Kit files
      for (const ck of ["covcol", "legcol"]) if (fields[ck] && !/^([a-z]{2,8}|#[0-9a-fA-F]{6})$/.test(fields[ck])) delete fields[ck];   // v118 cover colour, v120 legend colour (preset key or #rrggbb)
      if (fields.qr && !/^https:\/\/[^\s"<>]+$/.test(fields.qr)) return partnerJson(400, { ok:false, error:"The QR link must start with https://" });   // v115
      if (fields.ean && !/^\d{8,14}$/.test(fields.ean)) return partnerJson(400, { ok:false, error:"The barcode must be 8 to 14 digits." });
      let parsed = undefined;
      if (b.parsed !== undefined) {
        const js = JSON.stringify(b.parsed || null);
        if (js.length > 200000) return partnerJson(400, { ok:false, error:"The colour key is too large." });
        parsed = b.parsed || null;
      }
      // v128: hand changes to the colour key (thread name, strands) per section c/b/k, keyed by the thread number read from the files
      let edits = undefined;
      if (b.edits !== undefined) {
        edits = {}; let cnt = 0;
        for (const sec of ["c", "b", "k"]) {
          const src = b.edits && b.edits[sec]; if (!src || typeof src !== "object") continue;
          const o = {};
          for (const [k0, v] of Object.entries(src)) {
            if (++cnt > 400) break;
            const kk = ksClean(k0, 24); if (!kk || !v || typeof v !== "object") continue;
            const r = {}; const nm = ksClean(v.n, 40); if (nm) r.n = nm;
            const st = Math.round(+v.s); if (st >= 1 && st <= 6) r.s = st;
            if (r.n || r.s) o[kk] = r;
          }
          if (Object.keys(o).length) edits[sec] = o;
        }
      }
      const old = await ksGet(sku);
      const rec = old || { sku, files: [], created: Date.now() };
      rec.name = name; rec.fields = fields;
      if (parsed !== undefined) rec.parsed = parsed;
      if (edits !== undefined) rec.edits = edits;
      rec.updated = Date.now(); rec.by = who;
      await ksPut(rec);
      return partnerJson(200, { ok:true, item: rec, created: !old });
    }
    const rec = await ksGet(sku);
    if (!rec) return partnerJson(404, { ok:false, error:"not found" });
    if (sub === "admin/kitsrc/remove") {
      const k = String(b.k || "");
      const f = (rec.files || []).find(x => x.k === k);
      if (!f) return partnerJson(404, { ok:false, error:"file not found" });
      try { await env.PATTERNS.delete(k); } catch (e) {}
      rec.files = rec.files.filter(x => x.k !== k);
      rec.updated = Date.now(); rec.by = who;
      await ksPut(rec);
      return partnerJson(200, { ok:true, item: rec });
    }
    if (sub === "admin/kitsrc/delete") {
      let cursor;
      for (let page = 0; page < 5; page++) {
        const listed = await env.PATTERNS.list({ prefix: "kitsrc/" + sku + "/", cursor });
        for (const o of listed.objects) { try { await env.PATTERNS.delete(o.key); } catch (e) {} }
        if (listed.truncated) cursor = listed.cursor; else break;
      }
      return partnerJson(200, { ok:true, deleted:true });
    }
    return partnerJson(404, { ok:false, error:"unknown kit files route" });
  }
  // ── v106: feedback inbox (owner only) + weekly summary for the GitHub job ──
  // GET admin/feedback            -> {items:[...newest first]}   (x-admin-key, owner)
  // POST admin/feedback/update    -> {id, status} or {id, delete:true}
  // GET admin/feedback/summary?days=7 with x-cron-key = PUSH_CRON_KEY (or an owner
  //     key) -> the same items WITHOUT email, for the weekly summary file.
  if (sub === "admin/feedback" || sub.startsWith("admin/feedback/")) {
    if (!env.ENTITLEMENTS) return partnerJson(500, { ok:false, error:"storage not configured" });
    const ck = (request.headers.get("x-cron-key") || "").trim();
    const cronOk = sub === "admin/feedback/summary" && !!env.PUSH_CRON_KEY && !!ck && timingSafeEqual(ck, env.PUSH_CRON_KEY);
    if (!cronOk) {
      if (!adminOk) return partnerJson(401, { ok:false, error:"admin key required" });
      if (!ADM.master && !ADM.owner && !(ADM.scopes || []).includes("feedback")) return partnerJson(403, { ok:false, error:"Your account doesn\u2019t have access to feedback." });
    }
    const loadAll = async () => {
      const names = []; let cursor;
      for (let page = 0; page < 10; page++) {
        const listed = await env.ENTITLEMENTS.list({ prefix: "fb:", limit: 1000, cursor });
        for (const k of listed.keys) names.push(k.name);
        if (!listed.list_complete) cursor = listed.cursor; else break;
      }
      names.sort().reverse();
      return (await kvJsonMany(env, names.slice(0, 2000))).filter(Boolean);
    };
    if ((sub === "admin/feedback" || sub === "admin/feedback/summary") && request.method === "GET") {
      const purge = await fbPurgeOld(env, await loadAll());   // v110: 90-day clean-up
      let items = purge.keep;
      if (sub === "admin/feedback/summary") {
        const days = Math.max(1, Math.min(90, +(url.searchParams.get("days") || 7) || 7));
        const since = Date.now() - days * 86400000;
        items = items.filter(r => (r.updated || r.ts) >= since || r.status === "new").map(r => { const { email, name, files, ...rest } = r; return { ...rest, contact: !!email, files: (files || []).length }; });
        return partnerJson(200, { ok:true, days, since, items, purged: { chats: purge.gone, files: purge.files, keepDays: FB_KEEP_DAYS } });
      }
      return partnerJson(200, { ok:true, items });
    }
    // v108: GET admin/feedback/file?k=fbf/... -> the attached file itself (owner only)
    if (sub === "admin/feedback/file" && request.method === "GET") {
      const k = String(url.searchParams.get("k") || "");
      if (!/^fbf\//.test(k) || k.indexOf("..") >= 0 || !env.PATTERNS) return partnerJson(400, { ok:false, error:"bad file" });
      const obj = await env.PATTERNS.get(k);
      if (!obj) return partnerJson(404, { ok:false, error:"file not found" });
      return new Response(obj.body, { headers: { "content-type": (obj.httpMetadata && obj.httpMetadata.contentType) || "application/octet-stream", "cache-control": "no-store", "x-content-type-options": "nosniff" } });
    }
    if (sub === "admin/feedback/update" && request.method === "POST") {
      let b; try { b = await request.json(); } catch (e) { return partnerJson(400, { ok:false, error:"bad json" }); }
      const id = String((b && b.id) || "");
      if (!/^\d{13}:[A-Z0-9]{6}$/.test(id)) return partnerJson(400, { ok:false, error:"bad id" });
      const k = "fb:" + id;
      let rec = null; try { rec = JSON.parse((await env.ENTITLEMENTS.get(k)) || "null"); } catch (e) {}
      if (!rec) return partnerJson(404, { ok:false, error:"not found" });
      if (b.delete === true) {
        await env.ENTITLEMENTS.delete(k);
        for (const f of (rec.files || [])) { try { if (env.PATTERNS && /^fbf\//.test(f.k)) await env.PATTERNS.delete(f.k); } catch (e) {} }   // v108
        try { const n = +((await env.ENTITLEMENTS.get("fbcount")) || 0) || 0; await env.ENTITLEMENTS.put("fbcount", String(Math.max(0, n - 1))); } catch (e) {}
        return partnerJson(200, { ok:true, deleted:true });
      }
      const st = String(b.status || "");
      if (!["new", "planned", "done", "notnow"].includes(st)) return partnerJson(400, { ok:false, error:"bad status" });
      rec.status = st;
      await env.ENTITLEMENTS.put(k, JSON.stringify(rec), { metadata: { kind: rec.kind, status: st, ts: rec.ts } });
      return partnerJson(200, { ok:true, item: rec });
    }
    return partnerJson(404, { ok:false, error:"unknown feedback route" });
  }
  // ── v93: push notifications (owner only) ─────────────────────────────────
  if (sub.startsWith("admin/push/")) {
    if (!adminOk) return partnerJson(401, { ok:false, error:"admin key required" });
    if (!ADM.master && !(ADM.scopes || []).includes("notifications")) return partnerJson(403, { ok:false, error:"Your account doesn\u2019t have access to notifications." });
    if (!env.ENTITLEMENTS) return partnerJson(500, { ok:false, error:"storage not configured" });
    const configured = { ios: !!(env.APNS_KEY_ID && env.APNS_TEAM_ID && env.APNS_KEY_P8), android: !!env.FCM_SA_JSON };
    if (sub === "admin/push/devices" && request.method === "GET") {
      const by = { platform: {}, lang: {}, plus: { plus: 0, free: 0 }, total: 0 };
      let cursor;
      for (let page = 0; page < 20; page++) {
        const listed = await env.ENTITLEMENTS.list({ prefix: "push:", limit: 1000, cursor });
        for (const k of listed.keys) {
          const m = /^push:(\w+):/.exec(k.name); const plat = m ? m[1] : "?";
          by.total++; by.platform[plat] = (by.platform[plat] || 0) + 1;
          const md = k.metadata || {};
          const lang = md.lang || "?"; by.lang[lang] = (by.lang[lang] || 0) + 1;
          if (md.plus) by.plus.plus++; else by.plus.free++;
        }
        if (!listed.list_complete) cursor = listed.cursor; else break;
      }
      return partnerJson(200, { ok:true, configured, ...by });
    }
    if (sub === "admin/push/auto" && request.method === "GET") {
      const cfg = await pushAutoCfg(env);
      let lastrun = null; try { lastrun = JSON.parse((await env.ENTITLEMENTS.get("pushauto:lastrun")) || "null"); } catch (e) {}
      const stats = {}; const listed = await env.ENTITLEMENTS.list({ prefix: "pushauto:stats:", limit: 60 });
      for (const k of listed.keys.slice(-14)) { try { stats[k.name.slice("pushauto:stats:".length)] = JSON.parse((await env.ENTITLEMENTS.get(k.name)) || "{}"); } catch (e) {} }
      const pending = (await env.ENTITLEMENTS.list({ prefix: "pushauto:pending:", limit: 1000 })).keys.length;
      return partnerJson(200, { ok:true, cfg, lastrun, stats, pending, cron: !!env.PUSH_CRON_KEY, preview: Object.fromEntries(["milestone", "finished", "first", "inactive", "winback", "weekly", "unopened", "nearly", "newkit", "trial", "lapsed", "summary", "streak", "monthly", "atrisk"].map(k => [k, pushAutoText("en", k, { pct: 92, name: "Summer Roses", i: 0, left: "230", brand: "HobbyJobby", d: 2, n: k === "streak" ? 7 : k === "atrisk" ? 30 : k === "monthly" ? 4 : "1,240", k: 2 })])), weeklyPool: PUSH_WEEKLY.en.map(x => ({ title: x[0], body: x[1] })) });
    }
    if (sub === "admin/push/auto" && request.method === "POST") {
      let b; try { b = await request.json(); } catch (e) { return partnerJson(400, { ok:false, error:"bad json" }); }
      await env.ENTITLEMENTS.put("pushauto:cfg", JSON.stringify(b.cfg || b));
      return partnerJson(200, { ok:true, cfg: await pushAutoCfg(env) });
    }
    if (sub === "admin/push/auto-run" && request.method === "POST") {
      return partnerJson(200, { ok:true, ...(await pushAutoRun(env)) });
    }
    if (sub === "admin/push/log" && request.method === "GET") {
      const listed = await env.ENTITLEMENTS.list({ prefix: "pushlog:", limit: 1000 });
      const keys = listed.keys.map(k => k.name).sort().reverse().slice(0, 50);
      const log = [];
      for (const k of keys) { try { const j = JSON.parse((await env.ENTITLEMENTS.get(k)) || "null"); if (j) log.push(j); } catch (e) {} }
      return partnerJson(200, { ok:true, log });
    }
    if (sub === "admin/push/send" && request.method === "POST") {
      let b; try { b = await request.json(); } catch (e) { return partnerJson(400, { ok:false, error:"bad json" }); }
      const title = String(b.title || "").trim().slice(0, 80), body = String(b.body || "").trim().slice(0, 240);
      let link = String(b.url || "").trim().slice(0, 300);
      if (!title || !body) return partnerJson(400, { ok:false, error:"Title and message are required." });
      if (link && !/^https:\/\/|^patternly:\/\/|^\/|^#/.test(link)) return partnerJson(400, { ok:false, error:"Link must be an https:// address or an in-app path." });
      const a = b.audience || {};
      const audience = { platform: PUSH_PLATFORMS.includes(a.platform) ? a.platform : "all", lang: PUSH_LANGS.includes(a.lang) ? a.lang : "all", plus: ["plus", "free"].includes(a.plus) ? a.plus : "all" };
      // v98: optional translations {fr:{title,body},...}; devices without one get the main text
      const i18n = {};
      if (b.i18n && typeof b.i18n === "object") for (const l of PUSH_LANGS) { const v = b.i18n[l]; if (v && String(v.title || "").trim() && String(v.body || "").trim()) i18n[l] = { title: String(v.title).trim().slice(0, 80), body: String(v.body).trim().slice(0, 240) }; }
      const test = !!b.test;
      if (test) { const cid = String(b.testCustomerId || "").trim(); if (!cid) return partnerJson(400, { ok:false, error:"A test needs your customer id (sign in to the app, then Account shows it)." }); audience.cid = cid; }
      if ((audience.platform !== "android" && !configured.ios) || (audience.platform !== "ios" && !configured.android)) {
        const miss = []; if (!configured.ios) miss.push("iOS (APNS_KEY_ID / APNS_TEAM_ID / APNS_KEY_P8)"); if (!configured.android) miss.push("Android (FCM_SA_JSON)");
        if ((audience.platform === "all") || (audience.platform === "ios" && !configured.ios) || (audience.platform === "android" && !configured.android))
          return partnerJson(400, { ok:false, error:"Not configured yet for " + miss.join(" and ") + ". Add the secrets in Cloudflare, or pick a platform that is set up." });
      }
      const job = { id: randToken(9), created: Date.now(), by: ADM.name || "owner", msg: { title, body, url: link, i18n }, audience, test, cursor: null, scanned: 0, sent: 0, failed: 0, pruned: 0, errors: [], done: false };
      await pushJobRun(env, job);
      return partnerJson(200, { ok:true, job: pushJobPublic(job) });
    }
    if (sub === "admin/push/run" && request.method === "POST") {
      let b; try { b = await request.json(); } catch (e) { return partnerJson(400, { ok:false, error:"bad json" }); }
      const id = String(b.id || "").replace(/[^\w-]/g, "");
      let job = null; try { job = JSON.parse((await env.ENTITLEMENTS.get("pushjob:" + id)) || "null"); } catch (e) {}
      if (!job) return partnerJson(404, { ok:false, error:"job not found" });
      if (!job.done) await pushJobRun(env, job);
      return partnerJson(200, { ok:true, job: pushJobPublic(job) });
    }
    return partnerJson(404, { ok:false, error:"unknown push endpoint" });
  }
  // ── v91: Patternly Plus revenue (owner only) ──────────────────────────────
  // GET admin/revenue?from=YYYY-MM-DD&to=YYYY-MM-DD
  // Three sources, merged per day and per platform, reported in GBP:
  //   web     : Shopify orders carrying a Plus SKU (shop currency = GBP)
  //   ios/android, up to REV_HISTORY_UNTIL : RevenueCat daily export (USD)
  //   ios/android, after that              : the live rev: ledger (v90)
  if (sub === "admin/revenue" && request.method === "GET") {
    if (!adminOk) return partnerJson(401, { ok:false, error:"admin key required" });
    if (!ADM.master) return partnerJson(403, { ok:false, error:"Only the owner can see revenue." });
    const dayOk = s => /^\d{4}-\d{2}-\d{2}$/.test(s) && !isNaN(Date.parse(s + "T00:00:00Z"));
    const today = new Date().toISOString().slice(0, 10);
    let from = String(url.searchParams.get("from") || "").trim();
    let to = String(url.searchParams.get("to") || "").trim();
    if (!dayOk(to)) to = today;
    if (!dayOk(from)) from = new Date(Date.parse(to + "T00:00:00Z") - 29 * 86400000).toISOString().slice(0, 10);
    if (from > to) { const t = from; from = to; to = t; }
    const fromMs = Date.parse(from + "T00:00:00Z"), toMs = Date.parse(to + "T23:59:59.999Z");
    const fx = Number(env.FX_USD_GBP) > 0 ? Number(env.FX_USD_GBP) : REV_FX_USD_GBP;
    const r2 = v => Math.round(v * 100) / 100;

    // v145: iosPat/androidPat = the part of ios/android that is pay-per-pattern
    // (patternly_pattern_*), so Studio can show Plus and pattern sales apart.
    const days = new Map();   // d -> {web,ios,android, webN,iosN,androidN, iosPat,androidPat, iosPatN,androidPatN}
    const day = d => { let x = days.get(d); if (!x) { x = { d, web:0, ios:0, android:0, webN:0, iosN:0, androidN:0, iosPat:0, androidPat:0, iosPatN:0, androidPatN:0 }; days.set(d, x); } return x; };
    const counts = { web:{ new:0, renewal:0, refund:0 }, ios:{ new:0, renewal:0, refund:0, trial:0, pattern:0, patternRefund:0 }, android:{ new:0, renewal:0, refund:0, trial:0, pattern:0, patternRefund:0 } };
    const netPat = { ios:0, android:0 };
    const net = { ios:0, android:0, iosKnown:true, androidKnown:true };
    const notes = [];

    // 1. history (USD -> GBP)
    for (const h of REV_HISTORY) {
      if (h[0] < from || h[0] > to || h[0] > REV_HISTORY_UNTIL) continue;
      const x = day(h[0]);
      x.ios += h[1] * fx; x.iosN += h[2]; x.android += h[3] * fx; x.androidN += h[4];
      net.ios += h[1] * fx * REV_HISTORY_TAKEHOME; net.android += h[3] * fx * REV_HISTORY_TAKEHOME;
    }
    if (from <= REV_HISTORY_UNTIL) notes.push("Store figures up to " + REV_HISTORY_UNTIL + " come from the RevenueCat export (new/renewal split not available for those days).");

    // 2. live ledger
    if (env.ENTITLEMENTS) {
      const startKey = "rev:" + String(Math.max(fromMs, Date.parse(REV_HISTORY_UNTIL + "T00:00:00Z") + 86400000)).padStart(13, "0");
      const endKey = "rev:" + String(toMs).padStart(13, "0") + ":\uffff";
      let cursor;
      for (let page = 0; page < 20; page++) {
        const listed = await env.ENTITLEMENTS.list({ prefix: "rev:", limit: 1000, cursor });
        for (const k of listed.keys) {
          if (k.name < startKey || k.name > endKey) continue;
          const m = k.metadata || {};
          if (m.e && m.e !== "PRODUCTION") continue;
          const plat = m.s === "APP_STORE" || m.s === "MAC_APP_STORE" ? "ios" : m.s === "PLAY_STORE" || m.s === "AMAZON" ? "android" : null;
          if (!plat) continue;
          const ms = Number(k.name.slice(4, 17)) || 0;
          const d = new Date(ms).toISOString().slice(0, 10);
          const x = day(d);
          const gbp = (m.cur === "GBP" && m.amt != null) ? m.amt : (m.usd != null ? m.usd * fx : 0);
          const isRefund = m.t === "REFUND" || gbp < 0;
          const isPat = PPP_PRODUCT_RE.test(String(m.p || ""));   // v145: one-time pattern unlock, not Plus
          if (isPat) {
            if (isRefund) counts[plat].patternRefund++;
            else if (m.t === "INITIAL_PURCHASE" || m.t === "NON_RENEWING_PURCHASE") counts[plat].pattern++;
            else continue;
            x[plat + "Pat"] += gbp; x[plat + "PatN"] += isRefund ? -1 : 1;
          }
          else if (isRefund) { counts[plat].refund++; }
          else if (m.t === "INITIAL_PURCHASE" || m.t === "NON_RENEWING_PURCHASE") { counts[plat].new++; if (m.tc) counts[plat].trial++; }
          else if (m.t === "RENEWAL" || m.t === "PRODUCT_CHANGE") { counts[plat].renewal++; }
          else continue;                         // cancellations, billing issues etc. carry no money
          x[plat] += gbp; x[plat + "N"] += isRefund ? -1 : 1;
          const share = m.tk != null ? m.tk : REV_HISTORY_TAKEHOME;
          if (m.tk == null) net[plat + "Known"] = false;
          net[plat] += gbp * share;
          if (isPat) netPat[plat] += gbp * share;
        }
        if (!listed.list_complete) cursor = listed.cursor; else break;
      }
    }

    // 3. Shopify web orders with a Plus SKU
    let webErr = null;
    try {
      const plans = plusPlans(env);
      const skuQ = [...plans.keys()].map(s => "sku:" + s).join(" OR ");
      const q = "(" + skuQ + ") AND created_at:>=" + from + " AND created_at:<=" + to;
      const seen = new Map();   // email -> count of earlier plus orders in range (new vs renewal)
      let cursor = null;
      for (let page = 0; page < 20; page++) {
        const data = await adminQuery(env, REV_ORDERS_QUERY, { q, cursor });
        const orders = data && data.orders;
        if (!orders) break;
        for (const o of orders.nodes) {
          const d = String(o.createdAt).slice(0, 10);
          if (d < from || d > to) continue;
          let amt = 0, hasPlus = false, voided = false;
          for (const li of o.lineItems.nodes) {
            if (!li.sku || !plans.has(String(li.sku).trim().toUpperCase())) continue;
            hasPlus = true;
            if (lineIsVoid(o, li)) { voided = true; continue; }
            const unit = li.discountedUnitPriceSet && li.discountedUnitPriceSet.shopMoney ? Number(li.discountedUnitPriceSet.shopMoney.amount) : 0;
            amt += unit * (li.quantity | 0);
          }
          if (!hasPlus) continue;
          const x = day(d);
          if (voided && amt === 0) { counts.web.refund++; continue; }
          x.web += amt; x.webN++;
          const em = String((o.customer && o.customer.email) || o.email || "").toLowerCase();
          const prior = em ? (seen.get(em) || 0) : 0;
          if (em) seen.set(em, prior + 1);
          if (prior > 0 || (o.customer && (o.customer.numberOfOrders | 0) > 1)) counts.web.renewal++; else counts.web.new++;
        }
        if (!orders.pageInfo.hasNextPage) break;
        cursor = orders.pageInfo.endCursor;
      }
    } catch (e) { webErr = e.message || String(e); }
    if (webErr) notes.push("Shopify web figures unavailable: " + webErr);

    // 4. active subscribers right now
    const active = { ios:0, android:0, storeUnknown:0, web:null };
    if (env.ENTITLEMENTS) {
      try {
        let cursor;
        for (let page = 0; page < 5; page++) {
          const listed = await env.ENTITLEMENTS.list({ prefix: "plusiap:", limit: 1000, cursor });
          for (const k of listed.keys) {
            let rec = null; try { rec = JSON.parse((await env.ENTITLEMENTS.get(k.name)) || "null"); } catch (e) {}
            // v92: a subscription always carries an expiry; records without one
            // (or already past it) are stale and do not count.
            if (!rec || !rec.active || !(rec.expiresMs > Date.now())) continue;
            let st = rec.store || "";
            // Records written before v91 have no store. Play Store product ids
            // are "subscription:base-plan"; Apple ids never contain a colon.
            if (!st && rec.productId) st = String(rec.productId).indexOf(":") >= 0 ? "PLAY_STORE" : "APP_STORE";
            if (st === "APP_STORE" || st === "MAC_APP_STORE") active.ios++;
            else if (st === "PLAY_STORE" || st === "AMAZON") active.android++;
            else active.storeUnknown++;
          }
          if (!listed.list_complete) cursor = listed.cursor; else break;
        }
      } catch (e) {}
    }
    // v92: web subscribers = distinct customers with a paid, non-refunded Plus
    // order still inside its window (same rule plusFromOrders uses to unlock).
    try {
      const plans = plusPlans(env);
      const lookback = Math.max(...plans.values());
      const since = new Date(Date.now() - lookback * 86400000).toISOString().slice(0, 10);
      const q = "(" + [...plans.keys()].map(s => "sku:" + s).join(" OR ") + ") AND created_at:>=" + since;
      const until = new Map();
      let cursor = null;
      for (let page = 0; page < 20; page++) {
        const data = await adminQuery(env, REV_ORDERS_QUERY, { q, cursor });
        const orders = data && data.orders;
        if (!orders) break;
        for (const o of orders.nodes) {
          const em = String((o.customer && o.customer.email) || o.email || "").trim().toLowerCase();
          if (!em) continue;
          const t = Date.parse(o.createdAt) || 0;
          for (const li of o.lineItems.nodes) {
            const w = li.sku ? plans.get(String(li.sku).trim().toUpperCase()) : undefined;
            if (w === undefined || lineIsVoid(o, li)) continue;
            const u = t + w * 86400000;
            if (u > (until.get(em) || 0)) until.set(em, u);
          }
        }
        if (!orders.pageInfo.hasNextPage) break;
        cursor = orders.pageInfo.endCursor;
      }
      const now = Date.now();
      active.web = [...until.values()].filter(u => u > now).length;
    } catch (e) { active.web = null; }

    const series = [...days.values()].sort((a, b) => a.d < b.d ? -1 : 1).map(x => ({ d:x.d, web:r2(x.web), ios:r2(x.ios), android:r2(x.android), webN:x.webN, iosN:x.iosN, androidN:x.androidN, iosPat:r2(x.iosPat), androidPat:r2(x.androidPat), iosPatN:x.iosPatN, androidPatN:x.androidPatN }));
    const totals = { web:0, ios:0, android:0, webN:0, iosN:0, androidN:0, iosPat:0, androidPat:0, iosPatN:0, androidPatN:0 };
    for (const x of days.values()) for (const k of Object.keys(totals)) totals[k] += x[k] || 0;
    for (const k of ["web","ios","android","iosPat","androidPat"]) totals[k] = r2(totals[k]);
    totals.all = r2(totals.web + totals.ios + totals.android);
    totals.allN = totals.webN + totals.iosN + totals.androidN;
    return partnerJson(200, { ok:true, from, to, currency:"GBP", fxUsdGbp: fx, totals, series, counts,
      net: { ios: r2(net.ios), android: r2(net.android), iosPat: r2(netPat.ios), androidPat: r2(netPat.android), iosEstimated: !net.iosKnown || from <= REV_HISTORY_UNTIL, androidEstimated: !net.androidKnown || from <= REV_HISTORY_UNTIL, storeTakeHomeAssumed: REV_HISTORY_TAKEHOME },
      active, notes });
  }
  // ── v145: revenue per customer (owner only) ───────────────────────────────
  // GET admin/revenue/customers?from=YYYY-MM-DD&to=YYYY-MM-DD
  // One row per customer who paid in the range: Plus (store + Shopify web) and
  // pay-per-pattern purchases kept apart, the patterns each one bought, and
  // whether Plus is running for them right now. Studio filters and searches it.
  if (sub === "admin/revenue/customers" && request.method === "GET") {
    if (!adminOk) return partnerJson(401, { ok:false, error:"admin key required" });
    if (!ADM.master) return partnerJson(403, { ok:false, error:"Only the owner can see revenue." });
    if (!env.ENTITLEMENTS) return partnerJson(503, { ok:false, error:"storage not configured" });
    const dayOk = s => /^\d{4}-\d{2}-\d{2}$/.test(s) && !isNaN(Date.parse(s + "T00:00:00Z"));
    const today = new Date().toISOString().slice(0, 10);
    let from = String(url.searchParams.get("from") || "").trim();
    let to = String(url.searchParams.get("to") || "").trim();
    if (!dayOk(to)) to = today;
    if (!dayOk(from)) from = new Date(Date.parse(to + "T00:00:00Z") - 29 * 86400000).toISOString().slice(0, 10);
    if (from > to) { const t = from; from = to; to = t; }
    const fromMs = Date.parse(from + "T00:00:00Z"), toMs = Date.parse(to + "T23:59:59.999Z");
    const fx = Number(env.FX_USD_GBP) > 0 ? Number(env.FX_USD_GBP) : REV_FX_USD_GBP;
    const r2 = v => Math.round(v * 100) / 100;
    const rows = new Map();   // cid (or "e:<email>" for a web order without an account) -> row
    const row = id => { let r = rows.get(id); if (!r) { r = { cid: id.startsWith("e:") ? "" : id, email: id.startsWith("e:") ? id.slice(2) : "", name: "", last: 0, plats: [], plus: { gbp:0, n:0, refund:0 }, pattern: { gbp:0, n:0, refund:0, items: [] }, plusNow: null }; rows.set(id, r); } return r; };
    const addPlat = (r, p) => { if (r.plats.indexOf(p) < 0) r.plats.push(p); };
    const notes = [];

    // 1. store purchases from the live ledger (rev:, v90)
    const startKey = "rev:" + String(fromMs).padStart(13, "0");
    const endKey = "rev:" + String(toMs).padStart(13, "0") + ":\uffff";
    let cursor;
    for (let page = 0; page < 20; page++) {
      const listed = await env.ENTITLEMENTS.list({ prefix: "rev:", limit: 1000, cursor });
      for (const k of listed.keys) {
        if (k.name < startKey || k.name > endKey) continue;
        const m = k.metadata || {};
        if (m.e && m.e !== "PRODUCTION") continue;
        const plat = m.s === "APP_STORE" || m.s === "MAC_APP_STORE" ? "ios" : m.s === "PLAY_STORE" || m.s === "AMAZON" ? "android" : null;
        if (!plat || !m.u) continue;
        const gbp = (m.cur === "GBP" && m.amt != null) ? m.amt : (m.usd != null ? m.usd * fx : 0);
        const isRefund = m.t === "REFUND" || gbp < 0;
        const isPat = PPP_PRODUCT_RE.test(String(m.p || ""));
        if (!isRefund && !["INITIAL_PURCHASE", "NON_RENEWING_PURCHASE", "RENEWAL", "PRODUCT_CHANGE"].includes(m.t)) continue;
        const r = row(String(m.u));
        const b = isPat ? r.pattern : r.plus;
        b.gbp += gbp; if (isRefund) b.refund++; else b.n++;
        addPlat(r, plat);
        r.last = Math.max(r.last, Number(k.name.slice(4, 17)) || 0);
      }
      if (!listed.list_complete) cursor = listed.cursor; else break;
    }
    if (from <= REV_HISTORY_UNTIL) notes.push("Store sales before " + REV_HISTORY_UNTIL + " came from a RevenueCat export without customers, so they are not listed here.");

    // 2. Shopify web Plus orders
    try {
      const plans = plusPlans(env);
      const q = "(" + [...plans.keys()].map(s => "sku:" + s).join(" OR ") + ") AND created_at:>=" + from + " AND created_at:<=" + to;
      let oc = null;
      for (let page = 0; page < 20; page++) {
        const data = await adminQuery(env, REV_ORDERS_QUERY, { q, cursor: oc });
        const orders = data && data.orders;
        if (!orders) break;
        for (const o of orders.nodes) {
          const d = String(o.createdAt).slice(0, 10);
          if (d < from || d > to) continue;
          let amt = 0, hasPlus = false, voided = false;
          for (const li of o.lineItems.nodes) {
            if (!li.sku || !plans.has(String(li.sku).trim().toUpperCase())) continue;
            hasPlus = true;
            if (lineIsVoid(o, li)) { voided = true; continue; }
            const unit = li.discountedUnitPriceSet && li.discountedUnitPriceSet.shopMoney ? Number(li.discountedUnitPriceSet.shopMoney.amount) : 0;
            amt += unit * (li.quantity | 0);
          }
          if (!hasPlus) continue;
          const em = String((o.customer && o.customer.email) || o.email || "").trim().toLowerCase();
          const cid = o.customer && o.customer.id ? String(o.customer.id).replace(/^gid:\/\/shopify\/Customer\//, "") : "";
          if (!cid && !em) continue;
          const r = row(cid || "e:" + em);
          if (!r.email && em) r.email = em;
          if (voided && amt === 0) r.plus.refund++; else { r.plus.gbp += amt; r.plus.n++; }
          addPlat(r, "web");
          r.last = Math.max(r.last, Date.parse(o.createdAt) || 0);
        }
        if (!orders.pageInfo.hasNextPage) break;
        oc = orders.pageInfo.endCursor;
      }
    } catch (e) { notes.push("Shopify web orders unavailable: " + (e.message || String(e))); }

    // 3. per customer: patterns bought (ppbuy:), Plus in the app right now (plusiap:)
    const list = [...rows.values()].sort((a, b) => b.last - a.last).slice(0, 1000);
    if (rows.size > 1000) notes.push("Showing the 1,000 most recent customers of " + rows.size + ". Pick a shorter range to see the rest.");
    for (const r of list) {
      if (!r.cid) continue;
      if (r.pattern.n || r.pattern.refund) {
        for (const b of await pppBuys(env, r.cid)) {
          if (!(b.ts >= fromMs - 3600000 && b.ts <= toMs + 3600000)) continue;
          r.pattern.items.push({ key: b.used || "", band: b.b | 0, ts: b.ts || 0, refunded: !!b.rf });
        }
      }
      try {
        const ia = JSON.parse((await env.ENTITLEMENTS.get("plusiap:" + r.cid)) || "null");
        if (ia && ia.active && ia.expiresMs > Date.now()) r.plusNow = { until: ia.expiresMs, plan: ia.plan || null };
      } catch (e) {}
    }
    // kit titles for the patterns, emails and names from Shopify
    const skus = new Set();
    for (const r of list) for (const it of r.pattern.items) if (it.key.startsWith("k:")) skus.add(it.key.slice(2));
    const titles = {};
    for (const s of skus) { try { titles[s] = await kitTitleFor(env, s); } catch (e) {} }
    for (const r of list) for (const it of r.pattern.items) { if (it.key.startsWith("k:")) { it.sku = it.key.slice(2); it.title = titles[it.sku] || ""; } else if (it.key) it.upload = true; }
    const ids = list.filter(r => /^\d{1,20}$/.test(r.cid)).map(r => r.cid);   // RevenueCat anonymous ids are not Shopify customers
    for (let i = 0; i < ids.length; i += 50) {
      try {
        const d = await adminQuery(env, REV_CUSTOMER_NODES_QUERY, { ids: ids.slice(i, i + 50).map(id => "gid://shopify/Customer/" + id) });
        for (const n of (d && d.nodes) || []) {
          if (!n || !n.id) continue;
          const r = rows.get(String(n.id).replace(/^gid:\/\/shopify\/Customer\//, ""));
          if (!r) continue;
          if (n.email) r.email = String(n.email).toLowerCase();
          r.name = [n.firstName, n.lastName].filter(Boolean).join(" ");
        }
      } catch (e) { notes.push("Some customer names could not be read from Shopify."); break; }
    }
    for (const r of list) {
      r.plus.gbp = r2(r.plus.gbp); r.pattern.gbp = r2(r.pattern.gbp);
      r.kind = (r.plus.n || r.plus.refund) && (r.pattern.n || r.pattern.refund) ? "both" : (r.pattern.n || r.pattern.refund) ? "pattern" : "plus";
    }
    return partnerJson(200, { ok:true, from, to, currency:"GBP", customers: list, total: rows.size, notes });
  }
  if (sub === "admin/users" && request.method === "GET") {
    if (!adminOk) return partnerJson(401, { ok:false, error:"admin key required" });
    if (!ADM.master) return partnerJson(403, { ok:false, error:"Only the owner can manage team users." });
    if (!env.PARTNERS) return partnerJson(503, { ok:false, error:"partner system not configured" });
    const users = [];
    let cursor;
    for (let page = 0; page < 5; page++) {
      const listed = await env.PARTNERS.list({ prefix: "user:", limit: 1000, cursor });
      for (const k of listed.keys) {
        let rec = null;
        try { rec = JSON.parse((await env.PARTNERS.get(k.name)) || "null"); } catch (e) {}
        if (!rec) continue;
        users.push({ uid: k.name.slice(5), name: rec.name || "", email: rec.email || "", owner: rec.owner === true, scopes: Array.isArray(rec.scopes) ? rec.scopes : [],
          hint: rec.hint || "", hasPassword: !!(rec.pw && rec.pw.hash), created: +rec.created || 0, lastSeen: +rec.lastSeen || 0 });
      }
      if (!listed.list_complete) cursor = listed.cursor; else break;
    }
    users.sort((a, b) => a.name.localeCompare(b.name));
    return partnerJson(200, { ok:true, users, scopes: USER_SCOPES });
  }
  if (sub === "admin/user-create" && request.method === "POST") {
    if (!adminOk) return partnerJson(401, { ok:false, error:"admin key required" });
    if (!ADM.master) return partnerJson(403, { ok:false, error:"Only the owner can manage team users." });
    if (!env.PARTNERS) return partnerJson(503, { ok:false, error:"partner system not configured" });
    let body = {}; try { body = await request.json(); } catch (e) {}
    const name = String(body.name || "").trim().slice(0, 60);
    if (!name) return partnerJson(400, { ok:false, error:"Give the user a name." });
    const owner = body.owner === true;
    let scopes = (Array.isArray(body.scopes) ? body.scopes : []).map(s => String(s).toLowerCase()).filter(s => USER_SCOPES.includes(s));
    if (owner) scopes = USER_SCOPES.slice();
    if (!scopes.length) return partnerJson(400, { ok:false, error:"Tick at least one permission." });
    // v87: email + one-time set-up link. The user picks their own password.
    const email = normEmail(body.email);
    if (!emailOk(email)) return partnerJson(400, { ok:false, error:"Enter a valid email address." });
    if (await env.PARTNERS.get("uemail:" + email)) return partnerJson(409, { ok:false, error:"A user with that email already exists." });
    const uid = randAlpha(10);
    const rec = { name, email, scopes, owner, created: Date.now(), lastSeen: 0 };
    await env.PARTNERS.put("user:" + uid, JSON.stringify(rec));
    await env.PARTNERS.put("uemail:" + email, uid);
    const setup = await setupLinkMake(env, uid, url);
    const emailed = await setupEmailSend(env, { to: email, name, link: setup, kind: "staff" });
    return partnerJson(200, { ok:true, uid, name, email, scopes, owner, setup, emailed,
      note: emailed ? "An invitation email with the set-up link went to " + email + "." : "Send this link to " + name + ". It works once, for 48 hours, and lets them choose their password." });
  }
  if (sub === "admin/user-reset" && request.method === "POST") {
    if (!adminOk) return partnerJson(401, { ok:false, error:"admin key required" });
    if (!ADM.master) return partnerJson(403, { ok:false, error:"Only the owner can manage team users." });
    if (!env.PARTNERS) return partnerJson(503, { ok:false, error:"partner system not configured" });
    let body = {}; try { body = await request.json(); } catch (e) {}
    const uid = String(body.uid || "").trim();
    const rec = uid ? await userGet(env, uid) : null;
    if (!rec) return partnerJson(404, { ok:false, error:"no such user" });
    await sessionsRevoke(env, uid);                 // a reset signs them out everywhere
    const setup = await setupLinkMake(env, uid, url);
    const emailed = await setupEmailSend(env, { to: rec.email, name: rec.name, link: setup, kind: "staff" });
    return partnerJson(200, { ok:true, uid, setup, emailed, note: emailed ? "A reset email went to " + rec.email + "." : "Send this link to " + (rec.name || "the user") + " \u2014 it works once, for 48 hours." });
  }
  if (sub === "admin/user-update" && request.method === "POST") {
    if (!adminOk) return partnerJson(401, { ok:false, error:"admin key required" });
    if (!ADM.master) return partnerJson(403, { ok:false, error:"Only the owner can manage team users." });
    if (!env.PARTNERS) return partnerJson(503, { ok:false, error:"partner system not configured" });
    let body = {}; try { body = await request.json(); } catch (e) {}
    const uid = String(body.uid || "").trim();
    let rec = null;
    try { rec = JSON.parse((await env.PARTNERS.get("user:" + uid)) || "null"); } catch (e) {}
    if (!uid || !rec) return partnerJson(404, { ok:false, error:"no such user" });
    if (typeof body.name === "string" && body.name.trim()) rec.name = body.name.trim().slice(0, 60);
    if (typeof body.email === "string" && normEmail(body.email) && normEmail(body.email) !== rec.email) {
      const ne = normEmail(body.email);
      if (!emailOk(ne)) return partnerJson(400, { ok:false, error:"Enter a valid email address." });
      if (await env.PARTNERS.get("uemail:" + ne)) return partnerJson(409, { ok:false, error:"A user with that email already exists." });
      if (rec.email) await env.PARTNERS.delete("uemail:" + rec.email);
      await env.PARTNERS.put("uemail:" + ne, uid);
      rec.email = ne;
    }
    if (typeof body.owner === "boolean" && body.owner !== (rec.owner === true)) {
      if (!body.owner && rec.owner === true && ADM.uid === uid) return partnerJson(400, { ok:false, error:"You can\u2019t remove your own owner access. Ask another owner." });
      rec.owner = body.owner;
      if (body.owner) rec.scopes = USER_SCOPES.slice();
      if (body.owner) await sessionsRevoke(env, uid);   // force a fresh session with the new role
    }
    if (Array.isArray(body.scopes) && rec.owner !== true) {
      const scopes = body.scopes.map(s => String(s).toLowerCase()).filter(s => USER_SCOPES.includes(s));
      if (!scopes.length) return partnerJson(400, { ok:false, error:"Tick at least one permission." });
      rec.scopes = scopes;
    }
    await env.PARTNERS.put("user:" + uid, JSON.stringify(rec));
    return partnerJson(200, { ok:true, uid, name: rec.name, email: rec.email || "", owner: rec.owner === true, scopes: rec.scopes });
  }
  if (sub === "admin/user-revoke" && request.method === "POST") {
    if (!adminOk) return partnerJson(401, { ok:false, error:"admin key required" });
    if (!ADM.master) return partnerJson(403, { ok:false, error:"Only the owner can manage team users." });
    if (!env.PARTNERS) return partnerJson(503, { ok:false, error:"partner system not configured" });
    let body = {}; try { body = await request.json(); } catch (e) {}
    const uid = String(body.uid || "").trim();
    const urec = uid ? await userGet(env, uid) : null;
    if (!urec) return partnerJson(404, { ok:false, error:"no such user" });
    if (ADM.uid === uid) return partnerJson(400, { ok:false, error:"You can\u2019t revoke your own account." });
    if (urec.email) await env.PARTNERS.delete("uemail:" + urec.email);
    await sessionsRevoke(env, uid);
    // Find and delete any legacy key entry so the user is locked out at once.
    let cursor;
    for (let page = 0; page < 5; page++) {
      const listed = await env.PARTNERS.list({ prefix: "ukey:", limit: 1000, cursor });
      for (const k of listed.keys) {
        if ((await env.PARTNERS.get(k.name)) === uid) await env.PARTNERS.delete(k.name);
      }
      if (!listed.list_complete) cursor = listed.cursor; else break;
    }
    await env.PARTNERS.delete("user:" + uid);
    return partnerJson(200, { ok:true, uid, revoked:true, note:"They are signed out everywhere immediately." });
  }

  // ── admin: brand management (v70) — powers the Studio's Admin mode ────────
  // Everything here is guarded by PARTNER_ADMIN_KEY; brand keys never reach it.
  if (sub === "admin/brands" && request.method === "GET") {
    if (!adminOk) return partnerJson(401, { ok:false, error:"admin key required" });
    { const d = scopeDenied(ADM, "brands"); if (d) return d; }
    if (!env.PARTNERS) return partnerJson(503, { ok:false, error:"partner system not configured" });
    const kitsByPrefix = {};
    try {
      for (const e of await partnerManifestRaw(env)) {
        if (!e || typeof e.sku !== "string") continue;
        const p = e.sku.toUpperCase().split("-")[0];
        kitsByPrefix[p] = (kitsByPrefix[p] || 0) + 1;
      }
    } catch (e) {}
    // v78: activation per brand — how many real customers are stitching each
    // brand's kits, and when the newest sync happened. Progress records are
    // read only for partner (dashed) SKUs, so the Luca-S catalogue's progress
    // keys are skipped from the key name alone and cost nothing here.
    const actByPrefix = {};
    try {
      if (env.ENTITLEMENTS) {
        let pcur;
        for (let pg = 0; pg < 5; pg++) {
          const plist = await env.ENTITLEMENTS.list({ prefix: "prog:", limit: 1000, cursor: pcur });
          for (const pk of plist.keys) {
            const parts = pk.name.split(":");
            if (parts.length < 3) continue;
            const psku = parts[parts.length - 1].toUpperCase();
            const dash = psku.indexOf("-");
            if (dash <= 0) continue;                       // Luca-S kit — no brand row
            const pfx2 = psku.slice(0, dash);
            const cid2 = parts.slice(1, -1).join(":");
            const a = actByPrefix[pfx2] || (actByPrefix[pfx2] = { c: new Set(), last: 0 });
            a.c.add(cid2);
            try {
              const rec2 = JSON.parse((await env.ENTITLEMENTS.get(pk.name)) || "null");
              if (rec2 && +rec2.ts > a.last) a.last = +rec2.ts;
            } catch (e) {}
          }
          if (!plist.list_complete) pcur = plist.cursor; else break;
        }
      }
    } catch (e) {}
    const brands = [];
    let cursor;
    for (let page = 0; page < 5; page++) {
      const listed = await env.PARTNERS.list({ limit: 1000, cursor });
      for (const k of listed.keys) {
        let rec = null;
        try { rec = JSON.parse((await env.PARTNERS.get(k.name)) || "null"); } catch (e) {}
        if (!rec || !rec.prefix) continue;
        const prefix = String(rec.prefix).toUpperCase();
        brands.push({
          key: k.name, brand: rec.brand || "", prefix,
          email: rec.email || "", buy: rec.buy || "",
          limit: (Number.isFinite(+rec.limit) && +rec.limit > 0) ? +rec.limit : 200,
          kits: kitsByPrefix[prefix] || 0,
          customers: (actByPrefix[prefix] && actByPrefix[prefix].c.size) || 0,
          lastActive: (actByPrefix[prefix] && actByPrefix[prefix].last) || 0,
          hasPassword: !!(rec.pw && rec.pw.hash), lastSeen: +rec.lastSeen || 0   // v95
        });
      }
      if (!listed.list_complete) cursor = listed.cursor; else break;
    }
    brands.sort((a, b) => a.brand.localeCompare(b.brand));
    return partnerJson(200, { ok:true, brands });
  }

  if (sub === "admin/create" && request.method === "POST") {
    if (!adminOk) return partnerJson(401, { ok:false, error:"admin key required" });
    { const d = scopeDenied(ADM, "brands"); if (d) return d; }
    if (!env.PARTNERS) return partnerJson(503, { ok:false, error:"partner system not configured" });
    let body = {}; try { body = await request.json(); } catch (e) {}
    const brand = String(body.brand || "").replace(/[<>]/g, "").trim().slice(0, 40);
    const prefix = String(body.prefix || "").trim().toUpperCase();
    const email = String(body.email || "").trim().toLowerCase();
    const buy = String(body.buy || "").trim();
    const limit = +body.limit;
    if (!brand) return partnerJson(400, { ok:false, error:"Give the brand a name." });
    if (!/^[A-Z0-9]{2,6}$/.test(prefix)) return partnerJson(400, { ok:false, error:"Prefix: 2–6 letters or digits, e.g. RTO." });
    if (!email || email.indexOf("@") <= 0) return partnerJson(400, { ok:false, error:"Enter the partner’s sign-in email." });
    if (buy && !/^https:\/\//i.test(buy)) return partnerJson(400, { ok:false, error:"The shop link must start with https://" });
    // One prefix = one brand, forever — it walls storage and customers apart.
    let cursor;
    for (let page = 0; page < 5; page++) {
      const listed = await env.PARTNERS.list({ limit: 1000, cursor });
      for (const k of listed.keys) {
        try {
          const rec = JSON.parse((await env.PARTNERS.get(k.name)) || "null");
          if (rec && String(rec.prefix).toUpperCase() === prefix) {
            return partnerJson(400, { ok:false, error:"Prefix " + prefix + " is already used by " + (rec.brand || "another brand") + "." });
          }
        } catch (e) {}
      }
      if (!listed.list_complete) cursor = listed.cursor; else break;
    }
    const A = "23456789ABCDEFGHJKMNPQRSTUVWXYZ";
    let key = null;
    for (let tries = 0; tries < 3 && !key; tries++) {
      const b = new Uint8Array(12); crypto.getRandomValues(b);
      let s = ""; for (const x of b) s += A[x % A.length];
      const cand = "PK-" + prefix + "-" + s;
      if (!(await env.PARTNERS.get(cand))) key = cand;
    }
    if (!key) return partnerJson(500, { ok:false, error:"could not generate a key" });
    const rec = { brand, prefix, email };
    if (buy) rec.buy = buy;
    if (Number.isFinite(limit) && limit > 0) rec.limit = Math.floor(limit);
    await env.PARTNERS.put(key, JSON.stringify(rec));
    if (email) await env.PARTNERS.put("pemail:" + normEmail(email), key);
    // v95: the partner signs in with email + password; hand back a set-up link.
    const setupLink = await setupLinkMakeFor(env, { pkey: key });
    const emailed = await setupEmailSend(env, { to: email, name: brand, brand, link: setupLink, kind: "partner" });
    return partnerJson(200, { ok:true, key, brand, prefix, email, setupLink, emailed,
      note: emailed ? "An invitation email with the set-up link went to " + email + "." : "Send the partner the set-up link — they choose their password there. The brand key is shown in their account." });
  }
  // v95: a fresh password set-up link for an existing brand (48 h, single use)
  if (sub === "admin/brand-setup-link" && request.method === "POST") {
    if (!adminOk) return partnerJson(401, { ok:false, error:"admin key required" });
    { const d = scopeDenied(ADM, "brands"); if (d) return d; }
    if (!env.PARTNERS) return partnerJson(503, { ok:false, error:"partner system not configured" });
    let body = {}; try { body = await request.json(); } catch (e) {}
    const key = String(body.key || "").trim();
    let rec = null; try { if (brandKeyOk(key)) rec = JSON.parse((await env.PARTNERS.get(key)) || "null"); } catch (e) {}   // v123
    if (!rec || !rec.prefix) return partnerJson(404, { ok:false, error:"no such brand key" });
    if (rec.email) await env.PARTNERS.put("pemail:" + normEmail(rec.email), key);
    const link = await setupLinkMakeFor(env, { pkey: key });
    const emailed = await setupEmailSend(env, { to: rec.email, name: rec.brand, brand: rec.brand, link, kind: "partner" });
    return partnerJson(200, { ok:true, link, emailed, email: rec.email || "", brand: rec.brand || "", hasPassword: !!rec.pw });
  }

  if (sub === "admin/update-brand" && request.method === "POST") {
    if (!adminOk) return partnerJson(401, { ok:false, error:"admin key required" });
    { const d = scopeDenied(ADM, "brands"); if (d) return d; }
    if (!env.PARTNERS) return partnerJson(503, { ok:false, error:"partner system not configured" });
    let body = {}; try { body = await request.json(); } catch (e) {}
    const key = String(body.key || "").trim();
    let rec = null;
    try { if (brandKeyOk(key)) rec = JSON.parse((await env.PARTNERS.get(key)) || "null"); } catch (e) {}   // v123: this route edits brands only, never a team user or any other record
    if (!rec || !rec.prefix) return partnerJson(404, { ok:false, error:"no such brand key" });
    if (body.email !== undefined) {
      const email = String(body.email || "").trim().toLowerCase();
      if (!email || email.indexOf("@") <= 0) return partnerJson(400, { ok:false, error:"bad email" });
      if (rec.email && normEmail(rec.email) !== email) { try { await env.PARTNERS.delete("pemail:" + normEmail(rec.email)); } catch (e) {} }
      rec.email = email;
      await env.PARTNERS.put("pemail:" + email, key);
    }
    if (body.buy !== undefined) {
      const buy = String(body.buy || "").trim();
      if (buy && !/^https:\/\//i.test(buy)) return partnerJson(400, { ok:false, error:"The shop link must start with https://" });
      rec.buy = buy;
    }
    if (body.limit !== undefined) {
      const limit = +body.limit;
      if (!Number.isFinite(limit) || limit <= 0) return partnerJson(400, { ok:false, error:"bad limit" });
      rec.limit = Math.floor(limit);
    }
    if (body.brand !== undefined) {
      const brand = String(body.brand || "").replace(/[<>]/g, "").trim().slice(0, 40);
      if (!brand) return partnerJson(400, { ok:false, error:"bad brand name" });
      rec.brand = brand;
    }
    await env.PARTNERS.put(key, JSON.stringify(rec));
    return partnerJson(200, { ok:true, key, brand: rec.brand, prefix: rec.prefix, email: rec.email, buy: rec.buy || "", limit: rec.limit || 200 });
  }

  if (sub === "admin/revoke" && request.method === "POST") {
    if (!adminOk) return partnerJson(401, { ok:false, error:"admin key required" });
    { const d = scopeDenied(ADM, "brands"); if (d) return d; }
    if (!env.PARTNERS) return partnerJson(503, { ok:false, error:"partner system not configured" });
    let body = {}; try { body = await request.json(); } catch (e) {}
    const key = String(body.key || "").trim();
    let brec = null; try { if (brandKeyOk(key)) brec = JSON.parse((await env.PARTNERS.get(key)) || "null"); } catch (e) {}   // v123: brands only
    if (!brec || !brec.prefix) return partnerJson(404, { ok:false, error:"no such brand key" });
    await env.PARTNERS.delete(key);
    return partnerJson(200, { ok:true, revoked: key,
      note: "Sign-in and uploads stop immediately. The brand’s published kits stay live — hide or remove them separately if needed." });
  }

  // v79: read and clear stored partner applications.
  if (sub === "admin/applications" && request.method === "GET") {
    if (!adminOk) return partnerJson(401, { ok:false, error:"admin key required" });
    { const d = scopeDenied(ADM, "brands"); if (d) return d; }
    if (!env.PARTNERS) return partnerJson(503, { ok:false, error:"partner system not configured" });
    const apps = [];
    try {
      const listed = await env.PARTNERS.list({ prefix: "app:", limit: 250 });
      for (const k of listed.keys) {
        try {
          const rec = JSON.parse((await env.PARTNERS.get(k.name)) || "null");
          if (rec) apps.push({ id: k.name, brand: rec.brand || "", email: rec.email || "", website: rec.website || "", message: rec.message || "", ts: rec.ts || 0 });
        } catch (e) {}
      }
    } catch (e) {}
    apps.sort((a, b) => b.ts - a.ts);
    return partnerJson(200, { ok:true, applications: apps });
  }
  if (sub === "admin/application-delete" && request.method === "POST") {
    if (!adminOk) return partnerJson(401, { ok:false, error:"admin key required" });
    { const d = scopeDenied(ADM, "brands"); if (d) return d; }
    let body = null; try { body = await request.json(); } catch (e) {}
    const id = String((body && body.id) || "");
    if (!/^app:/.test(id)) return partnerJson(400, { ok:false, error:"bad id" });
    try { await env.PARTNERS.delete(id); } catch (e) {}
    return partnerJson(200, { ok:true });
  }

  // v80: the Luca-S QR style (with ?prefix= the admin reads any brand's).
  if (sub === "admin/qr-style" && request.method === "GET") {
    if (!adminOk) return partnerJson(401, { ok:false, error:"admin key required" });
    { const d = scopeDenied(ADM, "branding"); if (d) return d; }
    if (!env.PATTERNS) return partnerJson(503, { ok:false, error:"pattern store not configured" });
    const pfx = String(url.searchParams.get("prefix") || "").trim().toUpperCase();
    if (pfx && !/^[A-Z0-9]{2,6}$/.test(pfx)) return partnerJson(400, { ok:false, error:"bad prefix" });
    const obj = await env.PATTERNS.get("brand-assets/" + (pfx || "_lucas") + "/qr-style.json");
    if (!obj) return partnerJson(200, { ok:true, found:false });
    try { return partnerJson(200, { ok:true, found:true, style: JSON.parse(await obj.text()) }); }
    catch (e) { return partnerJson(200, { ok:true, found:false }); }
  }
  if (sub === "admin/qr-style" && request.method === "POST") {
    if (!adminOk) return partnerJson(401, { ok:false, error:"admin key required" });
    { const d = scopeDenied(ADM, "branding"); if (d) return d; }
    if (!env.PATTERNS) return partnerJson(503, { ok:false, error:"pattern store not configured" });
    let body = null; try { body = await request.json(); } catch (e) {}
    const style = partnerCleanQrStyle(body);
    if (!style) return partnerJson(400, { ok:false, error:"bad style" });
    await env.PATTERNS.put("brand-assets/_lucas/qr-style.json", JSON.stringify(style), { httpMetadata: { contentType: "application/json" } });
    return partnerJson(200, { ok:true });
  }

  // v76: the Luca-S logo (brand-assets/_lucas/logo.png) for admin-side QR
  // downloads; with ?prefix= the admin can read any brand's logo so partner
  // kits keep their own branding in the admin views too.
  if (sub === "admin/logo" && request.method === "GET") {
    if (!adminOk) return partnerJson(401, { ok:false, error:"admin key required" });
    { const d = scopeDenied(ADM, "branding"); if (d) return d; }
    if (!env.PATTERNS) return partnerJson(503, { ok:false, error:"pattern store not configured" });
    const pfx = String(url.searchParams.get("prefix") || "").trim().toUpperCase();
    if (pfx && !/^[A-Z0-9]{2,6}$/.test(pfx)) return partnerJson(400, { ok:false, error:"bad prefix" });
    const obj = await env.PATTERNS.get("brand-assets/" + (pfx || "_lucas") + "/logo.png");
    if (!obj) return partnerJson(404, { ok:true, found:false });
    return new Response(obj.body, { headers: { "content-type": "image/png", "cache-control": "no-store" } });
  }
  if (sub === "admin/logo" && request.method === "POST") {
    if (!adminOk) return partnerJson(401, { ok:false, error:"admin key required" });
    { const d = scopeDenied(ADM, "branding"); if (d) return d; }
    if (!env.PATTERNS) return partnerJson(503, { ok:false, error:"pattern store not configured" });
    let form = null;
    try { form = await request.formData(); } catch (e) {
      return partnerJson(400, { ok:false, error:"Expected a multipart form upload." });
    }
    if (String(form.get("remove") || "") === "1") {
      try { await env.PATTERNS.delete("brand-assets/_lucas/logo.png"); } catch (e) {}
      return partnerJson(200, { ok:true, removed:true });
    }
    const logo = form.get("logo");
    if (!logo || typeof logo.arrayBuffer !== "function" || !logo.size) return partnerJson(400, { ok:false, error:"Attach a PNG logo." });
    if (logo.size > 1000000) return partnerJson(400, { ok:false, error:"The logo is over 1 MB." });
    const buf = await logo.arrayBuffer();
    const sig = new Uint8Array(buf.slice(0, 8));
    const pngOk = sig.length === 8 && [137,80,78,71,13,10,26,10].every((v,i) => sig[i] === v);
    if (!pngOk) return partnerJson(400, { ok:false, error:"The logo must be a PNG image." });
    await env.PATTERNS.put("brand-assets/_lucas/logo.png", buf, { httpMetadata: { contentType: "image/png" } });
    return partnerJson(200, { ok:true });
  }

  // v75: upload a Luca-S kit's pattern from the admin hub — no more Cloudflare
  // dashboard. Luca-S SKUs carry no dash, and this endpoint refuses any dashed
  // SKU: the exact mirror of partner scoping (which can ONLY write dashed,
  // prefixed keys), so the two pipelines cannot touch each other's folders.
  // Re-uploading the same SKU replaces the pattern file.
  if (sub === "admin/upload" && request.method === "POST") {
    if (!adminOk) return partnerJson(401, { ok:false, error:"admin key required" });
    { const d = scopeDenied(ADM, "patterns"); if (d) return d; }
    if (!env.PATTERNS) return partnerJson(503, { ok:false, error:"pattern store not configured" });
    let form = null;
    try { form = await request.formData(); } catch (e) {
      return partnerJson(400, { ok:false, error:"Expected a multipart form upload." });
    }
    const sku = String(form.get("sku") || "").trim().toUpperCase();
    if (!/^[A-Z0-9]{2,24}$/.test(sku)) return partnerJson(400, { ok:false, error:"SKU must be 2–24 letters or digits with no dash (dashed SKUs belong to partner brands)." });
    // v81: optional title + cover. With a title the kit goes live in the app
    // immediately (staged through the same manifest partner kits use); without
    // one it stays "Awaiting Shopify" as before. Both are temporary skins:
    // Shopify wins on SKU collision at catalogue build, and linking deletes
    // the staging entry, so the product's title/photo/buy take over cleanly.
    const title = partnerCleanTitle(form.get("title"));
    const cover = form.get("cover");
    let coverExt = null, coverBuf = null, coverType = null;
    if (cover && typeof cover.arrayBuffer === "function" && cover.size > 0) {
      const t = String(cover.type || "").toLowerCase();
      coverExt = t === "image/jpeg" ? "jpg" : t === "image/png" ? "png" : t === "image/webp" ? "webp" : null;
      if (!coverExt) return partnerJson(400, { ok:false, error:"Cover must be a JPG, PNG or WebP image." });
      if (cover.size > 3000000) return partnerJson(400, { ok:false, error:"Cover image is over 3 MB." });
      coverBuf = await cover.arrayBuffer(); coverType = t;
    }
    // v82: everything except the SKU is optional. The same call registers a
    // bare SKU (codes and QR work from the SKU alone), adds or replaces the
    // .Ptly, legend, cover or title later - attach only what changes; what's
    // omitted is left untouched.
    const ptly = form.get("ptly");
    let ptlyBuf = null;
    if (ptly && typeof ptly.arrayBuffer === "function" && ptly.size > 0) {
      if (ptly.size > 8000000) return partnerJson(400, { ok:false, error:"The pattern file is over 8 MB." });
      ptlyBuf = await ptly.arrayBuffer();
      const magic = new Uint8Array(ptlyBuf.slice(0, 6));
      const isPtnly = magic.length === 6 && String.fromCharCode(...magic) === "PTNLY1";
      let looksXml = false;
      if (!isPtnly) {
        const head = new TextDecoder().decode(ptlyBuf.slice(0, 4096)).replace(/[\u0000\ufffd]/g, "");
        looksXml = head.indexOf("<") >= 0 && /chart|oxs|palette/i.test(head);
      }
      if (!isPtnly && !looksXml) return partnerJson(400, { ok:false, error:"That doesn\u2019t look like a .Ptly file — export it from the converter first." });
    }
    // v77: optional colour legend (PDF), validated BEFORE anything is written so
    // a bad legend never leaves a half-published kit. Stored as <SKU>/legend.pdf
    // — the tracker's Legend button appears whenever that file exists.
    let legendBuf = null;
    const legend = form.get("legend");
    if (legend && typeof legend.arrayBuffer === "function" && legend.size > 0) {
      if (legend.size > 15000000) return partnerJson(400, { ok:false, error:"The legend PDF is over 15 MB." });
      legendBuf = await legend.arrayBuffer();
      const lhead = new Uint8Array(legendBuf.slice(0, 5));
      if (!(lhead.length === 5 && String.fromCharCode(...lhead) === "%PDF-")) {
        return partnerJson(400, { ok:false, error:"The legend must be a PDF file." });
      }
    }
    if (ptlyBuf) await env.PATTERNS.put(sku + "/pattern.Ptly", ptlyBuf, { httpMetadata: { contentType: "application/xml" } });
    if (legendBuf) await env.PATTERNS.put(sku + "/legend.pdf", legendBuf, { httpMetadata: { contentType: "application/pdf" } });
    if (coverBuf) await env.PATTERNS.put(sku + "/cover." + coverExt, coverBuf, { httpMetadata: { contentType: coverType } });
    // v82: does the kit have a chart after this call? If not, drop a tiny
    // marker so the SKU appears in the admin list ("no pattern file yet")
    // even with an empty folder. Dot-files are invisible to the catalogue's
    // readiness scan, so a reserved kit can never open half-made in the app.
    let hasFile = !!ptlyBuf;
    if (!hasFile) {
      try { hasFile = !!(env.PATTERNS.head ? await env.PATTERNS.head(sku + "/pattern.Ptly") : await env.PATTERNS.get(sku + "/pattern.Ptly")); } catch (e) {}
      if (!hasFile) {
        try { await env.PATTERNS.put(sku + "/.reserved", JSON.stringify({ reservedAt: new Date().toISOString() }), { httpMetadata: { contentType: "application/json" } }); } catch (e) {}
      }
    }
    let staged = false;
    {
      const list = await partnerManifestRaw(env);
      const idx = list.findIndex(e => e && typeof e.sku === "string" && e.sku.toUpperCase() === sku);
      const prev = idx >= 0 ? list[idx] : null;
      // v82: keep the staging entry through partial updates - a new title
      // replaces the old one, but replacing only the file or cover must not
      // wipe an existing title.
      if (title || prev) {
        const entry = {
          sku,
          title: title || (prev && prev.title) || "",
          brand: "Luca-S",
          buy: (prev && prev.buy) || "",
          image: coverBuf ? ("https://luca-s.com/apps/patternly/patterns/" + sku + "/cover." + coverExt) : ((prev && prev.image) || ""),
          live: prev ? (prev.live !== false) : true,
          uploadedAt: new Date().toISOString()
        };
        if (idx >= 0) list[idx] = entry; else list.push(entry);
        await partnerManifestWrite(env, list);
        staged = true;
      }
    }
    // v133: "Free in the app" tick in the Studio's add / edit form (off by default).
    // "1" = free for everyone, "0" = not free; a caller that sends no field (the
    // Pattern Assistant upload) leaves the current setting alone.
    const freeField = String(form.get("free") || "");
    let free = await isFreeKit(env, sku);
    if ((freeField === "1" || freeField === "0") && (freeField === "1") !== free) {
      try { await freeKitSet(env, sku, freeField === "1"); free = freeField === "1"; } catch (e) { console.warn("free kit set failed:", e.message); }
    }
    let code = null; try { code = await codeFor(sku, env); } catch (e) {}
    const link = await lucaLinkSku(env, sku);
    return partnerJson(200, { ok:true, sku, free, code: code || "", legend: !!legendBuf, staged, hasFile,
      note: (hasFile ? "" : "No pattern file yet — the kit can\u2019t open in the app until you add the .Ptly (codes and QR already work). ") + link.note,
      linked: link.linked });
  }

  // v133: switch a kit free in the app (any kit: Luca-S or partner).
  if (sub === "admin/free" && request.method === "POST") {
    if (!adminOk) return partnerJson(401, { ok:false, error:"admin key required" });
    { const d = scopeDenied(ADM, "patterns"); if (d) return d; }
    let body = null; try { body = await request.json(); } catch (e) {}
    const sku = String((body && body.sku) || "").trim().toUpperCase();
    if (!/^[A-Z0-9][A-Z0-9-]{0,30}$/.test(sku)) return partnerJson(400, { ok:false, error:"bad sku" });
    try {
      const list = await freeKitSet(env, sku, !!(body && body.free));
      return partnerJson(200, { ok:true, sku, free: list.indexOf(sku) !== -1, count: list.length });
    } catch (e) { return partnerJson(503, { ok:false, error:"Could not save: " + e.message }); }
  }

  // v83: grant or revoke catalogue placement for a partner kit.
  if (sub === "admin/list" && request.method === "POST") {
    if (!adminOk) return partnerJson(401, { ok:false, error:"admin key required" });
    { const d = scopeDenied(ADM, "patterns"); if (d) return d; }
    let body = null; try { body = await request.json(); } catch (e) {}
    const sku = String((body && body.sku) || "").trim().toUpperCase();
    if (!sku || sku.indexOf("-") <= 0) return partnerJson(400, { ok:false, error:"Only partner kits have a listing switch - Luca-S kits are always browsable." });
    const list = await partnerManifestRaw(env);
    const idx = list.findIndex(e => e && typeof e.sku === "string" && e.sku.toUpperCase() === sku);
    if (idx < 0) return partnerJson(404, { ok:false, error:"unknown sku" });
    list[idx].listed = !!(body && body.listed);
    await partnerManifestWrite(env, list);
    return partnerJson(200, { ok:true, sku, listed: list[idx].listed });
  }

  // v75: (re)try pointing the Shopify product at an already-uploaded folder.
  if (sub === "admin/link" && request.method === "POST") {
    if (!adminOk) return partnerJson(401, { ok:false, error:"admin key required" });
    { const d = scopeDenied(ADM, "patterns"); if (d) return d; }
    let body = null; try { body = await request.json(); } catch (e) {}
    const sku = String((body && body.sku) || "").trim().toUpperCase();
    if (!/^[A-Z0-9]{2,24}$/.test(sku)) return partnerJson(400, { ok:false, error:"bad sku" });
    const link = await lucaLinkSku(env, sku);
    return partnerJson(200, { ok:true, sku, linked: link.linked, note: link.note });
  }

  if (sub === "admin/patterns" && request.method === "GET") {
    if (!adminOk) return partnerJson(401, { ok:false, error:"admin key required" });
    { const d = scopeDenied(ADM, "patterns") && scopeDenied(ADM, "kitfiles"); if (d) return d; }   // v119: Kit files reads it for the legend QR
    // v143: staged Luca-S kits link themselves to their Shopify product.
    try { const job = lucaAutoLink(env).catch(e => console.warn("autolink failed:", e.message)); if (context && context.waitUntil) context.waitUntil(job); } catch (e) {}
    const list = await partnerManifestRaw(env);
    // v142: read the Shopify catalogue first. A Studio staging entry whose SKU
    // already has its Shopify product (patternly.pattern metafield set, e.g. by
    // hand or by the Hub rather than the Link button) is linked: the app uses
    // the Shopify product, so the row must not say "not linked".
    let lucaCat = [];
    try { lucaCat = await lucaKitsRaw(env); } catch (e) { console.warn("luca catalogue read failed:", e.message); }
    const lucaBy = new Map();
    for (const k of lucaCat) if (k && k.sku && !lucaBy.has(k.sku.toUpperCase())) lucaBy.set(k.sku.toUpperCase(), k);
    const out = [];
    for (const e of list) {
      if (!e || !e.sku) continue;
      // v71: the team sees each kit's access code and QR link too, so support
      // can resend a code without the Kit Link Generator. Admin-guarded.
      let code = null;
      try { code = await codeFor(e.sku, env); } catch (er) {}
      // v81: a dashless manifest entry is a staged Luca-S kit - live in the
      // app on Studio data, not yet handed over to a Shopify product.
      const staged = String(e.sku).indexOf("-") < 0;
      const shop = staged ? lucaBy.get(String(e.sku).toUpperCase()) : null;   // v142
      if (shop) {
        out.push({
          sku: e.sku, title: shop.title || e.title || "", brand: shop.brand || "Luca-S", luca: true,
          live: true, image: shop.image || e.image || "", buy: shop.url || "", uploadedAt: e.uploadedAt || "",
          code: code || "",
          link: code ? "https://luca-s.com/apps/patternly?sku=" + encodeURIComponent(e.sku) + "&code=" + encodeURIComponent(code) + "#tracker" : ""
        });
        continue;
      }
      out.push({
        sku: e.sku, title: e.title || "", brand: e.brand || (staged ? "Luca-S" : ""),
        luca: staged || undefined, unlinked: (staged && e.shopify !== true) || undefined,
        linkNote: staged ? (e.linkNote || "") : undefined,
        staged: staged || undefined,
        listed: staged ? undefined : (e.listed === true),
        live: e.live !== false, image: e.image || "", buy: e.buy || "", uploadedAt: e.uploadedAt || "",
        code: code || "",
        link: code ? "https://luca-s.com/apps/patternly?sku=" + encodeURIComponent(e.sku) + "&code=" + encodeURIComponent(code) + "#tracker" : ""
      });
    }
        // v74: Luca-S catalogue kits appear too — read-only rows so support can
    // grab any kit's access code, QR and insert card from one screen. They're
    // managed in Shopify/R2, so no hide/remove for them; the row carries
    // luca:true and the Studio hides those buttons.
    try {
      const seen = new Set(out.map(k => String(k.sku).toUpperCase()));
      for (const k of lucaCat) {   // v142: read once above
        if (seen.has(k.sku.toUpperCase())) continue;
        seen.add(k.sku.toUpperCase());
        let code = null;
        try { code = await codeFor(k.sku, env); } catch (er) {}
        out.push({
          sku: k.sku, title: k.title, brand: k.brand || "Luca-S", luca: true,
          live: true, image: k.image, buy: k.url, uploadedAt: "",
          code: code || "",
          link: code ? "https://luca-s.com/apps/patternly?sku=" + encodeURIComponent(k.sku) + "&code=" + encodeURIComponent(code) + "#tracker" : ""
        });
      }
    } catch (e) { console.warn("luca catalogue merge failed:", e.message); }
    // v75: folders in the bucket that no catalogue lists yet — Luca-S kits
    // uploaded ahead of their Shopify product ("Awaiting Shopify"). Codes and
    // QR work from day one because they derive from the SKU alone.
    try {
      const seen2 = new Set(out.map(k => String(k.sku).toUpperCase()));
      // v82: scan raw folders rather than only chart-ready ones, so a SKU
      // registered without its .Ptly yet (a .reserved marker) is listed too,
      // flagged hasFile:false. brand-assets and partner folders carry a dash
      // and are skipped from the name alone.
      const chartBy = new Map();                 // UPPER folder -> has a chart
      let fcur;
      for (let pg = 0; pg < 10; pg++) {
        const listed = await env.PATTERNS.list({ limit: 1000, cursor: fcur });
        for (const obj of listed.objects) {
          const slash = obj.key.indexOf("/");
          if (slash <= 0) continue;
          const folder = obj.key.slice(0, slash);
          if (folder.includes("-")) continue;
          const up = folder.toUpperCase();
          const leaf = obj.key.slice(slash + 1).toLowerCase();
          const chart = leaf.endsWith(".ptly") || leaf === "chart.pdf";
          chartBy.set(up, (chartBy.get(up) || false) || chart);
        }
        if (!listed.truncated) break; else fcur = listed.cursor;
      }
      for (const r of out) if (r.unlinked) r.hasFile = chartBy.get(String(r.sku).toUpperCase()) === true;
      for (const [up, hasFile] of chartBy) {
        if (seen2.has(up)) continue;
        seen2.add(up);
        let code = null;
        try { code = await codeFor(up, env); } catch (er) {}
        out.push({
          sku: up, title: "", brand: "Luca-S", luca: true, awaiting: true, hasFile,
          live: false, image: "", buy: "", uploadedAt: "",
          code: code || "",
          link: code ? "https://luca-s.com/apps/patternly?sku=" + encodeURIComponent(up) + "&code=" + encodeURIComponent(code) + "#tracker" : ""
        });
      }
    } catch (e) { console.warn("awaiting scan failed:", e.message); }
    try { const free = new Set(await freeKitList(env)); for (const r of out) if (free.has(String(r.sku).toUpperCase())) r.free = true; } catch (e) {}   // v133
    return partnerJson(200, { ok:true, patterns: out, freeKits: true });
  }

  // v71: program-wide customer views for the Luca-S team. Full email addresses
  // — this is Luca-S's own customer data, seen by Luca-S staff, never by
  // partner brands. ?prefix=HJ narrows to one brand; without it EVERY kit with
  // progress is included, Luca-S catalogue kits too, so this doubles as the
  // support console for your own kits.
  if (sub === "admin/customers" && request.method === "GET") {
    if (!adminOk) return partnerJson(401, { ok:false, error:"admin key required" });
    { const d = scopeDenied(ADM, "customers"); if (d) return d; }
    if (!env.ENTITLEMENTS) return partnerJson(503, { ok:false, error:"progress store not configured" });
    const prefix = String(url.searchParams.get("prefix") || "").trim().toUpperCase();
    const titles = await partnerTitleMap(env);
    // v74: Luca-S kits get their real titles (the partner manifest only knows
    // partner kits). Only fetched when Luca-S rows can appear (no prefix).
    if (!prefix) {
      try { for (const k of await lucaKitsRaw(env)) { const s = k.sku.toUpperCase(); if (!(s in titles)) titles[s] = k.title; } } catch (e) {}
    }
    const byCustomer = new Map();
    let cursor;
    for (let page = 0; page < 5; page++) {
      const listed = await env.ENTITLEMENTS.list({ prefix: "prog:", limit: 1000, cursor });
      for (const k of listed.keys) {
        const parts = k.name.split(":");
        if (parts.length < 3) continue;
        const sku = parts[parts.length - 1].toUpperCase();
        if (prefix && !sku.startsWith(prefix + "-")) continue;
        const cid = parts.slice(1, -1).join(":");
        const raw = await env.ENTITLEMENTS.get(k.name);
        if (!raw) continue;
        let rec; try { rec = JSON.parse(raw); } catch (e) { continue; }
        if (!byCustomer.has(cid)) byCustomer.set(cid, []);
        byCustomer.get(cid).push(partnerProgSummary(sku, rec, titles));
      }
      if (!listed.list_complete) cursor = listed.cursor; else break;
    }
    const ids = [...byCustomer.keys()].slice(0, 250);
    const emails = ids.length ? await partnerResolveEmails(env, ids) : {};
    const customers = ids.map(cid => {
      const kits = byCustomer.get(cid);
      kits.sort((a, b) => b.lastActive - a.lastActive);
      return { email: emails[cid] || "", customerId: cid, kits, lastActive: kits.length ? kits[0].lastActive : 0 };
    });
    customers.sort((a, b) => b.lastActive - a.lastActive);
    return partnerJson(200, { ok:true, customers, truncated: byCustomer.size > ids.length });
  }

  if (sub === "admin/customer-lookup" && request.method === "POST") {
    if (!adminOk) return partnerJson(401, { ok:false, error:"admin key required" });
    { const d = scopeDenied(ADM, "customers"); if (d) return d; }
    if (!env.ENTITLEMENTS) return partnerJson(503, { ok:false, error:"progress store not configured" });
    let body = {}; try { body = await request.json(); } catch (e) {}
    const email = String(body.email || "").trim().toLowerCase();
    if (!email || email.indexOf("@") <= 0) return partnerJson(400, { ok:false, error:"Enter the customer\u2019s email address." });
    let cid = null;
    try {
      const d = await adminQuery(env, CUSTOMER_BY_EMAIL_QUERY, { q: "email:" + email });
      const node = d && d.customers && d.customers.edges && d.customers.edges[0] && d.customers.edges[0].node;
      if (node && node.id) cid = String(node.id).replace(/^gid:\/\/shopify\/Customer\//, "");
    } catch (e) {
      return partnerJson(503, { ok:false, error:"Customer lookup is unavailable right now \u2014 try again shortly." });
    }
    if (!cid) return partnerJson(200, { ok:true, found:false });
    const titles = await partnerTitleMap(env);
    // v74: Luca-S kit titles for the lookup view too.
    try { for (const k of await lucaKitsRaw(env)) { const s = k.sku.toUpperCase(); if (!(s in titles)) titles[s] = k.title; } } catch (e) {}
    const kits = [];
    let cursor;
    for (let page = 0; page < 3; page++) {
      const listed = await env.ENTITLEMENTS.list({ prefix: "prog:" + cid + ":", limit: 1000, cursor });
      for (const k of listed.keys) {
        const sku = k.name.split(":").pop().toUpperCase();
        const raw = await env.ENTITLEMENTS.get(k.name);
        if (!raw) continue;
        try { kits.push(partnerProgSummary(sku, JSON.parse(raw), titles)); } catch (e) {}
      }
      if (!listed.list_complete) cursor = listed.cursor; else break;
    }
    if (!kits.length) return partnerJson(200, { ok:true, found:false });
    kits.sort((a, b) => b.lastActive - a.lastActive);
    return partnerJson(200, { ok:true, found:true, email, customerId: cid, kits });
  }

  if (sub === "pending" && request.method === "GET") {
    if (!adminOk) return partnerJson(401, { ok:false, error:"admin key required" });
    { const d = scopeDenied(ADM, "patterns"); if (d) return d; }
    const list = await partnerManifestRaw(env);
    return partnerJson(200, { ok:true, pending: list.filter(e => e && e.live === false) });
  }
  if (sub === "remove" && request.method === "POST") {
    if (!adminOk) return partnerJson(401, { ok:false, error:"admin key required" });
    { const d = scopeDenied(ADM, "patterns"); if (d) return d; }
    let body = {}; try { body = await request.json(); } catch (e) {}
    const sku = String(body.sku || "").trim().toUpperCase();
    const ok = await partnerRemoveKit(env, sku);
    if (!ok) return partnerJson(404, { ok:false, error:"no such kit" });
    return partnerJson(200, { ok:true, sku, removed:true });
  }
  if (sub === "approve" && request.method === "POST") {
    if (!adminOk) return partnerJson(401, { ok:false, error:"admin key required" });
    { const d = scopeDenied(ADM, "patterns"); if (d) return d; }
    let body = {}; try { body = await request.json(); } catch (e) {}
    const sku = String(body.sku || "").trim().toUpperCase();
    const list = await partnerManifestRaw(env);
    const e = list.find(x => x && typeof x.sku === "string" && x.sku.toUpperCase() === sku);
    if (!e) return partnerJson(404, { ok:false, error:"no such kit" });
    e.live = body.live !== false;
    await partnerManifestWrite(env, list);
    return partnerJson(200, { ok:true, sku: e.sku, live: e.live });
  }

  if (sub === "admin/progress-download" && request.method === "POST") {
    if (!adminOk) return partnerJson(401, { ok:false, error:"admin key required" });
    { const d = scopeDenied(ADM, "customers"); if (d) return d; }
    if (!env.ENTITLEMENTS) return partnerJson(503, { ok:false, error:"progress store not configured" });
    let body = {}; try { body = await request.json(); } catch (e) {}
    const sku = String(body.sku || "").trim().toUpperCase();
    if (!/^[A-Z0-9_-]{1,40}$/.test(sku)) return partnerJson(400, { ok:false, error:"bad sku" });
    let cid = String(body.customerId || "").trim();
    let email = String(body.email || "").trim().toLowerCase();
    if (!cid && email) {
      try {
        const d = await adminQuery(env, CUSTOMER_BY_EMAIL_QUERY, { q: "email:" + email });
        const node = d && d.customers && d.customers.edges && d.customers.edges[0] && d.customers.edges[0].node;
        if (node && node.id) cid = String(node.id).replace(/^gid:\/\/shopify\/Customer\//, "");
      } catch (e) {
        return partnerJson(503, { ok:false, error:"Customer lookup is unavailable right now — try again shortly." });
      }
    }
    if (!cid) return partnerJson(200, { ok:true, found:false });
    if (!email) {
      try { email = (await partnerResolveEmails(env, [cid]))[cid] || ""; } catch (e) {}
    }
    let rec = null;
    try { rec = JSON.parse((await env.ENTITLEMENTS.get("prog:" + cid + ":" + sku)) || "null"); } catch (e) {}
    if (!rec) return partnerJson(200, { ok:true, found:false });
    return partnerJson(200, { ok:true, found:true, email, customerId: cid, sku, exported: new Date().toISOString(), progress: rec });
  }

  return partnerJson(404, { ok:false, error:"unknown partner endpoint" });
}

// v133: catalogue entries carry free:true for the Tracker's FREE filter and badge.
async function markFreeKits(list, env) {
  try {
    const free = new Set(await freeKitList(env));
    for (const k of list) if (k && k.sku && free.has(String(k.sku).toUpperCase())) k.free = true;
  } catch (e) {}
  return list;
}
async function serveCatalogue(auth, request, url, env) {
  // The catalogue listing is open; only the pattern files are gated.
  let kits = null;
  try {
    kits = await buildCatalogue(env);
  } catch (e) {
    console.warn("catalogue build failed, falling back to stored kits.json:", e.message);
  }
  if (kits) {
    let listed = kits;
    try {
      const ready = await readySkus(env);
      if (ready) {
        const hidden = kits.filter(k => !ready.has(k.sku)).map(k => k.sku);
        if (hidden.length) {
          console.log("catalogue: tagged but no files yet — " + hidden.join(", "));
        }
        listed = kits.filter(k => ready.has(k.sku));
        // Tell the client which kits carry a single pattern.ptly, so it fetches
        // that exact-data file directly (no legend needed) instead of the
        // chart+legend PDFs. Kits without one keep the two-file flow untouched,
        // so both routes coexist and can be chosen per design.
        for (const k of listed) {
          const ptlyKey = ready.get(k.sku);
          if (ptlyKey) {
            k.ptly = true;
            k.files = Object.assign({}, k.files, { ptly: ptlyKey });
          }
        }
      }
    } catch (e) {
      // If the bucket can't be listed, show everything rather than nothing —
      // a card that fails on click beats an empty shop.
      console.warn("readySkus failed, listing all tagged kits:", e.message);
    }
    try {
      let ready2 = null;
      try { ready2 = await readySkus(env); } catch (e) {}
      mergePartnerKits(listed, await partnerKits(env), ready2);
    } catch (e) { console.warn("partner merge failed:", e.message); }
    await markFreeKits(listed, env);   // v133
    return new Response(JSON.stringify({ kits: listed }), {
      headers: { "content-type": "application/json", "cache-control": "no-store" }
    });
  }
  // Fallback: whatever kits.json is still in the bucket, plus partner kits so
  // a Shopify outage never hides partner catalogues (they don't depend on it).
  if (env.PATTERNS) {
    const obj = await env.PATTERNS.get("kits.json");
    if (obj) {
      try {
        const data = JSON.parse(await obj.text());
        const listed = Array.isArray(data) ? data : (data.kits || []);
        mergePartnerKits(listed, await partnerKits(env), null);
        await markFreeKits(listed, env);   // v133
        return new Response(JSON.stringify({ kits: listed }), {
          headers: { "content-type": "application/json", "cache-control": "no-store" }
        });
      } catch (e) {
        console.warn("fallback merge failed, serving stored file:", e.message);
        const again = await env.PATTERNS.get("kits.json");
        const headers = new Headers();
        again.writeHttpMetadata(headers);
        headers.set("content-type", "application/json");
        headers.set("cache-control", "no-store");
        return new Response(again.body, { headers });
      }
    }
  }
  return new Response(JSON.stringify({ kits: [] }), {
    headers: { "content-type": "application/json", "cache-control": "no-store" }
  });
}

// ── Entitlement: does this customer own this pattern? ─────────────────────
// The proxy already tells us WHO they are — logged_in_customer_id, signed by
// Shopify, so it cannot be forged. This adds WHAT THEY BOUGHT.
//
// Lookup is by EMAIL, not customer id. A shop using email-code sign-in keys
// everything to the address, and a guest checkout under the same address ends
// up on the same customer record — querying by email catches both, where
// customer_id alone would miss guest orders.
//
// Needs, in addition to the catalogue vars:
//   SHOPIFY_CLIENT_ID / SHOPIFY_CLIENT_SECRET   from the app's Credentials
// Scopes: read_customers, read_orders — and read_all_orders once Shopify
// approves it, without which only the last 60 days of orders are visible.
//
// Leave the client vars unset and entitlement is simply off: the access code
// remains the only gate, so nothing breaks while approval is pending.

const _cache = new Map();                       // key -> {v, exp}
function cacheGet(k) {
  const hit = _cache.get(k);
  if (hit && hit.exp > Date.now()) return hit.v;
  if (hit) _cache.delete(k);
  return null;
}
function cacheSet(k, v, ttlMs) {
  if (_cache.size > 500) _cache.clear();        // isolate-local, keep it bounded
  _cache.set(k, { v, exp: Date.now() + ttlMs });
}

async function adminToken(env) {
  // A permanent token from a legacy custom app wins outright: no OAuth, no
  // expiry, no organization requirement. The client-credentials path below is
  // kept as a fallback, but it only works when the app and the store are in
  // the same Shopify org — a Partner-org app talking to a production store
  // gets "shop_not_permitted", which is exactly what this store returns.
  if (env.SHOPIFY_ADMIN_TOKEN) return env.SHOPIFY_ADMIN_TOKEN;

  const cached = cacheGet("admin_token");
  if (cached) return cached;
  const store = env.SHOPIFY_STORE;
  const id = env.SHOPIFY_CLIENT_ID, secret = env.SHOPIFY_CLIENT_SECRET;
  if (!store || !id || !secret) return null;
  // JSON first; if the endpoint rejects the shape, retry form-encoded. Which
  // one Shopify wants has moved around, and one retry is cheaper than a
  // debugging round trip.
  let resp = await fetch(`https://${store}/admin/oauth/access_token`, {
    method: "POST",
    headers: { "content-type": "application/json", "accept": "application/json" },
    body: JSON.stringify({
      grant_type: "client_credentials",
      client_id: id,
      client_secret: secret
    })
  });
  if (resp.status === 400) {
    resp = await fetch(`https://${store}/admin/oauth/access_token`, {
      method: "POST",
      headers: {
        "content-type": "application/x-www-form-urlencoded",
        "accept": "application/json"
      },
      body: new URLSearchParams({
        grant_type: "client_credentials",
        client_id: id,
        client_secret: secret
      }).toString()
    });
  }
  if (!resp.ok) {
    // Shopify names the reason (invalid_client, application_cannot_be_found,
    // …) and the reason is the whole diagnosis here, so pass it through rather
    // than reporting a bare status code.
    let detail = "";
    try { detail = (await resp.text()).slice(0, 300); } catch (e) {}
    throw new Error("admin token " + resp.status + (detail ? " — " + detail : ""));
  }
  const json = await resp.json();
  if (!json.access_token) throw new Error("admin token missing from response");
  // Re-mint well before any expiry rather than tracking it exactly.
  const ttl = Math.min(((json.expires_in || 3600) - 120) * 1000, 45 * 60 * 1000);
  cacheSet("admin_token", json.access_token, Math.max(ttl, 60000));
  return json.access_token;
}

async function adminQuery(env, query, variables) {
  const token = await adminToken(env);
  if (!token) return null;
  const version = env.SHOPIFY_API_VERSION || "2026-07";
  const resp = await fetch(`https://${env.SHOPIFY_STORE}/admin/api/${version}/graphql.json`, {
    method: "POST",
    headers: { "content-type": "application/json", "X-Shopify-Access-Token": token },
    body: JSON.stringify({ query, variables })
  });
  if (!resp.ok) throw new Error("admin API " + resp.status);
  const json = await resp.json();
  if (json.errors && json.errors.length) {
    throw new Error("admin API: " + json.errors.map(e => e.message).join("; "));
  }
  return json.data;
}

// Tags are fetched alongside the email because every caller already makes this
// round trip, so the subscription tag costs us nothing extra.
const CUSTOMER_EMAIL_QUERY = `
query CustomerEmail($id: ID!) { customer(id: $id) { email tags } }`;

// Billing history needs more per order than entitlement does: what it cost,
// and where the customer can read the invoice.
const ORDER_INVOICES_QUERY = `
query OrderInvoices($q: String!, $cursor: String) {
  orders(first: 50, query: $q, after: $cursor) {
    pageInfo { hasNextPage endCursor }
    nodes {
      name
      createdAt
      cancelledAt
      statusPageUrl
      displayFinancialStatus
      totalPriceSet { shopMoney { amount currencyCode } }
      lineItems(first: 100) {
        nodes { sku quantity refundableQuantity }
      }
    }
  }
}`;

const ORDER_SKUS_QUERY = `
query OrderSkus($q: String!, $cursor: String) {
  orders(first: 50, query: $q, after: $cursor) {
    pageInfo { hasNextPage endCursor }
    nodes {
      createdAt
      cancelledAt
      displayFinancialStatus
      lineItems(first: 100) {
        nodes { sku quantity refundableQuantity }
      }
    }
  }
}`;

// A line is void if its order was cancelled or fully refunded, or if every unit
// of that line has been refunded individually.
function lineIsVoid(order, li) {
  if (order.cancelledAt) return true;
  const fin = order.displayFinancialStatus;
  if (fin === "REFUNDED" || fin === "VOIDED") return true;
  if (fin === "PARTIALLY_REFUNDED") {
    const q = li.quantity | 0, r = li.refundableQuantity | 0;
    if (q > 0 && r === 0) return true;      // nothing left unrefunded on this line
  }
  return false;
}

// ── Permanent entitlement record ──────────────────────────────────────────
// read_orders only sees the last 60 days, so a purchase would silently expire:
// buy a kit in January, start stitching in April, and the pattern you own asks
// for a code. A 43,000-stitch project outlives that window by months, and so
// does changing phone.
//
// So entitlements LATCH. Every time the lookup runs it merges what it found
// into a permanent record, and the record is checked alongside the API. One
// visit while an order is still visible fixes that purchase forever — and
// because the whole SKU set is latched, not just the pattern being opened,
// loading Patternly once covers every kit on the account.
//
// Needs a KV namespace bound as ENTITLEMENTS. Without it everything still
// works, just without the permanence.
async function latchedSkus(customerId, env) {
  if (!env.ENTITLEMENTS) return null;
  try {
    const raw = await env.ENTITLEMENTS.get("cust:" + customerId);
    return raw ? new Set(JSON.parse(raw)) : new Set();
  } catch (e) {
    console.warn("latched read failed:", e.message);
    return null;
  }
}
// Remove entitlements that the store now says were never really bought.
async function unlatchSkus(customerId, skus, env) {
  if (!env.ENTITLEMENTS || !skus || !skus.size) return;
  try {
    const have = await latchedSkus(customerId, env);
    if (!have || !have.size) return;
    let changed = false;
    for (const s of skus) if (have.delete(s)) changed = true;
    if (changed) {
      await env.ENTITLEMENTS.put("cust:" + customerId, JSON.stringify([...have].sort()));
      console.log("revoked for " + customerId + ": " + [...skus].join(", "));
    }
  } catch (e) {
    console.warn("unlatch failed:", e.message);
  }
}
async function latchSkus(customerId, skus, env) {
  if (!env.ENTITLEMENTS || !skus || !skus.size) return;
  try {
    const have = (await latchedSkus(customerId, env)) || new Set();
    let added = false;
    for (const s of skus) if (!have.has(s)) { have.add(s); added = true; }
    if (added) {
      await env.ENTITLEMENTS.put("cust:" + customerId, JSON.stringify([...have].sort()));
      _cache.delete("owned:" + customerId);   // bust cache so the kit counts as owned right away
    }
  } catch (e) {
    console.warn("latch write failed:", e.message);
  }
}

// Every SKU this customer has bought, upper-cased. The union of what the API
// can still see and what we have already recorded permanently.
async function ownedSkus(customerId, env) {
  const ck = "owned:" + customerId;
  const cached = cacheGet(ck);
  if (cached) return cached;

  const latched = await latchedSkus(customerId, env);

  let who = null;
  try {
    who = await adminQuery(env, CUSTOMER_EMAIL_QUERY, {
      id: "gid://shopify/Customer/" + customerId
    });
  } catch (e) {
    // Shopify unreachable: the permanent record still stands on its own.
    console.warn("customer lookup failed, using latched only:", e.message);
    if (latched) { cacheSet(ck, latched, 5 * 60 * 1000); return latched; }
    throw e;
  }
  if (!who) return latched;                     // not configured
  const email = who.customer && who.customer.email;
  if (!email) return latched || new Set();

  const skus = new Set();     // kits genuinely paid for
  const voided = new Set();   // kits from cancelled or refunded lines
  let cursor = null;
  for (let page = 0; page < 10; page++) {       // up to 500 orders
    const data = await adminQuery(env, ORDER_SKUS_QUERY, {
      q: `email:${JSON.stringify(email)}`, cursor
    });
    const orders = data && data.orders;
    if (!orders) break;
    for (const o of orders.nodes) {
      for (const li of o.lineItems.nodes) {
        if (!li.sku) continue;
        const sku = String(li.sku).trim().toUpperCase();
        // The Plus subscription is NOT a kit and must never be latched. Kits
        // latch because ownership is permanent; a membership is the opposite —
        // it has to be able to lapse. Latching it would make one payment grant
        // the Tracker forever and make cancellation unenforceable. Plus is
        // judged fresh, on a rolling window, in plusFromOrders().
        if (isPlusSku(sku, env)) continue;
        if (lineIsVoid(o, li)) voided.add(sku);
        else skus.add(sku);
      }
    }
    if (!orders.pageInfo.hasNextPage) break;
    cursor = orders.pageInfo.endCursor;
  }
  // Cancelled or refunded revokes — including a kit latched earlier, so opening
  // a pattern and then refunding does not keep it forever. Buying the same kit
  // twice and cancelling one order is not a revocation: a live line for that
  // SKU always wins over a void one.
  const revoke = new Set([...voided].filter(sk => !skus.has(sk)));
  if (revoke.size) await unlatchSkus(customerId, revoke, env);

  await latchSkus(customerId, skus, env);
  if (latched) for (const s of latched) if (!revoke.has(s)) skus.add(s);
  cacheSet(ck, skus, 60 * 1000);                // 1 min: a fresh purchase should appear almost at once
  return skus;
}

// ── Plus subscription ─────────────────────────────────────────────────────
// Whether this customer may use the Stitch Tracker. Three ways in:
//   • an active Shopify subscription contract
//   • an unexpired free trial, started from the pricing page
//   • an override list, so testing does not require a live subscription
//
// Membership is read from ORDERS, not from subscription contracts.
//
// The obvious route — customer.subscriptionContracts — is closed to us, and it
// is worth writing down why so nobody spends another afternoon on it:
//
//   • The scope that opens that field is read_own_subscription_contracts, and
//     "own" is literal: it covers contracts the querying app created. Ours are
//     created by the Shopify Subscriptions app, so even with the scope granted
//     the list would come back empty — a silent failure, worse than a loud one.
//     Reading another app's contracts needs all_subscription_contracts, which
//     is Shopify-approval gated.
//   • Every Admin call here runs on the legacy custom app token, and that app
//     offers no subscription scope at all: searching "subscription" in its
//     Admin API scope list returns nothing.
//
// So we use the side effect instead of the cause. Every renewal bills an order
// containing the Plus SKU, and read_orders — which we already have, and which
// already powers kit ownership — can see it. A live line inside a rolling
// window means the membership is being paid for.
//
// This also happens to be app-agnostic in the way the contract query was meant
// to be: swap Shopify Subscriptions for Recharge or Appstle and the orders
// still appear, so nothing here changes.
// Two plans, two windows. An annual subscriber pays once and then produces no
// order for twelve months, so judging them on the monthly window would revoke
// access at day 35 from someone who has paid for a year. Each plan therefore
// carries its own grace period, keyed on the SKU that appears on the order.
// ── v91: revenue reporting ────────────────────────────────────────────────────
// USD->GBP used for RevenueCat figures (override with env FX_USD_GBP).
const REV_FX_USD_GBP = 0.78;
// Apple Small Business Programme / Google 15% tier: what the stores pass on.
const REV_HISTORY_TAKEHOME = 0.85;
// RevenueCat "Revenue" export (USD, gross, by store) covers store sales up to
// this day; the live rev: ledger (v90) takes over from the next day.
// Columns: [day, iosUsd, iosTx, androidUsd, androidTx] — zero days omitted.
const REV_HISTORY_UNTIL = "2026-10-18";
const REV_HISTORY = [
  ["2026-08-24", 0.0, 0, 4.0, 1],
  ["2026-09-04", 4.05, 1, 0.0, 0],
  ["2026-09-10", 52.13, 6, 0.0, 0],
  ["2026-09-11", 9.05, 3, 27.46, 1],
  ["2026-09-12", 33.97, 2, 40.49, 3],
  ["2026-09-13", 3.99, 1, 4.02, 1],
  ["2026-09-14", 7.5, 2, 0.0, 0],
  ["2026-09-15", 0.0, 0, 4.03, 1],
  ["2026-09-19", 66.36, 2, 0.0, 0],
  ["2026-09-20", 32.37, 3, 0.0, 0],
  ["2026-09-24", 0.0, 0, 7.88, 2],
  ["2026-09-25", 3.99, 1, 31.7, 1],
  ["2026-09-26", 0.0, 0, 4.02, 1],
  ["2026-09-29", 0.0, 0, 4.01, 1],
  ["2026-09-30", 36.84, 2, 0.0, 0],
  ["2026-10-01", 0.0, 0, 7.84, 2],
  ["2026-10-02", 0.0, 0, 3.85, 1],
  ["2026-10-03", 3.99, 1, 0.0, 0],
  ["2026-10-04", 3.96, 1, 0.0, 0],
  ["2026-10-06", 3.35, 1, 0.0, 0],
  ["2026-10-08", 3.28, 1, 0.0, 0],
  ["2026-10-09", 3.35, 1, 3.96, 1],
  ["2026-10-10", 19.4, 5, 0.0, 0],
  ["2026-10-11", 11.97, 3, 0.0, 0],
  ["2026-10-12", 3.9, 1, 7.9, 2],
  ["2026-10-13", 3.99, 1, 0.0, 0],
  ["2026-10-14", 3.96, 1, 0.0, 0],
  ["2026-10-16", 26.26, 1, 7.92, 2],
  ["2026-10-18", 3.99, 1, 0.0, 0]
];
// v145: names for Studio revenue per customer (owner only)
const REV_CUSTOMER_NODES_QUERY =
  `query($ids:[ID!]!){ nodes(ids:$ids){ ... on Customer { id email firstName lastName } } }`;
const REV_ORDERS_QUERY = `
query RevOrders($q: String!, $cursor: String) {
  orders(first: 50, query: $q, after: $cursor, sortKey: CREATED_AT) {
    pageInfo { hasNextPage endCursor }
    nodes {
      createdAt
      cancelledAt
      displayFinancialStatus
      email
      customer { id email numberOfOrders }
      lineItems(first: 50) {
        nodes { sku quantity refundableQuantity discountedUnitPriceSet { shopMoney { amount currencyCode } } }
      }
    }
  }
}`;

const PLUS_WINDOW_DAYS = 35;        // monthly: 30-day cycle + card-retry grace
const PLUS_YEAR_WINDOW_DAYS = 400;  // annual: 365 + the same kind of grace
const TRIAL_DAYS = 14;
const FREE_EXPORTS_PER_MONTH = 5;

// SKU (upper-cased) → window in days. Both are overridable so the SKUs can be
// renamed in Shopify without a deploy.
function plusPlans(env) {
  const plans = new Map();
  plans.set(String(env.PLUS_SKU || "PatternlyPlus").trim().toUpperCase(),
            Number(env.PLUS_WINDOW_DAYS) || PLUS_WINDOW_DAYS);
  plans.set(String(env.PLUS_SKU_YEAR || "PatternlyPlusYear").trim().toUpperCase(),
            Number(env.PLUS_YEAR_WINDOW_DAYS) || PLUS_YEAR_WINDOW_DAYS);
  return plans;
}

// Is this SKU one of the membership plans? Used to keep the membership out of
// the permanent kit latch.
function isPlusSku(sku, env) {
  return plusPlans(env).has(String(sku).trim().toUpperCase());
}

// Does this customer carry the "active subscriber" tag?
//
// This is the path that makes free trials work. During a trial no money moves,
// so Shopify creates no order and plusFromOrders() sees nothing — but the
// subscription app tags the customer the moment they sign up, and that tag is
// readable with read_customers, which we already have. When the trial converts,
// orders start appearing too and either signal alone would do.
//
// Tags are compared case-insensitively; Shopify preserves the case you type but
// is not consistent about it across surfaces.
// v132: PLUS_TAG may be a comma list, and the Luca-S Hub's own subscription app
// (replacing Appstle, Cristian 7 Dec 2026) tags its subscribers "PatternlyPlus"
// (HUB_PLUS_TAG, "none" = off). The hub keeps that tag on while a hub subscription
// is active, on trial, or paid up to a date still ahead, and removes it after.
// Both tags count while subscribers are moved from Appstle to the hub.
function plusTagNames(env) {
  const list = String(env.PLUS_TAG || "patternly-plus").split(",");
  const hub = env.HUB_PLUS_TAG == null ? "PatternlyPlus" : String(env.HUB_PLUS_TAG);
  if (!/^\s*none\s*$/i.test(hub)) list.push(hub);
  return list.map(s => s.trim().toLowerCase()).filter(Boolean);
}
function hasPlusTag(tags, env) {
  const wants = plusTagNames(env);
  if (!wants.length || !Array.isArray(tags)) return false;
  return tags.some(t => wants.includes(String(t).trim().toLowerCase()));
}
// Complimentary / staff / VIP access: any customer you tag with this in Shopify
// admin gets unlimited Plus, no subscription or payment needed. Accepts a
// comma-separated list in COMP_TAG so you can run several (e.g. "patternly-comp,
// patternly-vip,staff"). Defaults to "patternly-comp". Remove the tag to revoke.
function hasCompTag(tags, env) {
  if (!Array.isArray(tags)) return false;
  const raw = String(env.COMP_TAG || "patternly-comp");
  const wants = raw.split(",").map(s => s.trim().toLowerCase()).filter(Boolean);
  if (!wants.length) return false;
  const have = tags.map(t => String(t).trim().toLowerCase());
  return wants.some(w => have.includes(w));
}
// Only orders inside the window are asked for, so this is a cheap query even
// for a customer with a long history.
async function plusFromOrders(email, env) {
  const out = { paidAt: 0, until: 0, plan: null };
  const plans = plusPlans(env);
  if (!email) return out;

  // The lookback must cover the longest plan, or an annual subscriber ten
  // months in would not be found at all.
  const lookback = Math.max(...plans.values());

  // Matched by email, like kit ownership, so a subscription taken out as a
  // guest under the same address still counts.
  const since = new Date(Date.now() - lookback * 86400000)
                  .toISOString().slice(0, 10);
  const q = `email:${JSON.stringify(email)} AND created_at:>=${since}`;

  let cursor = null;
  for (let page = 0; page < 8; page++) {
    const data = await adminQuery(env, ORDER_SKUS_QUERY, { q, cursor });
    const orders = data && data.orders;
    if (!orders) break;
    for (const o of orders.nodes) {
      for (const li of o.lineItems.nodes) {
        if (!li.sku) continue;
        const sku = String(li.sku).trim().toUpperCase();
        const windowDays = plans.get(sku);
        if (windowDays === undefined) continue;
        if (lineIsVoid(o, li)) continue;        // cancelled or refunded: does not count
        const t = Date.parse(o.createdAt) || 0;
        if (!t) continue;
        // Furthest expiry wins, not newest order: someone who buys an annual
        // plan and later has a stray monthly order should keep the annual.
        const until = t + windowDays * 86400000;
        if (until > out.until) {
          out.until = until;
          out.paidAt = t;
          out.plan = windowDays >= PLUS_YEAR_WINDOW_DAYS ? "annual" : "monthly";
        }
      }
    }
    if (!orders.pageInfo.hasNextPage) break;
    cursor = orders.pageInfo.endCursor;
  }

  return out;
}

async function plusState(auth, env) {
  const out = { plus: false, source: null, trialEndsAt: null, trialUsed: false };
  if (!auth.loggedIn || !auth.customerId) return out;

  // Manual override, for testing and for comping individual customers.
  const allow = (env.PLUS_CUSTOMERS || "").split(",").map(x => x.trim()).filter(Boolean);
  if (allow.includes(String(auth.customerId))) {
    out.plus = true; out.source = "override";
    return out;
  }

  // Trial record, held alongside entitlements.
  if (env.ENTITLEMENTS) {
    try {
      const raw = await env.ENTITLEMENTS.get("trial:" + auth.customerId);
      if (raw) {
        const t = JSON.parse(raw);
        out.trialUsed = true;
        out.trialEndsAt = t.endsAt || 0;
        if (t.endsAt && t.endsAt > Date.now()) { out.plus = true; out.source = "trial"; }
      }
    } catch (e) { console.warn("trial read failed:", e.message); }
  }

  // Store subscription (Apple / Google IAP via RevenueCat). Written to KV by the
  // RevenueCat webhook (/iap/webhook), keyed to THIS customer id — the account is
  // the source of truth, so a purchase made in the app grants Plus everywhere
  // (web included) with no Shopify order or tag. Works even if Shopify is down.
  if (!out.plus && env.ENTITLEMENTS) {
    try {
      const raw = await env.ENTITLEMENTS.get("plusiap:" + auth.customerId);
      if (raw) {
        const e = JSON.parse(raw);
        if (e && e.active && (!e.expiresMs || e.expiresMs > Date.now())) {
          out.plus = true;
          out.source = "iap";
          out.via = "store";
          out.plan = e.plan || null;
          if (e.expiresMs) out.plusUntil = e.expiresMs;
        }
      }
    } catch (e) { console.warn("iap read failed:", e.message); }
  }

  // One customer fetch serves both checks below.
  try {
    const who = await adminQuery(env, CUSTOMER_EMAIL_QUERY, {
      id: "gid://shopify/Customer/" + auth.customerId
    });
    const cust = (who && who.customer) || {};

    // 0. Complimentary access. A tag you control in Shopify admin grants
    //    unlimited Plus with no subscription or payment — for staff, VIPs, gifts,
    //    or an email list you comp. Checked first so it can't be overridden and
    //    needs nothing else (no order, no lapse date — it simply never expires
    //    while the tag is present).
    if (hasCompTag(cust.tags, env)) {
      out.plus = true;
      out.source = "comp";
      out.via = "tag";
      out.plan = "complimentary";
    }

    // 1. Subscription tag. Covers trials, where no order exists yet.
    if (!out.plus && hasPlusTag(cust.tags, env)) {
      out.plus = true;
      out.source = "subscription";
      out.via = "tag";
    }

    // 2. Orders. A backstop: if the app ever fails to tag someone, a real
    //    payment still grants access. Also supplies the lapse date, which a
    //    tag cannot — a tag says "is a subscriber", not "until when".
    const sub = await plusFromOrders(cust.email, env);
    if (sub.until > Date.now()) {
      out.plus = true;
      // Don't relabel a complimentary account as a subscriber, but still record
      // the payment details in case you want to see them.
      if (out.source !== "comp") {
        out.source = "subscription";
        out.via = out.via ? "tag+order" : "order";
        out.plan = sub.plan;
      }
      out.plusUntil = sub.until;
      out.paidAt = sub.paidAt;
    }
  } catch (e) {
    // Shopify unreachable or the query rejected: fall back on trial/override
    // rather than locking a paying customer out of their own project.
    console.warn("subscription lookup failed:", e.message);
    out.subsError = e.message;
  }
  return out;
}

// null  → entitlement not configured, fall through to the access code
// true  → owns it
// false → signed in, does not own it
// "anon"→ nobody is signed in, so ownership cannot be judged
async function customerOwns(auth, sku, env) {
  if (!env.SHOPIFY_ADMIN_TOKEN && !(env.SHOPIFY_CLIENT_ID && env.SHOPIFY_CLIENT_SECRET)) return null;
  if (!auth.loggedIn || !auth.customerId) return "anon";
  const owned = await ownedSkus(auth.customerId, env);
  if (!owned) return null;
  return owned.has(String(sku).trim().toUpperCase());
}

// Streams an object out of R2 with the right headers.
async function deliver(key, env) {
  const obj = await env.PATTERNS.get(key);
  if (!obj) return new Response("not found", { status: 404 });
  const headers = new Headers();
  obj.writeHttpMetadata(headers);
  headers.set("etag", obj.httpEtag);
  headers.set("cache-control", "private, max-age=3600");
  if (!headers.has("content-type")) {
    const ext = key.split(".").pop().toLowerCase();
    headers.set("content-type", MIME[ext] || "application/octet-stream");
  }
  return new Response(obj.body, { headers });
}

// v111: free kits by QR in countries where Plus cannot be paid for.
// env FREE_KIT_COUNTRIES = comma list (default "RU,UA,BY"; BY added v134), "none" = off.
// v151: free plan (Cristian, 22 Dec 2026). Everything in the app is free; own
// uploads are free up to FREE_UPLOADS at a time (then Plus or pay per pattern);
// Luca-S kits (dashless SKUs) open free and unlimited with the code from the box.
// v160: partner-brand kits (SKU with a dash) are free for the brand's customers too; the
// brand pays (later), never the stitcher. env PARTNER_KITS_FREE = "off" puts them back on Plus.
// env FREE_PLAN = "off" switches it all back to Plus-only.
function freePlanOn(env) { return !/^\s*off\s*$/i.test(String(env.FREE_PLAN == null ? "on" : env.FREE_PLAN)); }
function freeUploads(env) { const n = parseInt(env.FREE_UPLOADS, 10); return n >= 0 ? n : 3; }
function partnerKitsFree(env) { return freePlanOn(env) && !/^\s*off\s*$/i.test(String(env.PARTNER_KITS_FREE == null ? "on" : env.PARTNER_KITS_FREE)); }   // v153
function isLucaSSku(sku) { return /^[A-Z0-9]{2,30}$/.test(String(sku || "").toUpperCase()); }

function freeKitCountries(env) {
  return String(env.FREE_KIT_COUNTRIES == null ? "RU,UA,BY" : env.FREE_KIT_COUNTRIES)
    .toUpperCase().split(/[\s,]+/).filter(Boolean);
}
// v131: welcome kits - a few kits that open free in the Tracker for everyone,
// so new luca-s.com subscribers can try the app (Cristian, 7 Dec 2026: the
// welcome email offers 15% off plus 3 free patterns). The kit link still carries
// its access code (/kit/<SKU>); for these SKUs the code needs no Plus, no sign-in
// and does not count toward the monthly code cap.
// env WELCOME_FREE_KITS = comma list of SKUs (default below), "none" = off.
function welcomeKitSkus(env) {
  const raw = env.WELCOME_FREE_KITS == null ? "B1414,B1415,B1416" : String(env.WELCOME_FREE_KITS);
  if (/^\s*none\s*$/i.test(raw)) return [];
  return raw.toUpperCase().split(/[\s,]+/).filter(x => /^[A-Z0-9][A-Z0-9-]{0,30}$/.test(x));
}
// v133: free patterns are switched on per kit in the Studio (Patterns: "Free in the
// app" tick on upload, Free switch on each row; Cristian 7 Dec 2026). The list lives
// in KV ENTITLEMENTS "cfg:freekits" ({skus:[...]}); until the Studio first saves it,
// the env / default welcome list above is used. A free kit opens in the Tracker for
// everyone: no Plus, no sign-in, no access code, not counted toward the code caps.
const FREEKITS_KEY = "cfg:freekits";
async function freeKitList(env) {
  const c = cacheGet("freekits");
  if (c) return c;
  let list = null;
  try {
    const raw = env.ENTITLEMENTS ? await env.ENTITLEMENTS.get(FREEKITS_KEY) : null;
    if (raw) { const j = JSON.parse(raw); if (j && Array.isArray(j.skus)) list = j.skus; }
  } catch (e) { console.warn("free kit list unreadable:", e.message); }
  if (!list) list = welcomeKitSkus(env);
  list = [...new Set(list.map(x => String(x).trim().toUpperCase()).filter(x => /^[A-Z0-9][A-Z0-9-]{0,30}$/.test(x)))];
  cacheSet("freekits", list, 30000);
  return list;
}
async function freeKitSet(env, sku, on) {
  if (!env.ENTITLEMENTS) throw new Error("settings store not configured");
  _cache.delete("freekits");
  const cur = await freeKitList(env);
  const S = String(sku).trim().toUpperCase();
  const next = cur.filter(x => x !== S);
  if (on) next.push(S);
  await env.ENTITLEMENTS.put(FREEKITS_KEY, JSON.stringify({ skus: next, updatedAt: new Date().toISOString() }));
  cacheSet("freekits", next, 30000);
  return next;
}
async function isFreeKit(env, sku) {
  try { return (await freeKitList(env)).indexOf(String(sku).trim().toUpperCase()) !== -1; } catch (e) { return false; }
}
function visitorCountry(request) {
  try {
    const cc = (request.cf && request.cf.country) || request.headers.get("cf-ipcountry") || "";
    return (cc && cc !== "XX" && cc !== "T1") ? String(cc).toUpperCase() : "";
  } catch (e) { return ""; }
}
// A signed-in customer who opens a kit while it is free in their country keeps
// that kit free if the country list later changes (Cristian, 10 Nov 2026).
// v125: the erased-cell list that travels with stitch progress (editor v752).
// "idx:s:t,..." in base 36: cell index, s=0 erased / s=1 marked again, t=ms.
// Merges two lists, the newest entry per cell wins (a tie keeps the stitch).
// A time from a device whose clock runs ahead is pulled back to now, so one
// wrong clock cannot win every merge. Newest OV_CAP entries are kept.
const OV_CAP = 6000;
function ovMerge(a, b) {
  const now = Date.now(), m = new Map();
  for (const src of [a, b]) {
    if (typeof src !== "string" || !src || src.length > 200000) continue;
    for (const part of src.split(",")) {
      const q = part.split(":");
      if (q.length !== 3) continue;
      const i = parseInt(q[0], 36), sv = q[1] === "1" ? 1 : 0;
      let t = parseInt(q[2], 36);
      if (!/^[0-9a-z]{1,5}:[01]:[0-9a-z]{8,9}$/.test(part)) continue;
      if (!(i >= 0) || i > 4000000 || !(t > 1e12)) continue;
      if (t > now + 300000) t = now;
      const cur = m.get(i);
      if (!cur || t > cur.t || (t === cur.t && sv && !cur.s)) m.set(i, { s: sv, t });
    }
  }
  if (!m.size) return "";
  const arr = [...m.entries()].sort((x, y) => y[1].t - x[1].t || x[0] - y[0]).slice(0, OV_CAP);
  return arr.map(([i, e]) => i.toString(36) + ":" + e.s + ":" + e.t.toString(36)).join(",");
}

async function freeKitLatch(auth, request, env, sku) {
  try {
    if (!auth || !auth.customerId || !env.ENTITLEMENTS || !sku) return;
    const cc = visitorCountry(request);
    if (!cc || freeKitCountries(env).indexOf(cc) === -1) return;
    const k = "freekit:" + auth.customerId;
    const cur = JSON.parse((await env.ENTITLEMENTS.get(k)) || "[]");
    const s = String(sku).toUpperCase();
    if (cur.indexOf(s) !== -1) return;
    cur.push(s);
    await env.ENTITLEMENTS.put(k, JSON.stringify(cur.slice(-500)));
  } catch (e) { console.warn("freekit latch failed:", e.message); }
}

// v122: an access code alone no longer opens a kit's files. Until now anyone could
// read a kit's code from /kit/<SKU> and download the chart with it: no account, no
// Plus, no purchase. A code now works only for someone who may use the Tracker:
//   - a Plus member (trial included), or
//   - a visitor in a free-kit country (v111, Russia / Ukraine, v134 Belarus: signed in or not), or
//   - a signed-in customer who already opened this kit while it was free there.
// It is also capped per person, so one account or address cannot collect the whole
// catalogue: KIT_CODE_CAP new kits per 30 days per account (default 12), and
// KIT_CODE_CAP_ANON per day per address when not signed in (default 6). A kit that
// was already counted, or that the customer owns, never counts again.
// Returns null when the code may be used, or the Response that refuses it.
// ── v137: pay per pattern ──────────────────────────────────────────────────
// Nine one-time store products, patternly_pattern_1 .. _9 (£1.99 .. £9.99), one
// per size band: band = ceil(stitches / 15,000), 1..9 (Cristian, 15 Dec 2026).
// KV:
//   ppbuy:<cid>  [{id, tx, p, b, ts, used, rf}]  purchases from the RevenueCat webhook
//   ppkeys:<cid> ["k:SKU" | "u:<hash>", ...]     patterns unlocked for this account
// The app claims a waiting purchase for a pattern with POST /pattern-unlock.
const PPP_PRODUCT_RE = /^patternly_pattern_([1-9])$/;
const PPP_KEY_RE = /^(k:[A-Z0-9][A-Z0-9_.-]{0,39}|u:[a-f0-9]{32})$/;
async function pppKeys(env, cid) {
  if (!env.ENTITLEMENTS || !cid) return [];
  try { const l = JSON.parse((await env.ENTITLEMENTS.get("ppkeys:" + cid)) || "[]"); return Array.isArray(l) ? l : []; }
  catch (e) { return []; }
}
async function pppBuys(env, cid) {
  try { const l = JSON.parse((await env.ENTITLEMENTS.get("ppbuy:" + cid)) || "[]"); return Array.isArray(l) ? l : []; }
  catch (e) { return []; }
}
async function pppWebhook(env, cid, type, ev, product) {
  if (!env.ENTITLEMENTS) return "no storage";
  const band = +PPP_PRODUCT_RE.exec(product)[1];
  const tx = String(ev.transaction_id || ev.original_transaction_id || "").slice(0, 120);
  const list = await pppBuys(env, cid);
  if (type === "CANCELLATION" || type === "REFUND") {
    // A refunded unlock takes its pattern back.
    const b = list.find(x => (tx && x.tx === tx) || x.id === ev.id);
    if (!b || b.rf) return "nothing to refund";
    b.rf = Date.now();
    if (b.used) {
      const keys = (await pppKeys(env, cid)).filter(k => k !== b.used);
      await env.ENTITLEMENTS.put("ppkeys:" + cid, JSON.stringify(keys));
    }
    await env.ENTITLEMENTS.put("ppbuy:" + cid, JSON.stringify(list));
    return "refunded";
  }
  if (type !== "NON_RENEWING_PURCHASE" && type !== "INITIAL_PURCHASE") return "ignored " + type;
  if (list.some(x => x.id === ev.id || (tx && x.tx === tx))) return "duplicate";
  list.push({ id: String(ev.id || "").slice(0, 64), tx, p: product, b: band, ts: Date.now(), used: null });
  await env.ENTITLEMENTS.put("ppbuy:" + cid, JSON.stringify(list.slice(-500)));
  return "waiting";
}

async function kitCodeGate(auth, request, env, sku) {
  const S = String(sku).toUpperCase();
  const json = (status, obj) => new Response(JSON.stringify(obj), {
    status, headers: { "content-type": "application/json", "x-code-seen": "1", "cache-control": "no-store" }
  });
  if (await isFreeKit(env, S)) return null;     // v131/v133: free kits are free for everyone
  const signedIn = !!(auth && auth.loggedIn && auth.customerId);
  const cc = visitorCountry(request);
  let allowed = !!cc && freeKitCountries(env).indexOf(cc) !== -1;
  let exempt = false;
  // v151: free plan - Luca-S kits open free with their code, with no monthly cap
  // for signed-in people (connections that are not signed in keep the daily cap).
  if (freePlanOn(env) && (isLucaSSku(S) || partnerKitsFree(env))) { allowed = true; if (signedIn) exempt = true; }
  if (!allowed && signedIn) {
    try {
      const kept = JSON.parse((env.ENTITLEMENTS && await env.ENTITLEMENTS.get("freekit:" + auth.customerId)) || "[]");
      if (Array.isArray(kept) && kept.indexOf(S) !== -1) allowed = true;
    } catch (e) {}
    if (!allowed && (await pppKeys(env, auth.customerId)).indexOf("k:" + S) !== -1) allowed = true;   // v137
    if (!allowed) {
      let st = null;
      try { st = await plusState(auth, env); } catch (e) { st = { subsError: String(e && e.message || e) }; }
      // A failed Shopify lookup must never lock a paying member out of a kit.
      if (st && (st.plus || st.subsError)) allowed = true;
      if (st && st.source === "override") exempt = true;        // PLUS_CUSTOMERS: team and comped testers
    }
  }
  if (!allowed) {
    return signedIn
      ? json(402, { error: "plus", sku: S, message: "Patternly Plus is needed to open a kit with its code." })
      : json(401, { error: "signin", sku: S, message: "Sign in to your account to open this kit with its code." });
  }
  if (exempt || !env.ENTITLEMENTS) return null;
  try {
    const now = Date.now();
    if (signedIn) {
      const cap = Math.max(1, (env.KIT_CODE_CAP | 0) || 12);
      const k = "codeuse:c" + auth.customerId;
      let rec = {}; try { rec = JSON.parse((await env.ENTITLEMENTS.get(k)) || "{}") || {}; } catch (e) { rec = {}; }
      for (const s of Object.keys(rec)) if (!(rec[s] > now - 30 * 86400000)) delete rec[s];
      if (rec[S]) return null;
      if (Object.keys(rec).length >= cap) return json(429, { error: "limit", sku: S, message: "You have opened a lot of new kits with codes this month. Please contact us if you need more." });
      rec[S] = now;
      await env.ENTITLEMENTS.put(k, JSON.stringify(rec), { expirationTtl: 31 * 86400 });
    } else {
      const cap = Math.max(1, (env.KIT_CODE_CAP_ANON | 0) || 6);
      const ip = auth && auth.proxied
        ? String(request.headers.get("x-forwarded-for") || "").split(",")[0].trim()
        : String(request.headers.get("cf-connecting-ip") || "").trim();
      if (!ip) return null;                                     // never block everyone at once
      const k = "codeuse:i" + (await sha256b64(ip)) + ":" + new Date(now).toISOString().slice(0, 10);
      let list = []; try { list = JSON.parse((await env.ENTITLEMENTS.get(k)) || "[]") || []; } catch (e) { list = []; }
      if (list.indexOf(S) !== -1) return null;
      if (list.length >= cap) return json(429, { error: "limit", sku: S, message: "Too many new kits opened from this connection today. Sign in, or try again tomorrow." });
      list.push(S);
      await env.ENTITLEMENTS.put(k, JSON.stringify(list), { expirationTtl: 90000 });
    }
  } catch (e) { console.warn("kit code cap failed:", e.message); }
  return null;
}

async function servePattern(key, auth, request, url, env) {
  if (!env.PATTERNS) {
    return new Response("pattern storage not bound", { status: 500 });
  }
  // No traversal, no absolute keys.
  if (!key || key.includes("..") || key.startsWith("/")) {
    return new Response("not found", { status: 404 });
  }

  // v121: the bucket also holds private things that are not kit files: help chat
  // attachments (fbf/), the team's Kit files (kitsrc/) and the partner manifest.
  // They have their own signed-in routes; this public route never serves them.
  if (/^(fbf|kitsrc|knit|shoppat)\//i.test(key) || /^partner-kits\.json$/i.test(key)) {   // v139: knit/ = Knit & crochet PDFs (own signed-in route)
    return new Response("not found", { status: 404 });
  }

  if (ENFORCE_PROXY && !auth.proxied) {
    return new Response("forbidden", { status: 403 });
  }

  // ── Entitlement ───────────────────────────────────────────────────────
  // Owning the kit is the primary key. The access code stays as a fallback so
  // that a buyer the lookup misses — an old order while read_all_orders is
  // still pending, a different email at checkout — is not locked out of a
  // pattern they paid for.
  if (needsCode(key)) {
    const sku = key.split("/")[0];
    // v133: a free kit needs no purchase, Plus or code. A signed-in customer gets it
    // on their account too, so stitch progress syncs and it stays theirs.
    if (await isFreeKit(env, sku)) {
      if (auth && auth.customerId) { try { await latchSkus(auth.customerId, new Set([sku.toUpperCase()]), env); } catch (e) {} }
      return deliver(key, env);
    }
    let owns = null;
    try {
      owns = await customerOwns(auth, sku, env);
    } catch (e) {
      // A Shopify outage must not lock buyers out; fall through to the code.
      console.warn("entitlement lookup failed for " + sku + ":", e.message);
    }
    if (owns === true) {
      { await freeKitLatch(auth, request, env, sku); return deliver(key, env); }                 // bought it — no code needed
    }
    // Ownership is the FIRST question, always. An access-code check placed
    // ahead of this returns 401 to a genuine buyer before anyone asks whether
    // they bought the kit — which is exactly what it did until v12.
    if (owns === null) {
      // Entitlement not configured, or the lookup failed: the code is the gate.
      const c = await checkAccessCode(request, url, env, key);
      if (!c.ok) {
        return new Response("access code required", {
          status: 401,
          headers: { "x-code-seen": c.seen ? "1" : "0", "cache-control": "no-store" }
        });
      }
      if (c.seen) { const g = await kitCodeGate(auth, request, env, sku); if (g) return g; }   // v122
      if (auth && auth.customerId) { try { await latchSkus(auth.customerId, new Set([sku]), env); } catch (e) {} }
      { await freeKitLatch(auth, request, env, sku); return deliver(key, env); }
    }
    if (owns === false || owns === "anon") {
      // Not a buyer (or not signed in): the access code is the remaining route.
      const c = await checkAccessCode(request, url, env, key);
      if (!c.ok) {
        return new Response(
          JSON.stringify({
            error: owns === "anon" ? "signin" : "notpurchased",
            sku,
            message: owns === "anon"
              ? "Sign in to your Luca-S account to open the patterns you've bought."
              : "This pattern comes with the kit. Buy it, or enter an access code."
          }),
          {
            status: owns === "anon" ? 401 : 403,
            headers: {
              "content-type": "application/json",
              "x-code-seen": c.seen ? "1" : "0",
              "cache-control": "no-store"
            }
          }
        );
      }
      // A valid access code from a SIGNED-IN customer permanently grants them
      // this kit, so stitch progress can sync (/progress) and it shows up in
      // "My Luca-S Patterns" — just like a purchase. (Anonymous code users have
      // no account to grant to; they still get the chart.) This is what lets a
      // kit opened by code — not bought on the account — be tracked & synced.
      { const g = await kitCodeGate(auth, request, env, sku); if (g) return g; }   // v122
      if (auth && auth.customerId) {
        try { await latchSkus(auth.customerId, new Set([sku]), env); }
        catch (e) { console.warn("latch on code failed:", e.message); }
      }
      { await freeKitLatch(auth, request, env, sku); return deliver(key, env); }
    }
  }

  const obj = await env.PATTERNS.get(key);
  if (!obj) return new Response("not found", { status: 404 });

  const headers = new Headers();
  obj.writeHttpMetadata(headers);
  headers.set("etag", obj.httpEtag);
  // The manifest changes whenever you add a kit; the pattern files never do.
  headers.set(
    "cache-control",
    key.endsWith("kits.json") ? "no-store" : "private, max-age=3600"
  );
  if (!headers.has("content-type")) {
    const ext = key.split(".").pop().toLowerCase();
    headers.set("content-type", MIME[ext] || "application/octet-stream");
  }
  return new Response(obj.body, { headers });
}

// ── CORS for the native app / local dev ─────────────────────────────────────
// On the live site the app is same-origin (served from luca-s.com via the
// Shopify App Proxy) so no CORS headers are needed and none are added — live
// behaviour is untouched. The Capacitor app runs from its own local webview
// origin (https://localhost on Android, capacitor://localhost on iOS) and the
// local dev server from http://localhost:PORT; those are cross-origin, so we
// echo the origin back (credentialed requests forbid the "*" wildcard) and
// answer the browser's preflight. Only these trusted origins get CORS headers.
function corsOrigin(origin) {
  if (!origin) return null;
  if (origin === "capacitor://localhost") return origin;
  if (origin === "https://localhost") return origin;
  if (/^https?:\/\/localhost(:\d+)?$/i.test(origin)) return origin;
  return null;
}
function applyCors(res, allowOrigin) {
  if (!allowOrigin) return res;               // same-origin / untrusted → unchanged
  const r = new Response(res.body, res);      // clone so headers are mutable
  r.headers.set("Access-Control-Allow-Origin", allowOrigin);
  r.headers.set("Access-Control-Allow-Credentials", "true");
  const vary = r.headers.get("Vary");
  r.headers.set("Vary", vary ? (vary + ", Origin") : "Origin");
  return r;
}

export async function onRequest(context) {
  const { request } = context;
  const allow = corsOrigin(request.headers.get("Origin"));

  // Preflight — answer before any auth/routing work.
  if (request.method === "OPTIONS" && allow) {
    const reqHeaders = request.headers.get("Access-Control-Request-Headers") || "content-type, x-patternly-code";
    return new Response(null, {
      status: 204,
      headers: {
        "Access-Control-Allow-Origin": allow,
        "Access-Control-Allow-Credentials": "true",
        "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
        "Access-Control-Allow-Headers": reqHeaders,
        "Access-Control-Max-Age": "86400",
        "Vary": "Origin"
      }
    });
  }

  const res = await handleRequest(context);
  return applyCors(res, allow);
}

// v157: Patternly's own pages, each with its own address, title and description for Google
// (luca-s.com/apps/patternly/tracker ...). The address serves the normal site with its own head; a small script
// then switches the address to /apps/patternly#tracker before anything else runs, so sync, sign-in and kit links
// see exactly the address they always had. route = the page's # name in index.html (ROUTES).
// Keep the list the same as sitemap.xml and the footer links in index.html.
const HOME_TITLE = "Free Cross Stitch Pattern Generator & Maker | Patternly";
const SITE_PAGES = {
  "tracker": { route: "tracker", title: "Cross Stitch Tracker – Mark Off Your Stitches | Patternly",
    desc: "Track your cross stitch on your phone, tablet or computer. Open a Luca-S kit or upload a PDF, OXS or PAT chart, mark each stitch and see what is left in every colour." },
  "editor": { route: "editor", title: "Design Your Own Cross Stitch Pattern, Free | Patternly",
    desc: "Free online cross stitch pattern maker. Design your own pattern: draw stitch by stitch or start from a photo, use DMC, Anchor and Luca-S thread colours and download a PDF chart." },
  "calculators": { route: "calc", title: "Cross Stitch Calculator – Fabric, Thread & Time | Patternly",
    desc: "Free cross stitch calculators: finished size and fabric to cut for Aida, evenweave and linen, how many skeins of thread to buy, and how long your project will take." },
  "thread-colours": { route: "threads", title: "DMC, Anchor & Luca-S Thread Conversion Chart | Patternly",
    desc: "Find the closest thread colour in Luca-S, DMC, Anchor, Cosmo and Madeira. Free conversion charts, and thread matching from a colour code or a photo." },
  "file-converter": { route: "convert", title: "Cross Stitch File Converter – OXS, PAT, XSP | Patternly",
    desc: "Open OXS, PCStitch PAT, XSP and Stitchmate cross stitch charts online, free. Edit them, print them as a PDF or stitch from them on your phone." }
};
const PAGE_TITLES = JSON.stringify(Object.fromEntries([["home", HOME_TITLE], ...Object.values(SITE_PAGES).map(p => [p.route, p.title])])).replace(/</g, "\\u003c");
function sitePage(url) {
  const m = /\/([a-z-]+)\/?$/.exec(url.pathname);
  return m && Object.hasOwn(SITE_PAGES, m[1]) ? { slug: m[1], ...SITE_PAGES[m[1]] } : null;
}

async function handleRequest(context) {
  const { request, next, env } = context;
  const url = new URL(request.url);
  let auth;
  try {
    auth = await readAuth(url, env);
    // If the App Proxy didn't hand us a signed-in customer (the norm for new
    // customer accounts), fall back to our own OAuth session token.
    if (!auth.loggedIn) {
      const s = await readSession(request, url, env);
      if (s) { auth.loggedIn = true; auth.customerId = s.customerId; auth.email = s.email || null; auth.oauth = true; }
    }
  } catch (e) {
    auth = { proxied: false, loggedIn: false, customerId: null, shop: null };
    if (url.pathname.indexOf("/auth/") >= 0) {
      return new Response(JSON.stringify({ ok: false, step: "pre-routing-exception", msg: String(e && e.message || e) }, null, 2),
        { status: 500, headers: { "content-type": "application/json", "cache-control": "no-store" } });
    }
  }

  // ── /auth/start : begin Customer Account API OAuth (PKCE, stateless) ──
  // No cookie: the App Proxy strips Set-Cookie. Instead we carry the PKCE
  // verifier inside a signed `state` value that round-trips through Shopify.
  // (For a confidential client the client_secret is the real protection, so
  // the verifier travelling in state is acceptable.)
  if (url.pathname.endsWith("/auth/start")) {
    if (!env.CUSTOMER_CLIENT_ID || !env.CUSTOMER_SESSION_SECRET) {
      return new Response("Customer login not configured", { status: 500, headers: { "cache-control": "no-store" } });
    }
    const verifier = randToken(48);
    const challenge = await sha256b64url(verifier);
    // ?app=1 marks a native-app sign-in: the callback will deep-link the session
    // back into the app instead of redirecting to the web URL. The flag rides
    // inside the signed state so it survives the round-trip through Shopify.
    const wantApp = url.searchParams.get("app") === "1";
    const state = await signCookie(env.CUSTOMER_SESSION_SECRET, { v: verifier, ts: Date.now(), n: randToken(8), app: wantApp ? 1 : 0 });
    const a = new URL(customerAuthBase(env) + "/oauth/authorize");
    a.searchParams.set("client_id", env.CUSTOMER_CLIENT_ID);
    a.searchParams.set("response_type", "code");
    a.searchParams.set("redirect_uri", customerRedirectUri(env));
    a.searchParams.set("scope", customerScope(env));
    a.searchParams.set("state", state);
    a.searchParams.set("code_challenge", challenge);
    a.searchParams.set("code_challenge_method", "S256");
    // ?switch=1 forces Shopify to show its login screen (prompt=login) even when a
    // session cookie already exists, so the user can sign in as a DIFFERENT account
    // instead of silently reusing the cached one. Additive: absent = unchanged flow.
    if (url.searchParams.get("switch") === "1") a.searchParams.set("prompt", "login");
    // v104: the debug readout is for the owner only (x-admin-key = owner key/session).
    if (url.searchParams.get("debug") === "1" && (await adminAuth((request.headers.get("x-admin-key") || "").trim(), env)).master) {
      return new Response(JSON.stringify({
        authorizeUrl: a.toString(),
        redirect_uri: customerRedirectUri(env),
        scope: customerScope(env),
        tokenEndpoint: customerAuthBase(env) + "/oauth/token",
        clientIdSet: !!env.CUSTOMER_CLIENT_ID, secretSet: !!env.CUSTOMER_CLIENT_SECRET, sessionSecretSet: !!env.CUSTOMER_SESSION_SECRET
      }, null, 2), { headers: { "content-type": "application/json", "cache-control": "no-store" } });
    }
    return new Response(null, { status: 302, headers: { "location": a.toString(), "cache-control": "no-store" } });
  }

  // ── /auth/tokentest : prove the token endpoint is reachable from here ──
  // Sends a deliberately-invalid code; a healthy setup returns Shopify's JSON
  // error (400/401) quickly. A hang/timeout here means the fetch itself is the
  // problem (network/egress), which would surface as a bare 500 in the callback.
  if (url.pathname.endsWith("/auth/tokentest")) {
    // v104: owner only; it used to be open to anyone.
    if (!(await adminAuth((request.headers.get("x-admin-key") || "").trim(), env)).master) {
      return new Response(JSON.stringify({ ok: false, error: "admin key required" }), { status: 401, headers: { "content-type": "application/json", "cache-control": "no-store" } });
    }
    try {
      const basic = "Basic " + btoa(env.CUSTOMER_CLIENT_ID + ":" + (env.CUSTOMER_CLIENT_SECRET || ""));
      const resp = await fetchWithTimeout(customerAuthBase(env) + "/oauth/token", {
        method: "POST",
        headers: { "content-type": "application/x-www-form-urlencoded", "authorization": basic, "accept": "application/json", "user-agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0 Safari/537.36 Patternly/1.0" },
        body: new URLSearchParams({ grant_type: "authorization_code", client_id: env.CUSTOMER_CLIENT_ID, redirect_uri: customerRedirectUri(env), code: "invalid-probe", code_verifier: "x".repeat(48) })
      }, 8000);
      const txt = await resp.text();
      return new Response(JSON.stringify({ reached: true, status: resp.status, body: txt.slice(0, 500) }, null, 2),
        { headers: { "content-type": "application/json", "cache-control": "no-store" } });
    } catch (e) {
      return new Response(JSON.stringify({ reached: false, aborted: (e && e.name === "AbortError"), msg: String(e && e.message || e) }, null, 2),
        { status: 200, headers: { "content-type": "application/json", "cache-control": "no-store" } });
    }
  }

    // ── /auth/apple : native Sign in with Apple from the iOS app ──────────────
  // POST, application/x-www-form-urlencoded (a "simple" request — no CORS
  // preflight from the Capacitor origin): identity_token=<jwt>&first_name=&last_name=
  // Replies JSON { ok:true, pl_session } — the app stores it in localStorage
  // exactly as it stores the token from the deep-link flow.
  if (url.pathname.endsWith("/auth/apple")) {
    const cors = { "access-control-allow-origin": "*", "cache-control": "no-store", "content-type": "application/json" };
    if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: { ...cors, "access-control-allow-methods": "POST", "access-control-allow-headers": "content-type" } });
    if (request.method !== "POST") return new Response(JSON.stringify({ ok: false, msg: "POST only" }), { status: 405, headers: cors });
    try {
      const body = await request.text();
      const p = new URLSearchParams(body);
      const idTok = p.get("identity_token") || "";
      const claims = await verifyAppleIdentityToken(env, idTok);
      const email = claims.email || null;
      if (!email) {
        // Apple always includes the email on FIRST authorization; on later ones
        // it can be absent. The app should request scopes:[email] every time —
        // if it still lands here, ask the user to remove the app under
        // Settings → Apple ID → Sign-In & Security and try again.
        return new Response(JSON.stringify({ ok: false, msg: "Apple returned no email for this sign-in. In iOS Settings → your name → Sign-In & Security → Sign in with Apple, remove Patternly, then try again." }), { status: 400, headers: cors });
      }
      const cust = await findOrCreateCustomerByEmail(env, email, p.get("first_name") || "", p.get("last_name") || "");
      // Same shape and signer as /auth/callback — downstream code cannot tell
      // the difference. idt stays null: /auth/switch's id_token_hint logout is
      // a Shopify-login concern that does not apply to Apple sessions.
      const sessTok = await signCookie(env.CUSTOMER_SESSION_SECRET, {
        customerId: cust.id, email, idt: null, exp: Date.now() + 30 * 24 * 3600 * 1000
      });
      return new Response(JSON.stringify({ ok: true, pl_session: sessTok, created: cust.created, relay: /@privaterelay\.appleid\.com$/i.test(email) }), { headers: cors });
    } catch (e) {
      return new Response(JSON.stringify({ ok: false, msg: String(e && e.message || e) }), { status: 401, headers: cors });
    }
  }

  // ── /auth/callback : Shopify returns here with ?code&state ──
  if (url.pathname.endsWith("/auth/callback")) {
    const debug = url.searchParams.get("debug") === "1";
    const fail = (step, msg, code = 400) => new Response(
      // Always surface the step + message here — the callback is a transient,
      // non-sensitive page, and seeing the real reason is what unblocks setup.
      JSON.stringify({ ok: false, step, msg }, null, 2),
      { status: code, headers: { "content-type": "application/json", "cache-control": "no-store" } }
    );
    try {
    // Shopify can bounce back with an error instead of a code (bad scope, bad
    // redirect_uri, denied consent). Show it plainly rather than 500-ing.
    const oauthErr = url.searchParams.get("error");
    if (oauthErr) return fail("shopify-error", oauthErr + ": " + (url.searchParams.get("error_description") || ""));
    const code = url.searchParams.get("code");
    const state = url.searchParams.get("state");
    if (!code || !state) return fail("params", "missing code or state (query: " + [...url.searchParams.keys()].join(",") + ")");
    const saved = await verifyCookie(env.CUSTOMER_SESSION_SECRET, state);   // state is a signed, self-contained token
    if (!saved || !saved.v) return fail("state", "state signature invalid");
    if (saved.ts && Date.now() - saved.ts > 600000) return fail("expired", "sign-in took too long, try again");

    let tok;
    try {
      const basic = "Basic " + btoa(env.CUSTOMER_CLIENT_ID + ":" + (env.CUSTOMER_CLIENT_SECRET || ""));
      const resp = await fetchWithTimeout(customerAuthBase(env) + "/oauth/token", {
        method: "POST",
        headers: { "content-type": "application/x-www-form-urlencoded", "authorization": basic, "accept": "application/json", "user-agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0 Safari/537.36 Patternly/1.0" },
        body: new URLSearchParams({
          grant_type: "authorization_code",
          client_id: env.CUSTOMER_CLIENT_ID,
          redirect_uri: customerRedirectUri(env),
          code,
          code_verifier: saved.v
        })
      }, 8000);
      const txt = await resp.text();
      if (!resp.ok) return fail("token-exchange", resp.status + " " + txt.slice(0, 400), 502);
      tok = JSON.parse(txt);
    } catch (e) { return fail(e && e.name === "AbortError" ? "token-timeout" : "token-fetch", String(e && e.message || e), 502); }

    const claims = tok.id_token ? parseJwtPayload(tok.id_token) : null;
    const email = (claims && (claims.email || claims.email_address)) || null;
    const sub = (claims && claims.sub) || null;

    let customerId = null;
    if (email) {
      try {
        const r = await Promise.race([
          adminQuery(env, CUSTOMER_BY_EMAIL_QUERY, { q: "email:" + email }),
          new Promise((_, rej) => setTimeout(() => rej(new Error("admin-timeout")), 6000))
        ]);
        const node = r && r.customers && r.customers.edges && r.customers.edges[0] && r.customers.edges[0].node;
        if (node && node.id) customerId = String(node.id).replace(/^gid:\/\/shopify\/Customer\//, "");
      } catch (e) {}
    }
    if (!customerId && sub) customerId = String(sub).replace(/^gid:\/\/shopify\/Customer\//, "");
    if (!customerId) return fail("identify", debug ? ("no customer id — email=" + email + " sub=" + sub) : "could not identify account");

    // Signed, self-contained session token — no cookie (App Proxy strips them).
    // The app stores it in localStorage and sends it back as ?pl_session=.
    const sessTok = await signCookie(env.CUSTOMER_SESSION_SECRET, {
      customerId, email, idt: tok.id_token || null, exp: Date.now() + 30 * 24 * 3600 * 1000
    });
    if (debug) {
      return new Response(JSON.stringify({ ok: true, customerId, email, hasIdToken: !!tok.id_token, sessionToken: sessTok }, null, 2),
        { headers: { "content-type": "application/json", "cache-control": "no-store" } });
    }
    // Land on the app with the marker (head script closes the popup) plus the
    // session token, which the app captures into localStorage.
    // App sign-in → hand the session back into the native app via the custom
    // scheme (the OS catches it, Capacitor's appUrlOpen listener stashes the
    // token). Web sign-in → the existing app URL with the popup-close marker.
    const dest = saved.app
      ? (customerAppRedirect(env) + (customerAppRedirect(env).includes("?") ? "&" : "?") + "pl_session=" + encodeURIComponent(sessTok))
      : ("https://luca-s.com/apps/patternly?pl_authdone=1&pl_session=" + encodeURIComponent(sessTok));
    return new Response(null, { status: 302, headers: { "location": dest, "cache-control": "no-store" } });
    } catch (e) {
      return new Response(
        JSON.stringify({ ok: false, step: "exception", msg: String(e && e.message || e) }, null, 2),
        { status: 500, headers: { "content-type": "application/json", "cache-control": "no-store" } }
      );
    }
  }

  // ── /auth/logout : the app just drops its stored token; nothing server-side ──
  if (url.pathname.endsWith("/auth/logout")) {
    return new Response(JSON.stringify({ ok: true }), { headers: { "content-type": "application/json", "cache-control": "no-store" } });
  }

  // ── /auth/switch : sign in as a DIFFERENT account ─────────────────────────
  // The in-app browser shares Shopify's session cookie, so a plain re-login just
  // silently reuses the same account (Shopify ignores prompt=login). To force a
  // real re-login we first hit Shopify's OIDC end-session (logout) endpoint —
  // which clears that cookie in the browser — then bounce to /auth/relogin,
  // which starts a fresh OAuth. Needs the id_token (stored in the session) as
  // id_token_hint. /auth/relogin must be registered as a Logout URI in the
  // Customer Account API settings.
  if (url.pathname.endsWith("/auth/switch")) {
    const appBase = customerRedirectUri(env).replace(/\/auth\/callback$/, "");
    const sess = url.searchParams.get("pl_session");
    let idt = null;
    if (sess) { try { const s = await verifyCookie(env.CUSTOMER_SESSION_SECRET, sess); if (s && s.idt) idt = s.idt; } catch (e) {} }
    if (idt) {
      const lo = new URL(customerAuthBase(env) + "/auth/logout");
      lo.searchParams.set("id_token_hint", idt);
      lo.searchParams.set("post_logout_redirect_uri", appBase + "/auth/relogin");
      return new Response(null, { status: 302, headers: { "location": lo.toString(), "cache-control": "no-store" } });
    }
    // No id_token on this (older) session → best effort: go straight to a fresh
    // login. It may still reuse the cookie, but there's nothing to log out with.
    return new Response(null, { status: 302, headers: { "location": appBase + "/auth/start?app=1", "cache-control": "no-store" } });
  }

  // ── /auth/relogin : where Shopify lands after end-session; start OAuth anew ──
  if (url.pathname.endsWith("/auth/relogin")) {
    const appBase = customerRedirectUri(env).replace(/\/auth\/callback$/, "");
    return new Response(null, { status: 302, headers: { "location": appBase + "/auth/start?app=1", "cache-control": "no-store" } });
  }

  // ── /whoami: live auth check for the running app ──
  // ── /iap/webhook : RevenueCat subscription events ─────────────────────────
  // RevenueCat POSTs here on every store-subscription event (purchase, renewal,
  // cancellation, expiry, billing issue, refund). We record the customer's Plus
  // status in KV keyed to their account id, which plusState() then reads.
  //
  // AUTH: RevenueCat sends a fixed Authorization header you set in its dashboard
  // (env RC_WEBHOOK_AUTH). We also accept it as ?k= in case the App Proxy strips
  // the header. The webhook's app_user_id MUST be the Patternly customer id — the
  // app calls Purchases.logIn(customerId) so events arrive keyed to the account.
  if (url.pathname === "/iap/webhook" || url.pathname.endsWith("/iap/webhook")) {
    if (request.method !== "POST") {
      return new Response("method not allowed", { status: 405 });
    }
    const want = env.RC_WEBHOOK_AUTH || "";
    const got = request.headers.get("authorization") || url.searchParams.get("k") || "";
    if (!want || !timingSafeEqual(got, want)) {
      return new Response(JSON.stringify({ error: "unauthorized" }), {
        status: 401, headers: { "content-type": "application/json" }
      });
    }
    let body;
    try { body = await request.json(); }
    catch (e) { return new Response(JSON.stringify({ error: "bad json" }), { status: 400, headers: { "content-type": "application/json" } }); }
    const ev = (body && body.event) || {};
    // v90: revenue ledger. Every RevenueCat event is kept as one KV key whose
    // metadata carries the figures, so a single list() call over a date range
    // returns everything the Overview needs without per-key reads.
    //   rev:<13-digit ms>:<event id>   (RevenueCat retries reuse the id -> no dupes)
    // price / price_in_purchased_currency are negative for refunds.
    if (env.ENTITLEMENTS && ev.id) {
      try {
        const ts = Number(ev.event_timestamp_ms || ev.purchased_at_ms || Date.now()) || Date.now();
        const num = v => (v === null || v === undefined || v === "" || !isFinite(+v)) ? null : +v;
        const meta = {
          t: String(ev.type || "").toUpperCase(),
          s: String(ev.store || ""),                       // APP_STORE | PLAY_STORE | ...
          e: String(ev.environment || ""),                 // PRODUCTION | SANDBOX
          p: String(ev.product_id || "").slice(0, 80),
          pt: String(ev.period_type || ""),                // TRIAL | INTRO | NORMAL
          usd: num(ev.price),                              // USD, gross
          amt: num(ev.price_in_purchased_currency),        // buyer's currency, gross
          cur: String(ev.currency || ""),
          tk: num(ev.takehome_percentage),                 // share kept after store fee
          tx: num(ev.tax_percentage),
          cc: String(ev.country_code || ""),
          tc: ev.is_trial_conversion === true ? 1 : 0,
          u: String(ev.original_app_user_id || ev.app_user_id || "").replace(/^gid:\/\/shopify\/Customer\//, "").slice(0, 40)
        };
        const rk = "rev:" + String(ts).padStart(13, "0") + ":" + String(ev.id).slice(0, 64);
        if ((await env.ENTITLEMENTS.get(rk)) === null) await env.ENTITLEMENTS.put(rk, "1", { metadata: meta });   // first write wins
      } catch (e) { console.warn("rev ledger put failed:", e.message); }
    }
    // v149: TRANSFER (RevenueCat moved a store subscription to another app user,
    // e.g. "Restore purchases" while signed in to a different account). The event
    // has no app_user_id, only transferred_from / transferred_to, so it used to be
    // skipped: the new account never got Plus on the server and the old one kept
    // it. Move the newest plusiap: record from the old ids to the new ones.
    if (String(ev.type || "").toUpperCase() === "TRANSFER") {
      const bare = x => String(x || "").replace(/^gid:\/\/shopify\/Customer\//, "").trim().slice(0, 80);
      const from = (Array.isArray(ev.transferred_from) ? ev.transferred_from : []).map(bare).filter(Boolean);
      const to = (Array.isArray(ev.transferred_to) ? ev.transferred_to : []).map(bare).filter(Boolean);
      let best = null; const moved = [];
      if (env.ENTITLEMENTS) {
        for (const f of from.slice(0, 10)) {
          try {
            const rec = JSON.parse((await env.ENTITLEMENTS.get("plusiap:" + f)) || "null");
            if (!rec) continue;
            moved.push([f, rec]);
            if (!best || (rec.expiresMs || 0) > (best.expiresMs || 0) || (rec.active && !best.active)) best = rec;
          } catch (e) {}
        }
        if (best && to.length) {
          for (const t of to.slice(0, 10)) {
            try {
              const cur = JSON.parse((await env.ENTITLEMENTS.get("plusiap:" + t)) || "null");
              // never shorten a subscription the new account already has
              if (cur && cur.active && (cur.expiresMs || 0) >= (best.expiresMs || 0)) continue;
              const active = !!best.active && (!best.expiresMs || best.expiresMs > Date.now());
              await env.ENTITLEMENTS.put("plusiap:" + t, JSON.stringify({ ...best, active, type: "TRANSFER", transferredFrom: from[0] || null, updatedMs: Date.now() }));
            } catch (e) { console.warn("iap transfer put failed:", e.message); }
          }
          for (const [f, rec] of moved) {
            if (to.includes(f)) continue;
            try { await env.ENTITLEMENTS.put("plusiap:" + f, JSON.stringify({ ...rec, active: false, type: "TRANSFER_OUT", transferredTo: to[0] || null, updatedMs: Date.now() })); }
            catch (e) { console.warn("iap transfer clear failed:", e.message); }
          }
        }
      }
      return new Response(JSON.stringify({ ok: true, transfer: true, from: from.length, to: to.length, moved: !!(best && to.length) }), {
        headers: { "content-type": "application/json", "cache-control": "no-store" }
      });
    }
    const rawUid = String(ev.app_user_id || ev.original_app_user_id || "");
    // Accept either a bare customer id or a Shopify gid; store the bare id.
    const customerId = rawUid.replace(/^gid:\/\/shopify\/Customer\//, "").trim();
    if (!customerId) {
      return new Response(JSON.stringify({ ok: true, skipped: "no app_user_id" }), { headers: { "content-type": "application/json" } });
    }
    const type = String(ev.type || "").toUpperCase();
    // v137: pay per pattern. The one-time "unlock this pattern" products are NOT
    // Plus: they are recorded as purchases waiting to be claimed for a pattern
    // (POST /pattern-unlock) and must never reach plusiap:, where a
    // NON_RENEWING_PURCHASE with no expiry would read as Plus for ever.
    const evProduct = String(ev.product_id || (Array.isArray(ev.product_ids) ? ev.product_ids[0] : "") || "");
    if (PPP_PRODUCT_RE.test(evProduct)) {
      const r = await pppWebhook(env, customerId, type, ev, evProduct);
      return new Response(JSON.stringify({ ok: true, customerId, pattern: r }), {
        headers: { "content-type": "application/json", "cache-control": "no-store" }
      });
    }
    const INACTIVE = new Set(["EXPIRATION", "CANCELLATION", "BILLING_ISSUE", "SUBSCRIPTION_PAUSED", "REFUND"]);
    const ACTIVE   = new Set(["INITIAL_PURCHASE", "RENEWAL", "UNCANCELLATION", "PRODUCT_CHANGE", "NON_RENEWING_PURCHASE", "SUBSCRIPTION_EXTENDED", "TEMPORARY_ENTITLEMENT_GRANT"]);
    const expiresMs = Number(ev.expiration_at_ms || 0) || 0;
    const productId = ev.product_id || (Array.isArray(ev.product_ids) ? ev.product_ids[0] : null) || null;
    const plan = /year|annual|yr/i.test(String(productId)) ? "annual"
               : /month|mo\b/i.test(String(productId)) ? "monthly" : null;
    // CANCELLATION means "won't renew" but access continues until expiry, so it
    // is judged by the expiry date, not treated as instantly inactive.
    let active;
    if (type === "CANCELLATION") active = expiresMs ? expiresMs > Date.now() : false;
    else if (INACTIVE.has(type)) active = false;
    else if (ACTIVE.has(type))   active = expiresMs ? expiresMs > Date.now() : true;
    else                         active = expiresMs ? expiresMs > Date.now() : undefined;
    const rec = { active: !!active, expiresMs, productId, plan, type, store: String(ev.store || ""), updatedMs: Date.now() };
    if (env.ENTITLEMENTS) {
      try { await env.ENTITLEMENTS.put("plusiap:" + customerId, JSON.stringify(rec)); }
      catch (e) { console.warn("iap put failed:", e.message); }
    }
    return new Response(JSON.stringify({ ok: true, customerId, active: rec.active, type }), {
      headers: { "content-type": "application/json", "cache-control": "no-store" }
    });
  }

  // ── /code?sku=B720 : look up a design's access code ──────────────────────
  // For populating the Shopify metafield and building QR links. Returns the
  // derived code plus a ready-made deep link. Gated behind an admin key so the
  // full code list can't be scraped by anyone hitting the endpoint.
  // ── v93: /push/register, /push/unregister (the app's device token) ────────
  // Anyone can register a device (notifications are not a paid feature); a
  // signed-in customer's id and Plus state ride along so audiences can be
  // targeted. Re-registering the same token just refreshes it.
  if (url.pathname.endsWith("/push/register") || url.pathname.endsWith("/push/unregister")) {
    const bad = (msg, code) => new Response(JSON.stringify({ ok: false, error: msg }), { status: code, headers: { "content-type": "application/json", "cache-control": "no-store" } });
    if (request.method !== "POST") return bad("method not allowed", 405);
    if (!env.ENTITLEMENTS) return bad("storage not configured", 500);
    let b; try { b = await request.json(); } catch (e) { return bad("bad json", 400); }
    const token = String(b.token || "").trim();
    const platform = String(b.platform || "").toLowerCase();
    if (!PUSH_PLATFORMS.includes(platform) || !/^[A-Za-z0-9_:\-]{20,400}$/.test(token)) return bad("bad token", 400);
    const key = "push:" + platform + ":" + token;
    if (url.pathname.endsWith("/push/unregister")) {
      let old = null; try { old = JSON.parse((await env.ENTITLEMENTS.get(key)) || "null"); } catch (e) {}
      await env.ENTITLEMENTS.delete(key);
      if (old && old.cid) { try { await env.ENTITLEMENTS.delete("pushcid:" + old.cid + ":" + await sha256b64(token)); } catch (e) {} }
      return new Response(JSON.stringify({ ok: true }), { headers: { "content-type": "application/json", "cache-control": "no-store" } });
    }
    const lang = PUSH_LANGS.includes(String(b.lang || "").slice(0, 2)) ? String(b.lang).slice(0, 2) : "en";
    let plus = false;
    if (auth.loggedIn && auth.customerId) { try { plus = !!(await plusState(auth, env)).plus; } catch (e) {} }
    let prev = null; try { prev = JSON.parse((await env.ENTITLEMENTS.get(key)) || "null"); } catch (e) {}
    // v104: anyone can register a device, so cap NEW tokens per client IP (20 an hour)
    // to stop a script filling storage with fake devices. Through the Shopify proxy the
    // connecting IP is Shopify's, so there we use the first X-Forwarded-For entry and
    // skip the cap when it is missing (never throttle every customer at once).
    if (!prev) {
      const ip = auth.proxied
        ? String(request.headers.get("x-forwarded-for") || "").split(",")[0].trim()
        : String(request.headers.get("cf-connecting-ip") || "").trim();
      if (ip) {
        const rk = "rlpush:" + ip;
        let n = 0; try { n = +((await env.ENTITLEMENTS.get(rk)) || 0) || 0; } catch (e) {}
        if (n >= 20) return bad("too many new devices, try again later", 429);
        try { await env.ENTITLEMENTS.put(rk, String(n + 1), { expirationTtl: 3600 }); } catch (e) {}
      }
    }
    const tz = /^[A-Za-z_]+(?:\/[A-Za-z0-9_+\-]+){0,2}$/.test(String(b.tz || "")) ? String(b.tz).slice(0, 60) : "";
    const rec = { token, platform, lang, tz, cid: auth.customerId || (prev && prev.cid) || null, plus, app: String(b.app || "").slice(0, 20), ts: (prev && prev.ts) || Date.now(), seen: Date.now() };
    await env.ENTITLEMENTS.put(key, JSON.stringify(rec), { metadata: { lang, plus, cid: rec.cid } });
    if (rec.cid) { try { await env.ENTITLEMENTS.put("pushcid:" + rec.cid + ":" + await sha256b64(token), key); } catch (e) {} }   // v97: per-customer device index
    return new Response(JSON.stringify({ ok: true }), { headers: { "content-type": "application/json", "cache-control": "no-store" } });
  }

  // v108: POST /help/upload?conv=<chat id>&name=<file name>  (body = the file, content-type = its type)
  // A PDF or photo attached in the help chat, kept privately in R2 PATTERNS under
  // "fbf/<day>/<conv>/<rand>-<name>" for the team (Studio → Feedback opens it).
  // -> {ok, file:{k, n, s, t}}. Limits: 10 MB, PDF/JPEG/PNG/WebP/HEIC, 10 files a day per
  // account or IP, 3,000 files stored. Deleting the chat in Studio deletes its files.
  if (url.pathname.endsWith("/help/upload") && url.pathname.indexOf("/partner/") < 0) {
    const h = { "content-type": "application/json", "cache-control": "no-store" };
    const out = (obj) => new Response(JSON.stringify(obj), { status: 200, headers: h });
    if (request.method !== "POST") return out({ ok: false, error: "method not allowed" });
    if (!env.PATTERNS || !env.ENTITLEMENTS) return out({ ok: false, error: "not available right now" });
    const conv = String(url.searchParams.get("conv") || "").replace(/[^a-z0-9]/gi, "").slice(0, 20);
    if (conv.length < 6) return out({ ok: false, error: "no chat" });
    const type = String(request.headers.get("content-type") || "").split(";")[0].trim().toLowerCase();
    if (!FB_FILE_TYPES[type]) return out({ ok: false, error: "type", type: true });
    const len = +(request.headers.get("content-length") || 0) || 0;
    if (len > FB_FILE_MAX) return out({ ok: false, error: "too big", big: true });
    const who = await fbWho(request, auth);
    const day = new Date().toISOString().slice(0, 10);
    const rk = "rlup:" + day + ":" + who;
    let n = 0; try { n = +((await env.ENTITLEMENTS.get(rk)) || 0) || 0; } catch (e) {}
    if (n >= 10) return out({ ok: false, error: "limit", limit: true });
    let total = 0; try { total = +((await env.ENTITLEMENTS.get("fbfcount")) || 0) || 0; } catch (e) {}
    if (total >= 3000) return out({ ok: false, error: "storage full" });
    let buf; try { buf = await request.arrayBuffer(); } catch (e) { return out({ ok: false, error: "upload failed" }); }
    if (!buf || buf.byteLength < 20) return out({ ok: false, error: "empty" });
    if (buf.byteLength > FB_FILE_MAX) return out({ ok: false, error: "too big", big: true });
    let name = String(url.searchParams.get("name") || "file").replace(/[\u0000-\u001F\u007F\/\\<>"]/g, "").replace(/\s+/g, " ").trim().slice(0, 80) || "file";
    const safe = name.replace(/[^\w.\- ]/g, "_").replace(/\s+/g, "_").slice(0, 60);
    const k = "fbf/" + day + "/" + conv + "/" + randAlpha(6) + "-" + safe;
    await env.PATTERNS.put(k, buf, { httpMetadata: { contentType: type, contentDisposition: "inline" }, customMetadata: { name, conv } });
    try { await env.ENTITLEMENTS.put(rk, String(n + 1), { expirationTtl: 90000 }); } catch (e) {}
    try { await env.ENTITLEMENTS.put("fbfcount", String(total + 1)); } catch (e) {}
    return out({ ok: true, file: { k, n: name, s: buf.byteLength, t: type } });
  }

  // v107: /help/chat — instant AI answers inside the help chat (Claude Haiku 5.5).
  // GET  -> {ok, ai}  (ai = the ANTHROPIC_API_KEY secret is set; without it the chat
  //         simply forwards messages to the team like before)
  // POST {messages:[{role:"user"|"assistant", content}], lang, platform, where, kind,
  //       conv, name, app, attach?:{k,n,s,t}} -> {ok:true, text} | {ok:false, error, off?, limit?}
  // POST {conv, outcome:"helped"|"team"} only marks how a saved chat ended.
  // v108: every AI chat is saved (Cristian: people leave without pressing anything) as one
  // record per chat in the feedback inbox ("fb:<chat start ts>:<chat tag>", chat:true),
  // updated after each answer; the chat says so. An attached PDF/photo is shown to the AI
  // on the turn it was sent (≤5 MB, not HEIC) and kept for the team.
  // Limits: 20 messages an hour and 60 a day per account or IP, 3,000 a day for
  // everyone together, 10 questions per chat, 1,000 characters per message.
  if (url.pathname.endsWith("/help/chat") && url.pathname.indexOf("/partner/") < 0) {
    const h = { "content-type": "application/json", "cache-control": "no-store" };
    const out = (obj) => new Response(JSON.stringify(obj), { status: 200, headers: h });
    // v130: no AI answers for users in mainland China (Apple China AIGC declaration, answered
    // "No" because the feature is geoblocked there). The chat then goes to the team as before.
    let helpCn = false;
    try { helpCn = String((request.cf && request.cf.country) || request.headers.get("cf-ipcountry") || "").toUpperCase() === "CN"; } catch (e) {}
    const aiOn = (!!env.ANTHROPIC_API_KEY || !!env.HUB_PATTERNS_KEY) && !helpCn;   // v159 + Aburel through the hub
    // v159: GET ?conv=<chat id>&wait=1 = a late answer from Aburel for this chat ({ok, text} or {ok, pending:true}), waits up to 20 s.
    const waitConv = String(url.searchParams.get("conv") || "").replace(/[^a-z0-9]/gi, "").slice(0, 20);
    if (request.method === "GET" && waitConv && url.searchParams.get("wait") && env.HUB_PATTERNS_KEY && env.ENTITLEMENTS) {
      const st = await hcbGet(env, waitConv); if (!st || !st.chat) return out({ ok: false, error: "no chat" });
      const ans = await hcbWait(env, st, 20000);
      if (!ans) return out({ ok: true, pending: true });
      st.hist = (st.hist || []).concat([{ role: "assistant", content: ans }]).slice(-40); st.pending = false; await hcbPut(env, waitConv, st);
      try { await fbChatSave(env, waitConv, { hist: st.hist }); } catch (e) {}
      return out({ ok: true, text: ans });
    }
    if (request.method === "GET") return out({ ok: true, ai: aiOn });
    if (request.method !== "POST") return out({ ok: false, error: "method not allowed" });
    let b; try { b = await request.json(); } catch (e) { return out({ ok: false, error: "bad json" }); }
    if (b && b.hp) return out({ ok: false, error: "off", off: true });
    const conv = String((b && b.conv) || "").replace(/[^a-z0-9]/gi, "").slice(0, 20);
    if (b && (b.outcome === "helped" || b.outcome === "team") && !Array.isArray(b.messages)) {
      if (conv && env.ENTITLEMENTS) await fbChatSave(env, conv, { outcome: b.outcome });
      return out({ ok: true });
    }
    if (!aiOn) return out({ ok: false, error: "off", off: true });
    const all = Array.isArray(b && b.messages) ? b.messages : [];
    if (all.length > 40 || all.filter((m) => m && m.role !== "assistant").length > 10) return out({ ok: false, error: "long chat", long: true });
    const raw = all.slice(-20);
    const msgs = [];
    for (const m of raw) {
      const role = m && m.role === "assistant" ? "assistant" : "user";
      const content = String((m && m.content) || "").replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "").trim().slice(0, 1000);
      if (!content) continue;
      if (msgs.length && msgs[msgs.length - 1].role === role) msgs[msgs.length - 1].content += "\n" + content;
      else msgs.push({ role, content });
    }
    while (msgs.length && msgs[0].role !== "user") msgs.shift();
    if (!msgs.length || msgs[msgs.length - 1].role !== "user") return out({ ok: false, error: "no question" });
    if (msgs.filter((m) => m.role === "user").length > 10) return out({ ok: false, error: "long chat", long: true });
    const who = await fbWho(request, auth);
    const now = new Date(), day = now.toISOString().slice(0, 10), hour = now.toISOString().slice(0, 13);
    if (env.ENTITLEMENTS) {
      const keys = [["rlai:h:" + hour + ":" + who, 20, 4000], ["rlai:d:" + day + ":" + who, 60, 90000], ["rlai:g:" + day, 3000, 90000]];
      const vals = [];
      for (const k of keys) { let n = 0; try { n = +((await env.ENTITLEMENTS.get(k[0])) || 0) || 0; } catch (e) {} vals.push(n); }
      for (let i = 0; i < keys.length; i++) if (vals[i] >= keys[i][1]) return out({ ok: false, error: "limit", limit: true });
      for (let i = 0; i < keys.length; i++) { try { await env.ENTITLEMENTS.put(keys[i][0], String(vals[i] + 1), { expirationTtl: keys[i][2] }); } catch (e) {} }
    }
    const LANGN = { en: "English", fr: "French", de: "German", nl: "Dutch", ru: "Russian", uk: "Ukrainian", es: "Spanish", it: "Italian" };
    const lang = LANGN[String((b && b.lang) || "").slice(0, 2)] ? String(b.lang).slice(0, 2) : "en";
    const platKey = ["ios", "android", "web"].includes(String((b && b.platform) || "")) ? String(b.platform) : "web";
    const plat = { ios: "the iPhone/iPad app", android: "the Android app", web: "the website" }[platKey];
    const where = String((b && b.where) || "").replace(/[^\w\-]/g, "").slice(0, 30);
    const kind = ["problem", "idea", "question", "account", "other"].includes(String((b && b.kind) || "")) ? String(b.kind) : "other";
    // An attachment from /help/upload: only a key of this chat; shown to the AI if it can read it.
    const att = fbFileOk(b && b.attach, conv);
    // v159: Aburel first, while the hub has him switched on for Patternly ("Aburel only": Haiku answers only when the hub says off or is down)
    {
      const lastQ = msgs[msgs.length - 1].content + (att ? "\n[The user attached the file \"" + att.n + "\", which you cannot open; ask them to describe it.]" : "");
      const hub = await hcbAsk(env, auth, conv, all, lastQ, { name: String((b && b.name) || "").replace(/[\u0000-\u001F\u007F<>]/g, "").trim().slice(0, 40), lang, platform: platKey, where, kind, app: String((b && b.app) || "").replace(/[^\w.\-]/g, "").slice(0, 20), plan: auth.loggedIn ? "signed in" : "signed out" });
      if (hub && hub.limit) return out({ ok: false, error: "limit", limit: true });
      if (hub) {
        try { await fbChatSave(env, conv, { hist: hub.hist, kind, lang, platform: platKey, where, app: String((b && b.app) || "").replace(/[^\w.\-]/g, "").slice(0, 20), name: String((b && b.name) || "").replace(/[\u0000-\u001F\u007F<>]/g, "").replace(/\s+/g, " ").trim().slice(0, 40), file: att || null }); } catch (e) {}
        if (hub.pending) return out({ ok: true, pending: true, text: HCB_WAITING[lang] || HCB_WAITING.en });
        return out({ ok: true, text: hub.text, by: "aburel" });
      }
      if (!env.ANTHROPIC_API_KEY) return out({ ok: false, error: "off", off: true });
    }
    let attNote = "";
    if (att && env.PATTERNS) {
      const AI_TYPES = { "application/pdf": "document", "image/jpeg": "image", "image/png": "image", "image/webp": "image", "image/gif": "image" };
      let obj = null; try { obj = (AI_TYPES[att.t] && att.s <= 5 * 1048576) ? await env.PATTERNS.get(att.k) : null; } catch (e) {}
      const last = msgs[msgs.length - 1];
      if (obj) {
        const data = b64FromBuf(await obj.arrayBuffer());
        last.content = [{ type: AI_TYPES[att.t], source: { type: "base64", media_type: att.t, data } }, { type: "text", text: last.content }];
        attNote = " The user attached the file \"" + att.n + "\" (shown above their message). Look at it to help.";
      } else {
        attNote = " The user attached the file \"" + att.n + "\", which you cannot open; ask them to describe in words what it shows.";
      }
    }
    // v113: same country check as /whoami (v111 free kits by QR), so the assistant does not
    // tell a Russian, Ukrainian or Belarusian kit owner that they need Plus.
    let helpFreeKits = false;
    try { const cc = String((request.cf && request.cf.country) || request.headers.get("cf-ipcountry") || "").toUpperCase(); helpFreeKits = !!cc && freeKitCountries(env).indexOf(cc) !== -1; } catch (e) {}
    const system = HELP_SHEET + "\n\nThis user is on " + plat + ". The app language is " + LANGN[lang] +
      "; answer in the language the user writes in (default " + LANGN[lang] + ")." +
      " They picked the reason \"" + kind + "\"." + (where ? " They opened the chat from: " + where + "." : "") + attNote +
      (helpFreeKits ? " In this user's country a Luca-S kit opened with its QR code or access code opens free in the Tracker without Plus." : "");
    let r, j;
    try {
      const ac = new AbortController(); const tm = setTimeout(() => ac.abort(), att ? 45000 : 25000);
      r = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST", signal: ac.signal,
        headers: { "content-type": "application/json", "x-api-key": env.ANTHROPIC_API_KEY, "anthropic-version": "2026-10-21" },
        body: JSON.stringify({ model: "claude-haiku-5-5", max_tokens: 900, system, messages: msgs, output_config: { effort: "low" } })
      });
      clearTimeout(tm);
      j = await r.json();
    } catch (e) { return out({ ok: false, error: "busy" }); }
    if (!r.ok || !j || j.type === "error") { console.log("help/chat api error", r && r.status, j && j.error && j.error.type); return out({ ok: false, error: "busy" }); }
    if (j.stop_reason === "refusal") return out({ ok: false, error: "refusal" });
    const text = (j.content || []).filter((c) => c && c.type === "text").map((c) => c.text).join("\n").trim().slice(0, 3000);
    if (!text) return out({ ok: false, error: "busy" });
    if (conv && env.ENTITLEMENTS) {
      const hist = all.map((m) => ({ role: m && m.role === "assistant" ? "assistant" : "user", content: String((m && m.content) || "").slice(0, 1000) }));
      hist.push({ role: "assistant", content: text });
      try {
        await fbChatSave(env, conv, { hist, kind, lang, platform: platKey, where,
          app: String((b && b.app) || "").replace(/[^\w.\-]/g, "").slice(0, 20),
          name: String((b && b.name) || "").replace(/[\u0000-\u001F\u007F<>]/g, "").replace(/\s+/g, " ").trim().slice(0, 40),
          file: att || null });
      } catch (e) { console.log("help/chat save failed", e && e.message); }
    }
    return out({ ok: true, text });
  }

  // v106: POST /feedback — the in-app help chat ("Help & suggestions"): one record per message,
  // kind = problem | idea | question | account | other, optional first name and a chat id (conv).
  // Stored in ENTITLEMENTS under "fb:<ts>:<rand>" (value = full record, metadata =
  // the few fields the Studio list needs). Privacy: no IP, no name; the account id
  // only to count the rate limit, and an email ONLY when a signed-in user said
  // "Yes, email me". Caps: 10 a day per account or IP, 2,000 chars, 5,000 stored.
  if (url.pathname.endsWith("/feedback") && url.pathname.indexOf("/partner/") < 0) {
    const h = { "content-type": "application/json", "cache-control": "no-store" };
    const out = (code, obj) => new Response(JSON.stringify(obj), { status: code, headers: h });
    if (request.method !== "POST") return out(405, { ok: false, error: "method not allowed" });
    if (!env.ENTITLEMENTS) return out(200, { ok: false, error: "not available right now" });
    let b; try { b = await request.json(); } catch (e) { return out(200, { ok: false, error: "bad json" }); }
    if (b && b.hp) return out(200, { ok: true });                       // honeypot: pretend it worked
    const kind = ["problem", "idea", "question", "account", "other"].includes(String((b && b.kind) || "")) ? String(b.kind) : "other";
    const name = String((b && b.name) || "").replace(/[\u0000-\u001F\u007F<>]/g, "").replace(/\s+/g, " ").trim().slice(0, 40);
    const conv = String((b && b.conv) || "").replace(/[^a-z0-9]/gi, "").slice(0, 20);
    const text = String((b && b.text) || "").replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "").replace(/\s+\n/g, "\n").trim().slice(0, 2000);
    if (text.length < 5) return out(200, { ok: false, error: "too short" });
    const plat = ["ios", "android", "web"].includes(String(b.platform || "")) ? String(b.platform) : "web";
    const lang = PUSH_LANGS.includes(String(b.lang || "").slice(0, 2)) ? String(b.lang).slice(0, 2) : "en";
    const app = String(b.app || "").replace(/[^\w.\-]/g, "").slice(0, 20);
    const where = String(b.where || "").replace(/[^\w\-]/g, "").slice(0, 30);
    const ip = auth.proxied
      ? String(request.headers.get("x-forwarded-for") || "").split(",")[0].trim()
      : String(request.headers.get("cf-connecting-ip") || "").trim();
    const who = auth.loggedIn && auth.customerId ? "c" + auth.customerId : (ip ? "i" + await sha256b64(ip) : "");
    const day = new Date().toISOString().slice(0, 10);
    if (who) {
      const rk = "rlfb:" + day + ":" + who;
      let n = 0; try { n = +((await env.ENTITLEMENTS.get(rk)) || 0) || 0; } catch (e) {}
      if (n >= 10) return out(200, { ok: false, error: "limit", limit: true });
      try { await env.ENTITLEMENTS.put(rk, String(n + 1), { expirationTtl: 90000 }); } catch (e) {}
    }
    let total = 0; try { total = +((await env.ENTITLEMENTS.get("fbcount")) || 0) || 0; } catch (e) {}
    if (total >= 5000) return out(200, { ok: false, error: "inbox full" });
    const ts = Date.now();
    const id = String(ts).padStart(13, "0") + ":" + randAlpha(6);
    const rec = { id, ts, kind, text, lang, platform: plat, app, where, status: "new" };
    if (name) rec.name = name;
    if (conv) rec.conv = conv;
    if (b.contact === true && auth.loggedIn && auth.email) rec.email = String(auth.email).slice(0, 200);
    const files = (Array.isArray(b.files) ? b.files : []).slice(0, 5).map((f) => fbFileOk(f, conv)).filter(Boolean);   // v108
    if (files.length) rec.files = files;
    await env.ENTITLEMENTS.put("fb:" + id, JSON.stringify(rec), { metadata: { kind, status: "new", ts } });
    try { await env.ENTITLEMENTS.put("fbcount", String(total + 1)); } catch (e) {}
    return out(200, { ok: true });
  }

  // v100: GET /streak -> {streak, best, days:[...]} for the signed-in customer
  if (url.pathname.endsWith("/streak") && request.method === "GET") {
    const h = { "content-type": "application/json", "cache-control": "no-store" };
    if (!auth.loggedIn || !auth.customerId || !env.ENTITLEMENTS) return new Response(JSON.stringify({ streak: 0, best: 0, days: [] }), { headers: h });
    const u = await pushAutoUser(env, auth.customerId);
    const act = Array.isArray(u.act) ? u.act : [];
    // a streak is only alive if the last active day is today or yesterday (UTC)
    const today = new Date(Date.now()).toISOString().slice(0, 10), yday = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
    const alive = act.length && (act[act.length - 1] === today || act[act.length - 1] === yday);
    return new Response(JSON.stringify({ streak: alive ? (u.streak | 0) : 0, best: u.best | 0, days: act.slice(-35), today }), { headers: h });
  }

  // v153: free photo-to-pattern service in the shop (see handleShopPattern)
  if (/\/shop-pattern(\/|$)/.test(url.pathname)) return handleShopPattern(request, url, env, auth);

  if (url.pathname.indexOf("/partner/") >= 0) {
    return handlePartnerApi(request, url, env, context);
  }

  // v85: clean kit URL for printed QR codes / Shopify redirects.
  //   GET /apps/patternly/kit/<SKU>  ->  302 to ?sku=<SKU>&code=<code>#tracker
  // The access code is resolved server-side (PATTERN_CODES override, then the
  // derived code), so nothing secret is ever printed or stored in Shopify.
  {
    const km = /\/kit\/([A-Za-z0-9][A-Za-z0-9-]{0,30})\/?$/.exec(url.pathname);
    if (km && request.method === "GET") {
      const sku = km[1].toUpperCase();
      const code = await codeFor(sku + "/chart.pdf", env);
      const base = env.APP_PUBLIC_URL || "https://luca-s.com/apps/patternly";
      const link = code
        ? base + "?sku=" + encodeURIComponent(sku) + "&code=" + encodeURIComponent(code) + "#tracker"
        : base + "?sku=" + encodeURIComponent(sku) + "#tracker";
      return new Response(null, {
        status: 302,
        headers: { "location": link, "cache-control": "no-store" }
      });
    }
  }

  if (url.pathname === "/code" || url.pathname.endsWith("/code")) {
    const adminKey = env.CODE_ADMIN_KEY;
    const given = url.searchParams.get("key") || request.headers.get("x-admin-key") || "";
    if (!adminKey || !timingSafeEqual(given, adminKey)) {
      return new Response(JSON.stringify({ error: "unauthorized" }), {
        status: 401, headers: { "content-type": "application/json", "cache-control": "no-store" }
      });
    }
    const sku = (url.searchParams.get("sku") || "").trim().toUpperCase();
    if (!sku) {
      return new Response(JSON.stringify({ error: "sku required" }), {
        status: 400, headers: { "content-type": "application/json", "cache-control": "no-store" }
      });
    }
    const code = await codeFor(sku + "/chart.pdf", env);
    const base = env.APP_PUBLIC_URL || "https://luca-s.com/apps/patternly";
    const link = base + "?sku=" + encodeURIComponent(sku) + "&code=" + encodeURIComponent(code) + "#tracker";
    return new Response(JSON.stringify({ sku, code, link }), {
      headers: { "content-type": "application/json", "cache-control": "no-store" }
    });
  }

  if (url.pathname === "/whoami" || url.pathname.endsWith("/whoami")) {
    // Config readout: presence only, never values. This is what tells you
    // whether a missing gate is a stale deploy or a missing variable.
    const body = {
      ...auth,
      mw: MW_VERSION,
      patternsBound: !!env.PATTERNS,
      accessCodeSet: !!env.PATTERN_ACCESS_CODE,
      perKitCodes: !!env.PATTERN_CODES,
      entitlement: !!(env.SHOPIFY_ADMIN_TOKEN || (env.SHOPIFY_CLIENT_ID && env.SHOPIFY_CLIENT_SECRET)),
      adminTokenDirect: !!env.SHOPIFY_ADMIN_TOKEN,
      entitlementsPersist: !!env.ENTITLEMENTS,
      catalogueLive: !!(env.SHOPIFY_STORE && env.SHOPIFY_STOREFRONT_TOKEN),
      customerAuth: !!(env.CUSTOMER_CLIENT_ID && env.CUSTOMER_CLIENT_SECRET && env.CUSTOMER_SESSION_SECRET),
      enforceProxy: ENFORCE_PROXY
    };

    // The visitor's country, as Cloudflare geolocates the real client IP that
    // Shopify's App Proxy forwards. This matches what luca-s.com uses for its
    // own currency display, so the pricing page can agree with the shop instead
    // of guessing from the device clock.
    try {
      const cc = (request.cf && request.cf.country)
              || request.headers.get("cf-ipcountry") || null;
      if (cc && cc !== "XX" && cc !== "T1") body.country = String(cc).toUpperCase();
    } catch (e) {}
    // v111: free kits by QR in countries where Plus cannot be paid for (Russian
    // cards are refused by Apple, Google and Shopify; Ukraine gets the same so it
    // is never charged for what Russia gets free; v134 adds Belarus, also
    // sanctioned, Cristian 10 Dec 2026). Only the kit itself opens free
    // in the Tracker; every other Plus feature stays paid. The kit files are still
    // gated by purchase or access code below, so this flag unlocks nothing alone.
    // Switch: env FREE_KIT_COUNTRIES (see freeKitCountries).
    // A signed-in customer also gets freeKitSkus: kits they opened while free,
    // which stay free for them if the list changes (see freeKitLatch).
    try {
      body.freeKits = partnerKitsFree(env) || !!(body.country && freeKitCountries(env).indexOf(body.country) !== -1);   // v160: every kit is free, also in app versions older than the free plan
      body.welcomeKits = await freeKitList(env);   // v131/v133: free for everyone in the Tracker
      if (freePlanOn(env)) { body.freePlan = true; body.freeUploads = freeUploads(env); }   // v151
      if (auth.loggedIn && auth.customerId && env.ENTITLEMENTS) {
        const kept = JSON.parse((await env.ENTITLEMENTS.get("freekit:" + auth.customerId)) || "[]");
        if (kept && kept.length) body.freeKitSkus = kept;
        const paid = await pppKeys(env, auth.customerId);   // v137: patterns bought one by one
        if (paid.length) body.paidPatterns = paid;
      }
    } catch (e) {}

    // A signed-in customer gets their own email and the SKUs they own, so the
    // account page can show "your patterns" without a second round trip. This
    // is the customer's own data and nobody else's — the id comes from
    // Shopify's signature, so it cannot be asked for on another's behalf.
    if (auth.loggedIn && auth.customerId) {
      try {
        if (auth.email) body.email = auth.email;   // already have it from the OAuth session
        if (!body.email) {
          const who = await adminQuery(env, CUSTOMER_EMAIL_QUERY, {
            id: "gid://shopify/Customer/" + auth.customerId
          });
          if (who && who.customer && who.customer.email) body.email = who.customer.email;
        }
        Object.assign(body, await plusState(auth, env));
        const owned = await ownedSkus(auth.customerId, env);
        if (owned) body.ownedSkus = [...owned].sort();
      } catch (e) {
        // Never fail /whoami over this — sign-in state still matters.
        console.warn("whoami entitlement summary failed:", e.message);
      }
    }

    // ?debug=1 runs the entitlement lookup live and reports where it stops.
    // A customer only ever sees their OWN purchases here, and every step is
    // named, so a failure points at one layer instead of "it doesn't work".
    if (url.searchParams.get("debug") === "1") {
      const d = { step: "start" };
      try {
        if (!env.SHOPIFY_ADMIN_TOKEN && !(env.SHOPIFY_CLIENT_ID && env.SHOPIFY_CLIENT_SECRET)) {
          d.step = "not-configured";
          d.hint = "Set SHOPIFY_ADMIN_TOKEN (from a legacy custom app), or SHOPIFY_CLIENT_ID + SHOPIFY_CLIENT_SECRET";
        } else if (!auth.proxied) {
          d.step = "not-proxied";
          d.hint = "Open this through luca-s.com/apps/patternly/whoami?debug=1 — a bare pages.dev request carries no Shopify signature";
        } else if (!auth.loggedIn) {
          d.step = "not-signed-in";
          d.hint = "Signature verified, but Shopify sent no logged_in_customer_id — sign in on luca-s.com first";
        } else {
          d.customerId = auth.customerId;
          d.step = "minting-admin-token";
          const tok = await adminToken(env);
          d.tokenOk = !!tok;
          d.step = "reading-customer";
          const who = await adminQuery(env, CUSTOMER_EMAIL_QUERY, {
            id: "gid://shopify/Customer/" + auth.customerId
          });
          const email = who && who.customer && who.customer.email;
          d.emailFound = !!email;
          if (email) d.emailMasked = email.replace(/^(.).*(@.*)$/, "$1***$2");
          d.step = "reading-orders";
          const owned = await ownedSkus(auth.customerId, env);
          d.skus = owned ? [...owned].sort() : null;
          d.skuCount = owned ? owned.size : 0;
          d.step = "done";
          if (!d.skuCount) {
            d.hint = "No SKUs found. Either the order is older than 60 days (needs read_all_orders), the checkout used a different email, or the line items carry no SKU.";
          }
        }
      } catch (e) {
        d.error = e.message;
        d.hint = "Lookup threw at step '" + d.step + "'. A 403 here usually means the app install has not been updated with read_customers / read_orders.";
      }
      body.entitlementCheck = d;
    }
    return new Response(JSON.stringify(body), {
      headers: { "content-type": "application/json", "cache-control": "no-store" }
    });
  }

  // ── /plus: start the free trial ──────────────────────────────────────────
  // One trial per customer, recorded server-side so clearing the browser or
  // switching device cannot restart it.
  if (url.pathname === "/plus/trial" || url.pathname.endsWith("/plus/trial")) {
    if (!auth.loggedIn || !auth.customerId) {
      return new Response(JSON.stringify({ error: "signin" }), {
        status: 401, headers: { "content-type": "application/json", "cache-control": "no-store" }
      });
    }
    if (!env.ENTITLEMENTS) {
      return new Response(JSON.stringify({ error: "storage" }), {
        status: 500, headers: { "content-type": "application/json" }
      });
    }
    const key = "trial:" + auth.customerId;
    const existing = await env.ENTITLEMENTS.get(key);
    if (existing) {
      return new Response(existing, {
        status: 409, headers: { "content-type": "application/json", "cache-control": "no-store" }
      });
    }
    const rec = { startedAt: Date.now(), endsAt: Date.now() + TRIAL_DAYS * 86400000 };
    await env.ENTITLEMENTS.put(key, JSON.stringify(rec));
    return new Response(JSON.stringify(rec), {
      headers: { "content-type": "application/json", "cache-control": "no-store" }
    });
  }

  // ── /plus/billing: what the account page shows ───────────────────────────
  //
  // Plan, what was last paid, when the next charge is due, and every Plus
  // invoice. Assembled from orders, because subscription contracts are closed
  // to this token (see the note above plusFromOrders).
  //
  // One honest limitation: nextBilling is DERIVED — last payment plus the plan
  // interval — not read from the contract. It is correct for an untouched
  // subscription and wrong if the customer paused or rescheduled, so the app
  // labels it as expected rather than certain.
  if (url.pathname === "/plus/billing" || url.pathname.endsWith("/plus/billing")) {
    if (!auth.loggedIn || !auth.customerId) {
      return new Response(JSON.stringify({ error: "signin" }), {
        status: 401, headers: { "content-type": "application/json", "cache-control": "no-store" }
      });
    }

    const out = { plus: false, plan: null, invoices: [] };
    try {
      const st = await plusState(auth, env);
      out.plus = st.plus;
      out.plan = st.plan || null;
      out.source = st.source || null;
      out.plusUntil = st.plusUntil || null;
      out.paidAt = st.paidAt || null;
      out.trialEndsAt = st.trialEndsAt || null;

      const who = await adminQuery(env, CUSTOMER_EMAIL_QUERY, {
        id: "gid://shopify/Customer/" + auth.customerId
      });
      const email = who && who.customer && who.customer.email;

      if (email) {
        const plans = plusPlans(env);
        const since = new Date(Date.now() - 800 * 86400000).toISOString().slice(0, 10);
        const q = `email:${JSON.stringify(email)} AND created_at:>=${since}`;
        let cursor = null;
        for (let page = 0; page < 8; page++) {
          const data = await adminQuery(env, ORDER_INVOICES_QUERY, { q, cursor });
          const orders = data && data.orders;
          if (!orders) break;
          for (const o of orders.nodes) {
            const line = o.lineItems.nodes.find(li =>
              li.sku && plans.has(String(li.sku).trim().toUpperCase()));
            if (!line) continue;                       // not a membership order
            const money = (o.totalPriceSet && o.totalPriceSet.shopMoney) || {};
            out.invoices.push({
              name: o.name,
              at: Date.parse(o.createdAt) || 0,
              amount: money.amount || null,
              currency: money.currencyCode || null,
              url: o.statusPageUrl || null,
              status: o.cancelledAt ? "CANCELLED" : (o.displayFinancialStatus || null),
              voided: lineIsVoid(o, line),
              plan: plans.get(String(line.sku).trim().toUpperCase()) >= PLUS_YEAR_WINDOW_DAYS
                    ? "annual" : "monthly"
            });
          }
          if (!orders.pageInfo.hasNextPage) break;
          cursor = orders.pageInfo.endCursor;
        }
        out.invoices.sort((a, b) => b.at - a.at);
      }

      // Derived, not authoritative — see the note above.
      const live = out.invoices.find(i => !i.voided);
      if (live) {
        const interval = out.plan === "annual" ? 365 : 30;
        out.nextBilling = live.at + interval * 86400000;
        out.nextBillingEstimated = true;
        out.lastAmount = live.amount;
        out.lastCurrency = live.currency;
      }
    } catch (e) {
      console.warn("billing lookup failed:", e.message);
      out.error = e.message;
    }

    return new Response(JSON.stringify(out), {
      headers: { "content-type": "application/json", "cache-control": "no-store" }
    });
  }

  // ── /exports: monthly export quota for the free tier ─────────────────────
  //
  // Free accounts get FREE_EXPORTS_PER_MONTH files; Plus is unlimited. The
  // count lives server-side so it survives a cleared browser — but only for
  // signed-in customers. Anonymous visitors are counted in the app's own
  // storage, which is trivially reset; that is accepted. The limit is a nudge
  // towards an account, not a lock, and the honest place to make it real is at
  // sign-in rather than in an arms race with incognito windows.
  //
  // Saving a pattern does not count. Only a file actually leaving the app does.
  //
  // GET  /exports  -> {used, limit, plus, resetsAt}
  // POST /exports  -> same, after incrementing; 402 when the month is spent
  if (url.pathname === "/exports" || url.pathname.endsWith("/exports")) {
    if (!auth.loggedIn || !auth.customerId) {
      return new Response(JSON.stringify({ error: "signin" }), {
        status: 401, headers: { "content-type": "application/json", "cache-control": "no-store" }
      });
    }
    if (!env.ENTITLEMENTS) {
      return new Response(JSON.stringify({ error: "storage" }), {
        status: 500, headers: { "content-type": "application/json" }
      });
    }

    const limit = Number(env.FREE_EXPORTS_PER_MONTH) || FREE_EXPORTS_PER_MONTH;
    const plus  = (await plusState(auth, env)).plus || freePlanOn(env);   // v151: free plan = no export limit

    // Month boundaries in UTC. A stitcher in Auckland rolls over a few hours
    // early and one in Los Angeles a few late; that is not worth a timezone
    // round trip, and erring early is the friendlier direction.
    const now = new Date();
    const month = now.toISOString().slice(0, 7);            // YYYY-MM
    const resetsAt = Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + 1, 1);
    const key = "exports:" + auth.customerId + ":" + month;

    const read = async () => Number(await env.ENTITLEMENTS.get(key)) || 0;
    const body = (used) => JSON.stringify({
      used, limit, plus, resetsAt,
      remaining: plus ? null : Math.max(0, limit - used)
    });
    const json = (used, status) => new Response(body(used), {
      status: status || 200,
      headers: { "content-type": "application/json", "cache-control": "no-store" }
    });

    if (request.method === "GET") return json(await read());

    if (request.method === "POST") {
      const used = await read();
      // Plus is not counted at all — no write, so cancelling later starts the
      // free allowance clean rather than mid-month with a phantom tally.
      if (plus) return json(used);
      if (used >= limit) return json(used, 402);
      // Last-write-wins: two exports fired in the same instant could count as
      // one. KV has no atomic increment, and under-counting by one occasionally
      // is a far better failure than blocking someone's work.
      await env.ENTITLEMENTS.put(key, String(used + 1), {
        expirationTtl: 70 * 86400            // tidies itself well after the month
      });
      return json(used + 1);
    }

    return new Response("method not allowed", { status: 405 });
  }

  // ── /account/delete: "Delete my account" (v124) ─────────────────────────
  // Apple and Google require an in-app way to delete the account. The sign-in itself
  // is the customer's Luca-S shop account (Shopify), which also holds their orders, so
  // this route deletes everything PATTERNLY keeps for the account and files a request
  // in Studio › Feedback for the team to close the shop account.
  //   POST /account/delete  {confirm:"DELETE"}  ->  {ok, removed:{…}}
  // Deleted: stitch progress, synced uploaded patterns and Editor designs (records and
  // files), My threads, streak / notification history, this account's push devices,
  // free-kit and code-opened kit lists, export counters.
  // Kept on purpose: the "trial used" marker (one free trial per account) and the store
  // subscription state and revenue ledger (a running subscription is cancelled in the
  // App Store / Google Play / shop, not here).
  if (url.pathname.endsWith("/account/delete")) {
    const json = (obj, code) => new Response(JSON.stringify(obj), {
      status: code || 200, headers: { "content-type": "application/json", "cache-control": "no-store" }
    });
    if (request.method !== "POST") return json({ ok: false, error: "method" }, 405);
    if (!auth.loggedIn || !auth.customerId) return json({ ok: false, error: "signin" }, 401);
    if (!env.ENTITLEMENTS) return json({ ok: false, error: "storage not configured" }, 500);
    let b = null; try { b = await request.json(); } catch (e) {}
    if (!b || b.confirm !== "DELETE") return json({ ok: false, error: "confirm" }, 400);
    const cid = String(auth.customerId);
    if (!/^[A-Za-z0-9_-]{1,40}$/.test(cid)) return json({ ok: false, error: "bad account" }, 400);
    const removed = { progress: 0, patterns: 0, designs: 0, devices: 0, files: 0, other: 0 };
    const kvKeys = async (prefix) => {
      const names = []; let cursor;
      for (let page = 0; page < 20; page++) {
        const l = await env.ENTITLEMENTS.list({ prefix, limit: 1000, cursor });
        for (const k of l.keys) names.push(k.name);
        if (!l.list_complete) cursor = l.cursor; else break;
      }
      return names;
    };
    const kvDel = async (name) => { try { await env.ENTITLEMENTS.delete(name); return 1; } catch (e) { return 0; } };
    const r2Wipe = async (bucket) => {
      if (!bucket) return 0;
      let n = 0, cursor;
      for (let page = 0; page < 20; page++) {
        const l = await bucket.list({ prefix: cid + "/", limit: 1000, cursor });
        for (const o of (l.objects || [])) { try { await bucket.delete(o.key); n++; } catch (e) {} }
        if (l.truncated) cursor = l.cursor; else break;
      }
      return n;
    };
    try {
      for (const k of await kvKeys("prog:" + cid + ":")) removed.progress += await kvDel(k);
      for (const k of await kvKeys("upat:" + cid + ":")) removed.patterns += await kvDel(k);
      for (const k of await kvKeys("edpat:" + cid + ":")) removed.designs += await kvDel(k);
      for (const p of ["updel:", "edpdel:", "exports:"]) for (const k of await kvKeys(p + cid + ":")) removed.other += await kvDel(k);
      for (const k of await kvKeys("pushcid:" + cid + ":")) {
        try { const dev = await env.ENTITLEMENTS.get(k); if (dev && /^push:/.test(dev)) await kvDel(dev); } catch (e) {}
        removed.devices += await kvDel(k);
      }
      for (const k of ["stash:" + cid, "pushauto:u:" + cid, "freekit:" + cid, "cust:" + cid, "codeuse:c" + cid, "ppkeys:" + cid, "ppbuy:" + cid]) removed.other += await kvDel(k);
      _cache.delete("owned:" + cid);
      removed.files += await r2Wipe(env.USER_PATTERNS);
      removed.files += await r2Wipe(env.EDITOR_PATTERNS);
    } catch (e) {
      return json({ ok: false, error: "failed", detail: String(e && e.message || e).slice(0, 200), removed }, 500);
    }
    // Tell the team (Studio › Feedback), with the email so the shop account can be closed.
    try {
      let email = auth.email || "";
      if (!email) { try { const who = await adminQuery(env, CUSTOMER_EMAIL_QUERY, { id: "gid://shopify/Customer/" + cid }); email = (who && who.customer && who.customer.email) || ""; } catch (e) {} }
      const ts = Date.now(), id = String(ts).padStart(13, "0") + ":" + randAlpha(6);
      const rec = { id, ts, kind: "account", status: "new", lang: "en", platform: ["ios", "android", "web"].includes(String(b.platform || "")) ? String(b.platform) : "web", where: "delete-account",
        text: "Account deletion requested from the app. All Patternly data for this account was deleted automatically (" + removed.progress + " kit progress, " + removed.patterns + " uploaded patterns, " + removed.designs + " designs). The customer also asks for their Luca-S account to be closed: Shopify admin › Customers › find the email › More actions › Erase personal data. Customer id " + cid + "." };
      if (email) rec.email = String(email).slice(0, 200);
      await env.ENTITLEMENTS.put("fb:" + id, JSON.stringify(rec), { metadata: { kind: "account", status: "new", ts } });
    } catch (e) { console.warn("delete-account notice failed:", e.message); }
    return json({ ok: true, removed });
  }

  // ── /stash: "My threads" that follow the account (v109) ─────────────────
  // The threads a stitcher owns, shared by every shopping list. One small JSON
  // record per account in KV: {h: have, c: skeins counted, m: label/colour,
  // u: per-thread change time}. The app merges per thread (newest change wins),
  // so removing a thread on one device removes it everywhere.
  //   GET /stash  -> {data:{h,c,m,u}|null, ts}
  //   PUT /stash  <- {data:{h,c,m,u}}
  // ── v139: /knit/list + /knit/file : the Knit & crochet library ───────────
  //   GET /knit/list            -> {signedIn, plus, patterns:[{g,title,craft,image,buy,shop,files:[{id,lang}],open}]}
  //   GET /knit/file?id=<hub id> -> the PDF, by the pattern's access mode (v140, set in Studio): Plus members and/or people who bought it on any shop, or everyone
  // Buying one language opens the pattern in all its languages.
  if (url.pathname.endsWith("/knit/list") || url.pathname.endsWith("/knit/file")) {
    const json = (obj, code) => new Response(JSON.stringify(obj), { status: code || 200, headers: { "content-type": "application/json", "cache-control": "no-store" } });
    if (request.method !== "GET") return json({ error: "method not allowed" }, 405);
    const acc = await knitAccess(env);   // v140: per-pattern access set in Studio
    const groups = knitGroups(await knitManifest(env)).map(g => ({ ...g, access: knitModeOf(acc, g.g) })).filter(g => g.access !== "hidden");
    const signedIn = !!(auth.loggedIn && auth.customerId);
    const isList = url.pathname.endsWith("/knit/list");
    const id = isList ? 0 : (Number(url.searchParams.get("id")) | 0);
    const want = isList ? groups : groups.filter(x => x.files.some(f => f.id === id));
    let plus = false, owned = [];
    if (signedIn) {
      if (want.some(g => g.access === "plus" || g.access === "plus-buyers")) { try { plus = !!(await plusState(auth, env)).plus; } catch (e) {} }
      if (want.some(g => g.access === "buyers" || (g.access === "plus-buyers" && !plus))) owned = await knitOwned(env, auth);
    }
    const bought = g => g.files.some(f => owned.includes(f.id));
    const opens = g => g.access === "free" || (signedIn && (g.access === "plus" ? plus : g.access === "buyers" ? bought(g) : (plus || bought(g))));
    if (isList) return json({ signedIn, plus, patterns: groups.map(g => ({ ...g, open: opens(g) })) });
    const g = want[0];
    if (!g) return json({ error: "not found" }, 404);
    if (!opens(g)) return json(signedIn ? { error: "locked", access: g.access, buy: g.buy, shop: g.shop } : { error: "signin" }, signedIn ? 402 : 401);
    const f = ((await knitManifest(env)).files || []).find(x => x.id === id);
    const o = f && f.key && await env.PATTERNS.get(f.key);
    if (!o) return json({ error: "not found" }, 404);
    return new Response(o.body, { headers: { "content-type": "application/pdf", "content-length": String(o.size), "cache-control": "private, no-store", "x-content-type-options": "nosniff" } });
  }

  // ── v137: /pattern-unlock : claim a bought pattern ─────────────────────────
  //   GET  -> {keys:[...], waiting:[band,...]}
  //   POST <- {key:"k:SKU"|"u:<hash>", band:1..9, code}   (v141: kits need their code)
  //        -> {ok:true, keys} | {ok:false, pending:true} (store has not told us yet)
  //           | 403 {ok:false, error:"code"} (kit without its valid code)
  //   POST <- {key:"k:SKU", code, check:true} -> {codeOk}   (test the code before paying)
  // A waiting purchase of the same or a higher band is used, smallest first.
  if (url.pathname === "/pattern-unlock" || url.pathname.endsWith("/pattern-unlock")) {
    const json = (obj, code) => new Response(JSON.stringify(obj), {
      status: code || 200, headers: { "content-type": "application/json", "cache-control": "no-store" }
    });
    if (!auth.loggedIn || !auth.customerId) return json({ error: "signin" }, 401);
    if (!env.ENTITLEMENTS) return json({ error: "storage not configured" }, 500);
    const cid = auth.customerId;
    if (request.method === "GET") {
      const buys = await pppBuys(env, cid);
      return json({ keys: await pppKeys(env, cid), waiting: buys.filter(x => !x.used && !x.rf).map(x => x.b) });
    }
    if (request.method !== "POST") return json({ error: "method not allowed" }, 405);
    let body; try { body = JSON.parse((await request.text()).slice(0, 2000)); } catch (e) { return json({ error: "bad body" }, 400); }
    const key = String(body && body.key || "");
    const band = Math.max(1, Math.min(9, (body && body.band) | 0));
    if (!PPP_KEY_RE.test(key)) return json({ error: "bad key" }, 400);
    const keys = await pppKeys(env, cid);
    if (keys.indexOf(key) !== -1) return json({ ok: true, keys });
    // v141 (Cristian, 16 Dec 2026): a Luca-S kit pattern can only be bought by
    // someone who holds that kit's code (QR scan or typed code). Otherwise anyone
    // could buy any pattern from the catalogue. {check:true} only tests the code,
    // before the store payment starts; a claim with a wrong or missing code is
    // refused and the purchase stays waiting on the account for later use.
    if (key.startsWith("k:")) {
      const sku = key.slice(2);
      const want = await codeFor(sku + "/pattern", env);
      const gotU = String(body && body.code || "").trim().toUpperCase().slice(0, 60);
      const gotS = gotU.replace(/^[A-Z0-9]{1,8}-/, "");
      const wantU = String(want || "").toUpperCase();
      const codeOk = !!want && !!gotU && (timingSafeEqual(gotU, wantU) || (gotS !== gotU && timingSafeEqual(gotS, wantU)));
      if (body && body.check) return json({ codeOk });
      if (!codeOk) return json({ ok: false, error: "code" }, 403);
    } else if (body && body.check) return json({ codeOk: true });
    const buys = await pppBuys(env, cid);
    const free = buys.filter(x => !x.used && !x.rf && x.b >= band).sort((a, b) => a.b - b.b || a.ts - b.ts);
    if (!free.length) return json({ ok: false, pending: true });
    free[0].used = key; free[0].at = Date.now();
    keys.push(key);
    await env.ENTITLEMENTS.put("ppbuy:" + cid, JSON.stringify(buys));
    await env.ENTITLEMENTS.put("ppkeys:" + cid, JSON.stringify(keys.slice(-3000)));
    return json({ ok: true, keys });
  }

  if (url.pathname === "/stash" || url.pathname.endsWith("/stash")) {
    const json = (obj, code) => new Response(JSON.stringify(obj), {
      status: code || 200, headers: { "content-type": "application/json", "cache-control": "no-store" }
    });
    if (!auth.loggedIn || !auth.customerId) return json({ error: "signin" }, 401);
    if (!env.ENTITLEMENTS) return json({ error: "storage not configured" }, 500);
    const key = "stash:" + auth.customerId;
    if (request.method === "GET") {
      const raw = await env.ENTITLEMENTS.get(key);
      if (!raw) return json({ data: null, ts: 0 });
      try { const rec = JSON.parse(raw); return json({ data: rec.data || null, ts: rec.ts || 0 }); }
      catch (e) { return json({ data: null, ts: 0 }); }
    }
    if (request.method === "PUT" || request.method === "POST") {
      const text = await request.text();
      if (text.length > 300000) return json({ error: "too big" }, 413);
      let body;
      try { body = JSON.parse(text); } catch (e) { return json({ error: "bad body" }, 400); }
      const d = body && body.data;
      const isObj = (x) => x && typeof x === "object" && !Array.isArray(x);
      if (!isObj(d)) return json({ error: "bad data" }, 400);
      // Keep only the four known maps, with short keys and plain values.
      const clean = { h: {}, c: {}, m: {}, u: {} };
      let n = 0;
      const okKey = (k) => typeof k === "string" && k.length > 0 && k.length <= 60;
      for (const part of ["h", "c", "m", "u"]) {
        if (!isObj(d[part])) continue;
        for (const k of Object.keys(d[part])) {
          if (!okKey(k) || ++n > 20000) continue;
          const v = d[part][k];
          if (part === "m") {
            if (!isObj(v)) continue;
            clean.m[k] = { l: String(v.l == null ? "" : v.l).slice(0, 80), r: v.r | 0, g: v.g | 0, b: v.b | 0 };
            if (v.br) clean.m[k].br = String(v.br).slice(0, 40);
            if (v.o) clean.m[k].o = 1;
          } else if (part === "u") {
            clean.u[k] = Math.max(0, Math.min(Number(v) || 0, Date.now() + 86400000));
          } else {
            clean[part][k] = Math.max(0, Math.min(v | 0, 9999));
          }
        }
      }
      const ts = Date.now();
      await env.ENTITLEMENTS.put(key, JSON.stringify({ data: clean, ts }));
      return json({ ok: true, ts });
    }
    if (request.method === "DELETE") {
      await env.ENTITLEMENTS.delete(key);
      return json({ ok: true });
    }
    return json({ error: "method" }, 405);
  }

  // ── /progress: stitch progress that follows the account ──────────────────
  // Only for catalogue kits: the chart itself re-downloads from R2 by SKU, so
  // the sync carries progress alone — one bit per cell, a few KB even for a
  // 43,000-stitch kit. Uploaded patterns stay local; their chart is the user's
  // own file and there is nothing to re-fetch it from.
  //
  // GET  /progress?sku=B724   -> {data, done, ts}
  // PUT  /progress?sku=B724   <- {data, done}
  if (url.pathname === "/progress" || url.pathname.endsWith("/progress")) {
    const bad = (msg, code) => new Response(JSON.stringify({ error: msg }), {
      status: code, headers: { "content-type": "application/json", "cache-control": "no-store" }
    });
    if (!auth.loggedIn || !auth.customerId) return bad("signin", 401);
    if (!env.ENTITLEMENTS) return bad("storage not configured", 500);
    const sku = (url.searchParams.get("sku") || "").trim().toUpperCase();

    // No sku: list every kit this account has progress for, so the tracked
    // list can be rebuilt on a device that has never opened them. Returns
    // summaries only — the stitch data itself is fetched per kit.
    if (!sku && request.method === "GET") {
      const out = [];
      let cursor;
      for (let page = 0; page < 5; page++) {
        const listed = await env.ENTITLEMENTS.list({
          prefix: "prog:" + auth.customerId + ":", limit: 1000, cursor
        });
        for (const k of listed.keys) {
          const raw = await env.ENTITLEMENTS.get(k.name);
          if (!raw) continue;
          try {
            const rec = JSON.parse(raw);
            out.push({
              sku: k.name.split(":").pop(),
              done: rec.done | 0, cols: rec.cols | 0, rows: rec.rows | 0,
              total: rec.total | 0, threads: rec.threads | 0,
              timeMs: rec.timeMs | 0, sessions: rec.sessions | 0,
              ts: rec.ts || 0
            });
          } catch (e) {}
        }
        if (!listed.list_complete) cursor = listed.cursor; else break;
      }
      out.sort((a, b) => b.ts - a.ts);
      return new Response(JSON.stringify({ kits: out }), {
        headers: { "content-type": "application/json", "cache-control": "no-store" }
      });
    }
    if (!sku || !/^[A-Z0-9_-]{1,40}$/.test(sku)) return bad("bad sku", 400);

    // You can only sync progress for a kit you own — otherwise this is free
    // storage for anyone with an account.
    try {
      const owns = await customerOwns(auth, sku, env);
      if (owns === false) return bad("notpurchased", 403);
    } catch (e) {
      console.warn("progress entitlement check failed:", e.message);
    }

    const key = "prog:" + auth.customerId + ":" + sku;
    if (request.method === "GET") {
      const raw = await env.ENTITLEMENTS.get(key);
      return new Response(raw || JSON.stringify({ data: null }), {
        headers: { "content-type": "application/json", "cache-control": "no-store" }
      });
    }
    if (request.method === "PUT" || request.method === "POST") {
      let body;
      try { body = await request.json(); } catch (e) { return bad("bad body", 400); }
      if (typeof body.data !== "string" || body.data.length > 400000) return bad("bad data", 400);
      const rec = {
        data: body.data,
        cols: body.cols | 0,
        rows: body.rows | 0,
        done: body.done | 0,
        // Carried so a device that has never opened the kit can still draw a
        // full project card rather than a stub.
        total: body.total | 0,
        threads: body.threads | 0,
        timeMs: body.timeMs | 0,
        sessions: body.sessions | 0,
        ts: Date.now()
      };
      // v125: keep the erased-cell list. An older app sends none: the stored
      // list stays as it is. A failure here must never stop the progress save.
      try {
        let prevOv = "";
        const prevRaw = await env.ENTITLEMENTS.get(key);
        if (prevRaw) { try { prevOv = JSON.parse(prevRaw).ov || ""; } catch (e) {} }
        const ov = ovMerge(prevOv, typeof body.ov === "string" ? body.ov : "");
        if (ov) rec.ov = ov;
      } catch (e) { console.warn("progress ov merge failed:", e.message); }
      await env.ENTITLEMENTS.put(key, JSON.stringify(rec));
      // v97: automatic notifications run after the save, off the response path.
      try { const job = pushAutoOnProgress(env, auth.customerId, sku, rec, ""); if (context.waitUntil) context.waitUntil(job); } catch (e) {}
      return new Response(JSON.stringify({ ok: true, ts: rec.ts }), {
        headers: { "content-type": "application/json", "cache-control": "no-store" }
      });
    }
    if (request.method === "DELETE") {
      // Clears the account copy of a kit's progress. Entitlement is untouched —
      // the kit is still owned, it just has no stitching recorded any more.
      await env.ENTITLEMENTS.delete(key);
      return new Response(JSON.stringify({ ok: true }), {
        headers: { "content-type": "application/json", "cache-control": "no-store" }
      });
    }
    return bad("method", 405);
  }

  // ── /user-patterns: sync a user's OWN uploaded patterns to their account ──
  // Unlike /progress (kits, where the chart re-downloads from R2 by SKU), an
  // uploaded pattern has no SKU and the server has never seen it — so to make it
  // appear on another device we must store the pattern itself, not just progress.
  // The chart blob goes in a dedicated R2 bucket (USER_PATTERNS); the metadata +
  // progress live in KV alongside kit progress. Capped per account so this can't
  // become unbounded free storage.
  //
  //   GET    /user-patterns            -> {items:[{id,name,done,total,...,ts}], cap, used}
  //   GET    /user-patterns/:id        -> the stored pattern blob (JSON) for one
  //   PUT    /user-patterns/:id        <- {name, blob, done, total, cols, rows, threads, timeMs, sessions}
  //   DELETE /user-patterns/:id        -> removes it, freeing a slot
  {
    const MARKUP = "/user-patterns";
    const upAt = url.pathname.indexOf(MARKUP);
    if (upAt !== -1) {
      const bad = (msg, code) => new Response(JSON.stringify({ error: msg }), {
        status: code, headers: { "content-type": "application/json", "cache-control": "no-store" }
      });
      try {
      if (!auth.loggedIn || !auth.customerId) return bad("signin", 401);
      if (!env.ENTITLEMENTS) return bad("storage not configured", 500);
      if (!env.USER_PATTERNS) return bad("pattern storage not configured", 500);

      // How many uploaded patterns an account may sync. Kept as a named value so
      // it can later vary by plan without a code change.
      const USER_PATTERN_CAP = (env.USER_PATTERN_CAP | 0) || 5;

      // The bit after /user-patterns/ is the pattern id (if any).
      const tail = url.pathname.slice(upAt + MARKUP.length).replace(/^\/+/, "");
      const id = decodeURIComponent(tail).trim();
      const metaPrefix = "upat:" + auth.customerId + ":";

      // ── list every synced pattern for this account ──
      if (!id && request.method === "GET") {
        const items = [];
        let cursor;
        for (let page = 0; page < 5; page++) {
          const listed = await env.ENTITLEMENTS.list({ prefix: metaPrefix, limit: 1000, cursor });
          for (const k of listed.keys) {
            const raw = await env.ENTITLEMENTS.get(k.name);
            if (!raw) continue;
            try {
              const rec = JSON.parse(raw);
              items.push({
                id: k.name.slice(metaPrefix.length),
                name: rec.name || "Untitled pattern",
                done: rec.done | 0, total: rec.total | 0,
                cols: rec.cols | 0, rows: rec.rows | 0, threads: rec.threads | 0,
                timeMs: rec.timeMs | 0, sessions: rec.sessions | 0, ts: rec.ts || 0,
                thumb: (typeof rec.thumb === "string" ? rec.thumb : null)
              });
            } catch (e) {}
          }
          if (!listed.list_complete) cursor = listed.cursor; else break;
        }
        items.sort((a, b) => b.ts - a.ts);
        // Account-side tombstones: ids deleted on any device, so other devices can
        // remove their local copies (a delete is a delete). Kept for a while via TTL.
        const deleted = [];
        {
          const delPrefix = "updel:" + auth.customerId + ":";
          let dcur;
          for (let dp = 0; dp < 5; dp++) {
            const dl = await env.ENTITLEMENTS.list({ prefix: delPrefix, limit: 1000, cursor: dcur });
            for (const k of dl.keys) deleted.push({ id: k.name.slice(delPrefix.length), ts: (k.metadata && k.metadata.ts) || 0 });
            if (!dl.list_complete) dcur = dl.cursor; else break;
          }
        }
        return new Response(JSON.stringify({ items, cap: USER_PATTERN_CAP, used: items.length, deleted }), {
          headers: { "content-type": "application/json", "cache-control": "no-store" }
        });
      }

      if (!id || !/^[A-Za-z0-9_-]{1,64}$/.test(id)) return bad("bad id", 400);
      const metaKey = metaPrefix + id;
      const blobKey = auth.customerId + "/" + id + ".json";

      // ── fetch one pattern's blob back (for a new device) ──
      if (request.method === "GET") {
        // ?part=progress returns the packed per-cell stitched state (stored as a
        // separate R2 object) so a new device restores EXACT marks, not just the
        // done/total counts held in KV.
        if (new URL(request.url).searchParams.get("part") === "ov") {            // v125
          const oobj = await env.USER_PATTERNS.get(blobKey + ".ov");
          return new Response(oobj ? await oobj.text() : "", {
            headers: { "content-type": "text/plain", "cache-control": "no-store" }
          });
        }
        if (new URL(request.url).searchParams.get("part") === "progress") {
          const pobj = await env.USER_PATTERNS.get(blobKey + ".progress");
          if (!pobj) return bad("notfound", 404);
          return new Response(await pobj.text(), {
            headers: { "content-type": "text/plain", "cache-control": "no-store" }
          });
        }
        const obj = await env.USER_PATTERNS.get(blobKey);
        if (!obj) return bad("notfound", 404);
        const text = await obj.text();
        return new Response(text, {
          headers: { "content-type": "application/json", "cache-control": "no-store" }
        });
      }

      // ── create or update a synced pattern ──
      if (request.method === "PUT" || request.method === "POST") {
        let body;
        try { body = await request.json(); } catch (e) { return bad("bad body", 400); }
        if (typeof body.blob !== "string" || !body.blob) return bad("bad blob", 400);
        // Guard the blob size — an uploaded chart is a few hundred KB at most.
        if (body.blob.length > 12_000_000) return bad("too large", 413);   // was 3MB — too low for a 200x200 chart with an embedded font

        // Cap check: only when this id is NEW. Updating an existing synced
        // pattern is always allowed (it doesn't consume a new slot).
        const existing = await env.ENTITLEMENTS.get(metaKey);
        if (!existing) {
          let count = 0; let cursor;
          for (let page = 0; page < 5; page++) {
            const listed = await env.ENTITLEMENTS.list({ prefix: metaPrefix, limit: 1000, cursor });
            count += listed.keys.length;
            if (!listed.list_complete) cursor = listed.cursor; else break;
          }
          if (count >= USER_PATTERN_CAP) {
            return new Response(JSON.stringify({
              error: "cap", cap: USER_PATTERN_CAP, used: count,
              message: "You can sync up to " + USER_PATTERN_CAP +
                " of your own patterns. Remove one to add another."
            }), { status: 409, headers: { "content-type": "application/json", "cache-control": "no-store" } });
          }
        }

        // Store the chart blob in R2, then the summary in KV, then best-effort
        // progress. Wrapped so any storage error returns its REASON instead of a
        // blank 500 we can't diagnose.
        try {
          await env.USER_PATTERNS.put(blobKey, body.blob, {
            httpMetadata: { contentType: "application/json" }
          });
          const rec = {
            name: (typeof body.name === "string" ? body.name : "Untitled pattern").slice(0, 120),
            done: body.done | 0, total: body.total | 0,
            cols: body.cols | 0, rows: body.rows | 0, threads: body.threads | 0,
            timeMs: body.timeMs | 0, sessions: body.sessions | 0, ts: Date.now(),
            // A small preview thumbnail (data URL) so another device can show the
            // pattern's photo on its "on your account" card before the blob is
            // pulled. Additive only — never read by the sync/merge path. Size-
            // capped so a large thumb can't bloat the record or list reads.
            thumb: (typeof body.thumb === "string" && body.thumb.length <= 200000) ? body.thumb : null
          };
          await env.ENTITLEMENTS.put(metaKey, JSON.stringify(rec));
          // v97: automatic notifications, after the save, off the response path.
          try { const job = pushAutoOnProgress(env, auth.customerId, "up:" + id, rec, rec.name); if (context.waitUntil) context.waitUntil(job); } catch (e) {}
          // Re-creating an id clears its tombstone so other devices don't prune it.
          try { await env.ENTITLEMENTS.delete("updel:" + auth.customerId + ":" + id); } catch (e) {}
          try {
            if (typeof body.progress === "string" && body.progress) {
              await env.USER_PATTERNS.put(blobKey + ".progress", body.progress, {
                httpMetadata: { contentType: "text/plain" }
              });
            } else {
              await env.USER_PATTERNS.delete(blobKey + ".progress");
            }
          } catch (e) {}
          // v125: erased-cell list, merged with the stored one. Untouched when
          // an older app sends none.
          try {
            if (typeof body.ov === "string" && body.ov) {
              const prevObj = await env.USER_PATTERNS.get(blobKey + ".ov");
              const ov = ovMerge(prevObj ? await prevObj.text() : "", body.ov);
              if (ov) await env.USER_PATTERNS.put(blobKey + ".ov", ov, { httpMetadata: { contentType: "text/plain" } });
            }
          } catch (e) {}
          return new Response(JSON.stringify({ ok: true, id, ts: rec.ts }), {
            headers: { "content-type": "application/json", "cache-control": "no-store" }
          });
        } catch (e) {
          return new Response(JSON.stringify({
            error: "store_failed",
            detail: String((e && (e.message || e.name)) || e).slice(0, 300),
            blobLen: (body.blob ? body.blob.length : 0)
          }), { status: 500, headers: { "content-type": "application/json", "cache-control": "no-store" } });
        }
      }

      // ── delete a synced pattern, freeing a slot ──
      if (request.method === "DELETE") {
        await env.USER_PATTERNS.delete(blobKey);
        try { await env.USER_PATTERNS.delete(blobKey + ".progress"); } catch (e) {}
        try { await env.USER_PATTERNS.delete(blobKey + ".ov"); } catch (e) {}
        await env.ENTITLEMENTS.delete(metaKey);
        // Tombstone the deletion so other devices prune their local copy. TTL ~90d.
        try { const _t = Date.now(); await env.ENTITLEMENTS.put("updel:" + auth.customerId + ":" + id, JSON.stringify({ ts: _t }), { expirationTtl: 7776000, metadata: { ts: _t } }); } catch (e) {}
        return new Response(JSON.stringify({ ok: true }), {
          headers: { "content-type": "application/json", "cache-control": "no-store" }
        });
      }
      return bad("method", 405);
      } catch (e) {
        // Surface the REAL reason (uncaught throw anywhere in the handler:
        // KV/R2 op, quota rejection, etc.) instead of a blank platform 500.
        return new Response(JSON.stringify({
          error: "handler_threw",
          detail: String((e && (e.message || e.name || e.toString())) || e).slice(0, 400)
        }), { status: 500, headers: { "content-type": "application/json", "cache-control": "no-store" } });
      }
    }
  }
  // ── /editor-patterns: sync a Plus member's OWN Editor-created designs ──────
  // DELIBERATELY SEPARATE from /user-patterns (the Tracker's uploaded charts):
  // different route, a different KV prefix ("edpat:" vs the tracker's "upat:"),
  // and its own R2 bucket binding (EDITOR_PATTERNS). The two systems share NO
  // storage keys, so Editor sync can never disturb Stitch Tracker sync (Rule #1).
  // Plus-only, and gated on the server as well as the client.
  //   GET    /editor-patterns          -> {items:[{id,name,cols,rows,threads,savedAt,ts}], cap, used}
  //   GET    /editor-patterns/:id      -> the stored design blob (JSON) for one
  //   PUT    /editor-patterns/:id      <- {name, blob, cols, rows, threads, savedAt}
  //   DELETE /editor-patterns/:id      -> removes it, freeing a slot
  {
    const MARKEP = "/editor-patterns";
    const epAt = url.pathname.indexOf(MARKEP);
    if (epAt !== -1) {
      const bad = (msg, code) => new Response(JSON.stringify({ error: msg }), {
        status: code, headers: { "content-type": "application/json", "cache-control": "no-store" }
      });
      if (!auth.loggedIn || !auth.customerId) return bad("signin", 401);
      // Editor-pattern sync is a Plus feature — enforce it here too so the store
      // stays Plus-only even if a client is modified.
      const ent = await plusState(auth, env);
      if (!ent || !(ent.plus || freePlanOn(env))) return bad("plus", 402);   // v151: free plan syncs designs too
      if (!env.ENTITLEMENTS) return bad("storage not configured", 500);
      if (!env.EDITOR_PATTERNS) return bad("editor pattern storage not configured", 500);

      // How many Editor designs a Plus account may sync. Named so it can vary by
      // env without a code change.
      const EDITOR_PATTERN_CAP = (env.EDITOR_PATTERN_CAP | 0) || 50;
      // Rolling expiry: every save refreshes it, so an active member's designs
      // never expire, while a lapsed member's cloud copies age out and delete
      // themselves after this window (their browser copies are never touched).
      const EDITOR_PATTERN_TTL_DAYS = (env.EDITOR_PATTERN_TTL_DAYS | 0) || 90;
      const EDITOR_PATTERN_TTL_SEC = Math.max(86400, EDITOR_PATTERN_TTL_DAYS * 86400);

      const tail = url.pathname.slice(epAt + MARKEP.length).replace(/^\/+/, "");
      const id = decodeURIComponent(tail).trim();
      const metaPrefix = "edpat:" + auth.customerId + ":";

      // ── list every synced Editor design for this account ──
      if (!id && request.method === "GET") {
        const items = [];
        let cursor;
        for (let page = 0; page < 5; page++) {
          const listed = await env.ENTITLEMENTS.list({ prefix: metaPrefix, limit: 1000, cursor });
          for (const k of listed.keys) {
            const raw = await env.ENTITLEMENTS.get(k.name);
            if (!raw) continue;
            try {
              const rec = JSON.parse(raw);
              items.push({
                id: k.name.slice(metaPrefix.length),
                name: rec.name || "Untitled pattern",
                cols: rec.cols | 0, rows: rec.rows | 0, threads: rec.threads | 0,
                savedAt: rec.savedAt || 0, ts: rec.ts || 0,
                thumb: (typeof rec.thumb === "string" ? rec.thumb : null)
              });
            } catch (e) {}
          }
          if (!listed.list_complete) cursor = listed.cursor; else break;
        }
        items.sort((a, b) => b.ts - a.ts);
        // Account-side tombstones for Editor designs deleted on any device.
        const deleted = [];
        {
          const delPrefix = "edpdel:" + auth.customerId + ":";
          let dcur;
          for (let dp = 0; dp < 5; dp++) {
            const dl = await env.ENTITLEMENTS.list({ prefix: delPrefix, limit: 1000, cursor: dcur });
            for (const k of dl.keys) deleted.push({ id: k.name.slice(delPrefix.length), ts: (k.metadata && k.metadata.ts) || 0 });
            if (!dl.list_complete) dcur = dl.cursor; else break;
          }
        }
        return new Response(JSON.stringify({ items, cap: EDITOR_PATTERN_CAP, used: items.length, deleted }), {
          headers: { "content-type": "application/json", "cache-control": "no-store" }
        });
      }

      if (!id || !/^[A-Za-z0-9_-]{1,64}$/.test(id)) return bad("bad id", 400);
      const metaKey = metaPrefix + id;
      const blobKey = auth.customerId + "/" + id + ".json";

      // ── fetch one design's blob back (for a new device) ──
      if (request.method === "GET") {
        const obj = await env.EDITOR_PATTERNS.get(blobKey);
        if (!obj) return bad("notfound", 404);
        const text = await obj.text();
        return new Response(text, {
          headers: { "content-type": "application/json", "cache-control": "no-store" }
        });
      }

      // ── create or update a synced design ──
      if (request.method === "PUT" || request.method === "POST") {
        let body;
        try { body = await request.json(); } catch (e) { return bad("bad body", 400); }
        if (typeof body.blob !== "string" || !body.blob) return bad("bad blob", 400);
        // Editor designs can carry layers + a thumbnail, so allow a little more
        // than an uploaded chart, but still bounded.
        if (body.blob.length > 5_000_000) return bad("too large", 413);

        // Cap check only when this id is NEW; updating an existing design is
        // always allowed (it doesn't consume a new slot).
        const existing = await env.ENTITLEMENTS.get(metaKey);
        if (!existing) {
          let count = 0; let cursor;
          for (let page = 0; page < 5; page++) {
            const listed = await env.ENTITLEMENTS.list({ prefix: metaPrefix, limit: 1000, cursor });
            count += listed.keys.length;
            if (!listed.list_complete) cursor = listed.cursor; else break;
          }
          if (count >= EDITOR_PATTERN_CAP) {
            return new Response(JSON.stringify({
              error: "cap", cap: EDITOR_PATTERN_CAP, used: count,
              message: "You can sync up to " + EDITOR_PATTERN_CAP +
                " Editor patterns. Remove one to add another."
            }), { status: 409, headers: { "content-type": "application/json", "cache-control": "no-store" } });
          }
        }

        await env.EDITOR_PATTERNS.put(blobKey, body.blob, {
          httpMetadata: { contentType: "application/json" }
        });
        const rec = {
          name: (typeof body.name === "string" ? body.name : "Untitled pattern").slice(0, 120),
          cols: body.cols | 0, rows: body.rows | 0, threads: body.threads | 0,
          savedAt: Number(body.savedAt) || 0, ts: Date.now(),
          // Small preview so another device can show the design's photo on its
          // "on your account" card before the blob is pulled. Size-capped.
          thumb: (typeof body.thumb === "string" && body.thumb.length <= 200000) ? body.thumb : null
        };
        await env.ENTITLEMENTS.put(metaKey, JSON.stringify(rec), { expirationTtl: EDITOR_PATTERN_TTL_SEC });
        // Re-creating an id clears its tombstone so other devices don't prune it.
        try { await env.ENTITLEMENTS.delete("edpdel:" + auth.customerId + ":" + id); } catch (e) {}
        return new Response(JSON.stringify({ ok: true, id, ts: rec.ts }), {
          headers: { "content-type": "application/json", "cache-control": "no-store" }
        });
      }

      // ── delete a synced design, freeing a slot ──
      if (request.method === "DELETE") {
        await env.EDITOR_PATTERNS.delete(blobKey);
        await env.ENTITLEMENTS.delete(metaKey);
        // Tombstone the deletion so other devices prune their local copy. TTL ~90d.
        try { const _t = Date.now(); await env.ENTITLEMENTS.put("edpdel:" + auth.customerId + ":" + id, JSON.stringify({ ts: _t }), { expirationTtl: 7776000, metadata: { ts: _t } }); } catch (e) {}
        return new Response(JSON.stringify({ ok: true }), {
          headers: { "content-type": "application/json", "cache-control": "no-store" }
        });
      }
      return bad("method", 405);
    }
  }

  // Matched by index rather than prefix so it works both on the bare Pages
  // domain and under the Shopify App Proxy path, same as /whoami above.
  const MARK = "/patterns/";
  const at = url.pathname.indexOf(MARK);
  if (at !== -1) {
    const key = decodeURIComponent(url.pathname.slice(at + MARK.length));
    if (key === "kits.json") return serveCatalogue(auth, request, url, env);
    return servePattern(key, auth, request, url, env);
  }

  // v155: the "photo to cross stitch" page moved into the shop (Shopify page, theme section ls-photo-stitch).
  if (/\/photo-to-cross-stitch(\.html)?\/?$/i.test(url.pathname)) return Response.redirect("https://luca-s.com/pages/photo-to-cross-stitch", 301);

  // v126: the Pattern Assistant page is for the Luca-S team only. Opening the file directly
  // answers 404 everywhere except on a branch preview (<branch>.patternly.pages.dev).
  if (assistantBlocked(url)) return new Response("Not found", { status: 404, headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "no-store" } });

  // ── everything else: serve the site, injecting auth into the HTML ──
  const page = request.method === "GET" ? sitePage(url) : null;
  const res = page ? await next(new Request(new URL("/", url), request)) : await next();
  const ct = res.headers.get("content-type") || "";
  if (!ct.includes("text/html")) return res;

  // NOTE: we deliberately do NOT inject PATTERNLY_KITS_BASE. Under the Shopify
  // App Proxy this function is handed "/" while the browser sits at
  // /apps/patternly, so any base computed here is wrong by the length of the
  // proxy prefix. The app works it out from its own location instead. Set the
  // variable here only to point at a different origin on purpose.
  const inject = `<script>window.__LUCAS_AUTH__=${JSON.stringify(auth).replace(/</g, "\\u003c")};window.__PL_TITLES=${PAGE_TITLES};` +   // v123: no value can close the script tag
    (page ? `(function(){var b=location.pathname.replace(/\\/${page.slug}\\/?$/,"")||"/";history.replaceState(null,"",b+location.search+(location.hash||"#${page.route}"));})();` : "") + `</script>`;

  const rw = new HTMLRewriter().on("head", { element(el) { el.prepend(inject, { html: true }); } });
  if (page) {
    const link = "https://luca-s.com/apps/patternly/" + page.slug;
    const set = (sel, attr, v) => rw.on(sel, { element(el) { el.setAttribute(attr, v); } });
    rw.on("head > title", { element(el) { el.setInnerContent(page.title); } });
    set('meta[name="description"]', "content", page.desc);
    set('link[rel="canonical"]', "href", link);
    set('meta[property="og:title"]', "content", page.title);
    set('meta[property="og:description"]', "content", page.desc);
    set('meta[property="og:url"]', "content", link);
    set("#landing-page", "data-nosnippet", "");   // Google's text snippet comes from this page, not from the home page
  }
  const out = rw.transform(res);
  return withPageSecurityHeaders(out, url);
}

// v104: basic security headers on every HTML page. nosniff + referrer policy for all
// pages; the Partner Studio additionally refuses to be shown inside another site's
// frame (clickjacking). The editor is left frameable as before.
function withPageSecurityHeaders(res, url) {
  const r = new Response(res.body, res);
  r.headers.set("X-Content-Type-Options", "nosniff");
  r.headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
  // v153: branch previews (<branch>.patternly.pages.dev) must never show up on Google next to the real site.
  if (/\.pages\.dev$/i.test(url.hostname)) r.headers.set("X-Robots-Tag", "noindex, nofollow");
  if (/\/brands(\.html)?\/?$/i.test(url.pathname)) {
    r.headers.set("X-Frame-Options", "SAMEORIGIN");
    r.headers.set("Content-Security-Policy", "frame-ancestors 'self'");
  }
  return r;
}
