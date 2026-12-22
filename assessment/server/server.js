/**
 * The assessment server: keeps answers, makes private links and sends the emails.
 * One process and one database file, so it runs on any small machine. Settings are in README.md.
 *
 * Privacy, by design: answers carry no name, time or address. They are erased the moment a round closes
 * and only the finished, already blurred diagnosis is kept.
 */
import http from 'node:http';
import {createHmac, randomBytes, timingSafeEqual} from 'node:crypto';
import {readFile, mkdir, writeFile} from 'node:fs/promises';
import {DatabaseSync} from 'node:sqlite';
import {fileURLToPath} from 'node:url';
import {tools, kinds, plugs, jobs, hows, answers as marks, cards, rules, roles, roleQuestions} from '../content.js';
import {diagnose, MIN_GROUP} from '../diagnose.js';
import {freshSheet} from '../sheet.js';
import * as mails from './mails.js';

const UI = fileURLToPath(new URL('../', import.meta.url));
const FILES = {
  'app.js': 'text/javascript', 'content.js': 'text/javascript', 'diagnose.js': 'text/javascript', 'report.js': 'text/javascript', 'sheet.js': 'text/javascript', 'agents.js': 'text/javascript',
  'kernel.js': 'text/javascript', 'tower.js': 'text/javascript', 'style.css': 'text/css', 'favicon.svg': 'image/svg+xml',
  'fonts/HostGrotesk-Variable.woff2': 'font/woff2', 'fonts/FragmentMono-Regular.woff2': 'font/woff2',
};
const HOUR = 3600e3, DAY = 24 * HOUR;
const KEEP_REPORT = 90 * DAY, KEEP_UNFINISHED = 60 * DAY, KEEP_SHEET = 365 * DAY, QUIET = 7 * DAY;

class Refuse extends Error { constructor(status, message) { super(message); this.status = status; } }

/** "https://www.acme.com/about" → "acme.com"; empty when it is not a website. */
export function domain(website) {
  const host = String(website ?? '').trim().toLowerCase().replace(/^https?:\/\//, '').replace(/^www\./, '').split(/[/?#]/)[0];
  return host.length <= 100 && /^[a-z0-9-]+(\.[a-z0-9-]+)+$/.test(host) ? host : '';
}

const line = (v, max) => (typeof v === 'string' ? v.replace(/[\u0000-\u001f\u007f]+/g, ' ').trim().slice(0, max) : '');
const must = (ok) => { if (!ok) throw new Refuse(400, 'Some answers didn’t come through. Please reload the page and try again.'); };
const whole = (v, min, max) => { must(Number.isInteger(v) && v >= min && v <= max); return v; };
const oneOf = (v, list) => { must(list.includes(v)); return v; };
const ids = (list) => list.map(([id]) => id);
const listOf = (v, max) => { must(Array.isArray(v) && v.length <= max); return v; };
const typed = (v) => { const t = line(v, 40); must(t); return t; };

export function cleanGuess(b) {
  const people = whole(b.people, MIN_GROUP, 200);
  return {
    people, tools: whole(b.tools, 0, 20), own: whole(b.own, 0, people), hours: whole(b.hours, 0, 200), worst: oneOf(b.worst, ids(kinds)),
    rules: cards.map((_, i) => oneOf(b.rules?.[i], ids(marks))),
  };
}
export const cleanSheet = (b) => ({
  company: line(b.company, 60), ask: line(b.ask, 60), tools: listOf(b.tools, 12).map(typed),
  rules: rules.map((_, i) => oneOf(b.rules?.[i], i < cards.length ? ids(marks) : [...ids(marks), ''])),
});
export function cleanAnswer(b) {
  const role = oneOf(b.role, ids(roles));
  const known = (list) => (v) => (typeof v === 'string' && v.startsWith('+') ? `+${typed(v.slice(1))}` : oneOf(v, list));
  const used = listOf(b.tools, 40).map((t) => ({name: tools.includes(t?.name) ? t.name : typed(t?.name), own: oneOf(t?.own, ['company', 'own', 'unsure'])}));
  const picks = listOf(b.jobs, 3).map((j) => ({id: known(Object.keys(jobs))(j?.id), hours: whole(j?.hours, 1, 15), how: oneOf(j?.how, ids(hows))}));
  must(picks.length === 3 && new Set(picks.map((j) => j.id)).size === 3);
  return {
    role, tools: used, data: [...new Set(listOf(b.data, 30).map(known(ids(kinds))))], plugs: [...new Set(listOf(b.plugs, 30).map(known(ids(plugs))))],
    jobs: picks, role3: roleQuestions[role].map((q, i) => whole(b.role3?.[i], 0, q[2].length - 1)),
    cards: cards.map((_, i) => oneOf(b.cards?.[i], ids(marks))), typed: listOf(b.typed ?? [], 60).map(typed),
  };
}

export function createApp({db: file = ':memory:', secret, base, origins = [], reviewer, booking = '', autoHours = 22, trustProxy = false, send, now = Date.now, log = console.error}) {
  if (!secret || secret.length < 32) throw new Error('SECRET must be at least 32 characters.');
  const db = new DatabaseSync(file);
  db.exec(`
    PRAGMA journal_mode = DELETE; PRAGMA secure_delete = ON; PRAGMA foreign_keys = ON;
    CREATE TABLE IF NOT EXISTS checks (
      id TEXT PRIMARY KEY, name TEXT NOT NULL, email TEXT NOT NULL, website TEXT NOT NULL, title TEXT NOT NULL, created INTEGER NOT NULL,
      guess TEXT, guessed INTEGER, closed INTEGER, done INTEGER NOT NULL DEFAULT 0, latest INTEGER, welcomed INTEGER, report TEXT, state TEXT NOT NULL DEFAULT 'waiting', told INTEGER, sent INTEGER
    );
    CREATE TABLE IF NOT EXISTS sheets (id TEXT PRIMARY KEY, body TEXT NOT NULL, updated INTEGER NOT NULL);
    CREATE TABLE IF NOT EXISTS answers (id TEXT PRIMARY KEY, check_id TEXT NOT NULL REFERENCES checks(id) ON DELETE CASCADE, body TEXT NOT NULL) WITHOUT ROWID;
    CREATE INDEX IF NOT EXISTS answers_check ON answers(check_id);`);
  const q = (sql) => db.prepare(sql);

  /* Links: the id plus a signature for one kind of page, so a team link can never open the founder's page. */
  const sign = (kind, id) => createHmac('sha256', secret).update(`${kind}:${id}`).digest('base64url').slice(0, 24);
  const token = (kind, id) => `${id}.${sign(kind, id)}`;
  const url = (kind, id) => `${base}/${kind}/${token(kind, id)}`;
  function find(kind, t) {
    const [id, sig = ''] = String(t).split('.'), good = Buffer.from(sign(kind, id)), got = Buffer.from(sig);
    const row = good.length === got.length && timingSafeEqual(good, got) && q(`SELECT * FROM ${kind === 's' ? 'sheets' : 'checks'} WHERE id = ?`).get(id);
    if (!row) throw new Refuse(404, 'gone');
    return row;
  }

  const hits = new Map();
  function slow(key, max, span) {
    const t = now(), recent = (hits.get(key) || []).filter((x) => x > t - span);
    if (recent.length >= max) throw new Refuse(429, 'That’s a lot of tries. Please wait an hour and try again.');
    hits.set(key, [...recent, t]);
  }

  /** Makes the diagnosis and erases every separate answer, in one step. */
  function close(c) {
    if (c.closed) return;
    const people = q('SELECT body FROM answers WHERE check_id = ? ORDER BY id').all(c.id).map((r) => JSON.parse(r.body));
    if (people.length < MIN_GROUP) throw new Refuse(409, 'At least five people need to answer first.');
    const report = JSON.stringify(diagnose(people, guessOf(c)));
    db.exec('BEGIN IMMEDIATE');
    try {
      q('UPDATE checks SET closed = ?, report = ?, done = ? WHERE id = ?').run(now(), report, people.length, c.id);
      q('DELETE FROM answers WHERE check_id = ?').run(c.id);
      db.exec('COMMIT');
    } catch (e) { db.exec('ROLLBACK'); throw e; }
  }

  const guessOf = (c) => (c.guess ? JSON.parse(c.guess) : null);
  const page = (c) => ({founder: guessOf(c), d: JSON.parse(c.report), company: c.website, booking, print: true,
    note: `${c.done}${c.guess ? ` of ${guessOf(c).people}` : ''} people at ${c.website} answered. This page stays online for 90 days, so save a copy if you want to keep it.`});

  const busy = new Set();
  async function deliver(id) {
    const c = q('SELECT * FROM checks WHERE id = ?').get(id);
    if (!c?.closed || c.sent || busy.has(id)) return;
    busy.add(id);
    try {
      await send({to: c.email, replyTo: reviewer, ...mails.diagnosis({c, d: JSON.parse(c.report), link: url('f', id)})});
      q("UPDATE checks SET sent = ?, state = 'sent' WHERE id = ?").run(now(), id);
    } finally { busy.delete(id); }
  }
  /** The way back to the founder's page. If it fails, the next sweep tries again. */
  async function welcome(id) {
    const c = q('SELECT * FROM checks WHERE id = ?').get(id);
    if (!c || c.welcomed || busy.has(id)) return;
    busy.add(id);
    try {
      await send({to: c.email, replyTo: reviewer, ...mails.welcome({company: c.website, link: url('f', id)})});
      q('UPDATE checks SET welcomed = ? WHERE id = ?').run(now(), id);
    } finally { busy.delete(id); }
  }
  async function tell(id) {
    const c = q('SELECT * FROM checks WHERE id = ?').get(id);
    if (!c?.closed || c.told || busy.has(id)) return;
    busy.add(id);
    try {
      await send({to: reviewer, ...mails.review({c, link: url('r', id), auto: autoHours})});
      q('UPDATE checks SET told = ? WHERE id = ?').run(now(), id);
    } finally { busy.delete(id); }
  }

  /** Runs every few minutes: retries emails that failed, sends what is due and erases what is old. */
  async function sweep() {
    const t = now();
    for (const {id} of q('SELECT id FROM checks WHERE welcomed IS NULL AND closed IS NULL AND created > ?').all(t - DAY)) await welcome(id).catch((e) => log('welcome email:', e.message));
    // A round nobody closed: a week after the last answer we close it, if enough people answered.
    for (const c of q('SELECT * FROM checks WHERE closed IS NULL AND latest <= ?').all(t - QUIET)) if (count(c) >= MIN_GROUP) close(c);
    q('DELETE FROM sheets WHERE updated <= ?').run(t - KEEP_SHEET);
    for (const {id} of q('SELECT id FROM checks WHERE closed IS NOT NULL AND told IS NULL').all()) await tell(id).catch((e) => log('review email:', e.message));
    for (const {id} of q("SELECT id FROM checks WHERE closed <= ? AND sent IS NULL AND state = 'waiting'").all(t - autoHours * HOUR)) await deliver(id).catch((e) => log('diagnosis email:', e.message));
    q('DELETE FROM checks WHERE closed <= ? OR (closed IS NULL AND created <= ?)').run(t - KEEP_REPORT, t - KEEP_UNFINISHED);
    for (const [k, v] of hits) if (v.at(-1) < t - DAY) hits.delete(k);
  }

  const teamView = (c) => { const g = guessOf(c); return {people: g?.people || 0, rules: g?.rules || null, done: count(c), closed: !!c.closed}; };
  const count = (c) => (c.closed ? c.done : q('SELECT count(*) AS n FROM answers WHERE check_id = ?').get(c.id).n);
  const founderView = (c) => ({booking, people: guessOf(c)?.people || 0, guessed: !!c.guess, sheet: JSON.parse(q('SELECT body FROM sheets WHERE id = ?').get(c.id)?.body || 'null') || freshSheet(c.website, guessOf(c)?.rules), sheetLink: url('s', c.id), done: count(c), closed: !!c.closed, link: url('a', c.id), report: c.sent ? page(c) : null});
  const reviewView = (c) => ({state: c.state, who: `${c.name}, ${c.title}`, auto: c.state === 'waiting' ? c.closed + autoHours * HOUR : 0, people: c.done, done: c.done, report: page(c)});

  const saveSheet = (id, sheet) => q('INSERT INTO sheets (id, body, updated) VALUES (?, ?, ?) ON CONFLICT (id) DO UPDATE SET body = excluded.body, updated = excluded.updated').run(id, JSON.stringify(sheet), now());

  const api = {
    /** The website's pop-up form. Answers with the page to open next: the founder's own, with the team link on it. */
    async 'POST start'(_, b, ip) {
      const name = line(b.name, 80), title = line(b.title, 80), email = line(b.email, 200).toLowerCase(), website = domain(b.website);
      if (!name || !title || !website || !/^[^\s@,;<>"]+@[^\s@,;<>"]+\.[^\s@,;<>"]+$/.test(email)) throw new Refuse(400, 'Please check your details and try again.');
      slow(`ip ${ip}`, 10, HOUR); slow(`mail ${email}`, 5, DAY);
      const id = randomBytes(9).toString('base64url');
      q('INSERT INTO checks (id, name, email, website, title, created) VALUES (?, ?, ?, ?, ?, ?)').run(id, name, email, website, title, now());
      const sheet = freshSheet(website);
      q('INSERT INTO sheets (id, body, updated) VALUES (?, ?, ?)').run(id, JSON.stringify(sheet), now());
      welcome(id).catch((e) => log('welcome email:', e.message));
      return {next: url('f', id)};
    },
    async 'POST founder/guess'(t, b) {
      const c = find('f', t);
      if (c.guess) throw new Refuse(409, 'You’ve already made your guesses.');
      if (c.closed) throw new Refuse(409, 'The round has closed, so it’s too late to guess.');
      const guess = cleanGuess(b), row = q('SELECT body FROM sheets WHERE id = ?').get(c.id), sheet = row ? JSON.parse(row.body) : freshSheet(c.website);
      q('UPDATE checks SET guess = ?, guessed = ? WHERE id = ?').run(JSON.stringify(guess), now(), c.id);
      saveSheet(c.id, {...sheet, rules: [...guess.rules, ...sheet.rules.slice(cards.length)]});
      const after = find('f', t);
      if (count(after) >= guess.people) { close(after); tell(c.id).catch((e) => log('review email:', e.message)); }
      return founderView(find('f', t));
    },
    async 'POST founder/sheet'(t, b) { const c = find('f', t); saveSheet(c.id, cleanSheet(b)); return {ok: true}; },
    async 'GET sheet'(t) { const r = find('s', t); return {sheet: JSON.parse(r.body), updated: new Date(r.updated).toLocaleDateString('en-GB', {day: 'numeric', month: 'long', year: 'numeric'})}; },
    async 'GET founder'(t) { return founderView(find('f', t)); },
    async 'POST founder/close'(t) {
      const c = find('f', t);
      close(c); tell(c.id).catch((e) => log('review email:', e.message));
      return founderView(find('f', t));
    },
    async 'GET team'(t) { return teamView(find('a', t)); },
    async 'POST team'(t, b) {
      const c = find('a', t);
      if (c.closed) throw new Refuse(409, 'This round has just closed, so your answers weren’t sent.');
      const answer = cleanAnswer(b);
      q('INSERT INTO answers (id, check_id, body) VALUES (?, ?, ?)').run(randomBytes(12).toString('base64url'), c.id, JSON.stringify(answer));
      // Only the day, so it can't be matched to a person.
      q('UPDATE checks SET latest = ? WHERE id = ?').run(Math.floor(now() / DAY) * DAY, c.id);
      const seen = teamView(c);
      if (seen.people && seen.done >= seen.people) { close(c); tell(c.id).catch((e) => log('review email:', e.message)); }
      return seen;
    },
    async 'GET review'(t) { const c = find('r', t); if (!c.closed) throw new Refuse(404, 'gone'); return reviewView(c); },
    async 'POST review'(t, b) {
      const c = find('r', t); if (!c.closed) throw new Refuse(404, 'gone');
      if (b.action === 'hold' && !c.sent) q("UPDATE checks SET state = 'held' WHERE id = ?").run(c.id);
      else if (b.action === 'send') await deliver(c.id).catch((e) => { log('diagnosis email:', e.message); throw new Refuse(502, 'The email didn’t go out. Please try again.'); });
      return {state: find('r', t).state};
    },
  };

  const SAFE = {
    'Content-Security-Policy': "default-src 'none'; script-src 'self'; style-src 'self' 'unsafe-inline'; font-src 'self'; img-src 'self' data:; connect-src 'self'; base-uri 'self'; form-action 'none'; frame-ancestors 'none'",
    'Referrer-Policy': 'no-referrer', 'X-Content-Type-Options': 'nosniff', 'X-Robots-Tag': 'noindex, nofollow', 'Cache-Control': 'no-store',
    ...(base.startsWith('https:') ? {'Strict-Transport-Security': 'max-age=31536000'} : {}),
  };
  async function read(req) {
    if (!/^application\/json\b/.test(req.headers['content-type'] || '')) throw new Refuse(415, 'Please send JSON.');
    let size = 0; const parts = [];
    for await (const p of req) { size += p.length; if (size > 32768) throw new Refuse(413, 'That’s too much to send at once.'); parts.push(p); }
    let b; try { b = JSON.parse(Buffer.concat(parts).toString()); } catch { b = null; }
    must(b && typeof b === 'object' && !Array.isArray(b));
    return b;
  }
  const server = http.createServer(async (req, res) => {
    const reply = (status, type, body, extra = {}) => { res.writeHead(status, {...SAFE, 'Content-Type': type.startsWith('font') ? type : `${type}; charset=utf-8`, ...extra}); res.end(req.method === 'HEAD' ? undefined : body); };
    const path = req.url.split('?')[0].slice(1), origin = req.headers.origin;
    const cors = path === 'api/start' && origins.includes(origin) ? {'Access-Control-Allow-Origin': origin, Vary: 'Origin'} : {};
    try {
      if (path.startsWith('api/')) {
        if (req.method === 'OPTIONS') { reply(204, 'text/plain', '', {...cors, 'Access-Control-Allow-Methods': 'POST', 'Access-Control-Allow-Headers': 'Content-Type, Accept'}); return; }
        const [, what, t = '', more] = path.split('/'), run = api[`${req.method} ${what}${more ? `/${more}` : ''}`];
        if (!run) throw new Refuse(404, 'gone');
        const ip = (trustProxy && req.headers['x-forwarded-for']?.split(',').at(-1).trim()) || req.socket.remoteAddress;
        reply(200, 'application/json', JSON.stringify(await run(t, req.method === 'POST' ? await read(req) : null, ip)), cors);
      } else if (req.method !== 'GET' && req.method !== 'HEAD') reply(405, 'text/plain', 'Not allowed');
      else if (path === 'health') reply(200, 'text/plain', 'ok');
      else if (Object.hasOwn(FILES, path)) reply(200, FILES[path], await readFile(UI + path), {'Cache-Control': 'public, max-age=300'});
      else if (/^[fars]\/[\w.-]+$/.test(path)) reply(200, 'text/html', (await readFile(`${UI}index.html`, 'utf8')).replace('<head>', '<head>\n<base href="/">').replace(/<meta name="claude:search"[^>]*>\n/, ''));
      else reply(404, 'text/plain', 'There is nothing at this address.');
    } catch (e) {
      if (!e.status) log('error:', e.message);
      if (!res.headersSent) reply(e.status || 500, 'application/json', JSON.stringify({error: e.status ? e.message : 'Something went wrong on our side. Please try again.'}), cors);
    }
  });
  return {server, sweep, db, url};
}

/* Started directly: read the settings and go. */
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const e = process.env, dev = e.DEV === '1', port = +(e.PORT || 8080);
  const need = (k, fallback) => e[k] || (dev && fallback) || (console.error(`Missing setting: ${k}. See README.md.`), process.exit(1));
  const from = need('MAIL_FROM', 'Nukaly <hello@localhost>');
  let send;
  if (e.SMTP_URL) {
    const {default: mailer} = await import('nodemailer');
    const out = mailer.createTransport(e.SMTP_URL);
    send = (m) => out.sendMail({from, ...m});
  } else {
    need('SMTP_URL', 'outbox');
    await mkdir('outbox', {recursive: true});
    send = async (m) => { const f = `outbox/${Date.now()}-${m.to}.html`; await writeFile(f, m.html); console.log(`Email to ${m.to}: ${m.subject}\n  ${f}\n${m.text}\n`); };
  }
  const app = createApp({
    db: e.DATABASE || 'nukaly.db', secret: need('SECRET', 'only-for-trying-it-out-on-your-own-laptop'), base: need('BASE_URL', `http://localhost:${port}`).replace(/\/$/, ''),
    origins: (e.WEBSITE || '').split(',').map((x) => x.trim()).filter(Boolean), reviewer: need('REVIEW_EMAIL', 'you@localhost'),
    booking: e.BOOKING_URL || '', trustProxy: e.TRUST_PROXY === '1', send,
  });
  app.server.listen(port, () => console.log(`Running on port ${port}`));
  const run = () => app.sweep().catch((x) => console.error('sweep:', x.message));
  run(); setInterval(run, 5 * 60e3);
}
