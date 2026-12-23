import test from 'node:test';
import assert from 'node:assert/strict';
import {createApp, domain} from './server.js';
import {sample} from '../diagnose.js';
import {reportHTML, reviewBar} from '../report.js';
import {sheetHTML} from '../sheet.js';

const HOUR = 3600e3;
async function setup(t, opts = {}) {
  const box = [], clock = {t: Date.parse('2026-12-22T10:00:00Z')}, mail = {down: false};
  const app = createApp({secret: 's'.repeat(40), base: 'http://x', origins: ['https://nukaly.test'], reviewer: 'me@nukaly.test', now: () => clock.t, log() {},
    send: async (m) => { if (mail.down) throw new Error('down'); box.push(m); }, ...opts});
  await new Promise((r) => app.server.listen(0, r));
  t.after(() => app.server.close());
  const root = `http://localhost:${app.server.address().port}`;
  const call = async (path, body, headers = {}) => { const r = await fetch(`${root}/api/${path}`, body ? {method: 'POST', headers: {'Content-Type': 'application/json', ...headers}, body: JSON.stringify(body)} : {}); return {status: r.status, headers: r.headers, body: await r.json()}; };
  return {app, box, clock, mail, call, root};
}
const who = {name: 'Dana', email: 'Dana@Acme.com', website: 'https://www.acme.com/about', title: 'Founder'};
const guess = {people: 24, tools: 3, own: 2, hours: 20, worst: 'customer', rules: ['no', 'fine', 'no', 'no', 'ask', 'ask']};
const tok = (u) => u.split('/').pop(), linkIn = (m) => m.text.match(/http:\/\/x\/\w\/\S+/)[0];
async function begin(k, g = guess) {
  const f = tok((await k.call('start', who)).body.next), a = tok((await k.call(`founder/${f}`)).body.link);
  if (g) assert.equal((await k.call(`founder/${f}/guess`, g)).status, 200);
  return {f, a};
}

test('a whole round, from the form to the emailed diagnosis', async (t) => {
  const k = await setup(t), {f, a} = await begin(k);
  for (const p of sample) assert.equal((await k.call(`team/${a}`, p)).status, 200);
  assert.equal((await k.call(`founder/${f}`)).body.done, 18);
  const closed = (await k.call(`founder/${f}/close`, {})).body;
  assert.equal(closed.closed, true); assert.equal(closed.report, null);
  assert.equal(k.app.db.prepare('SELECT count(*) n FROM answers').get().n, 0, 'answers are erased');
  const rev = k.box.at(-1); assert.equal(rev.to, 'me@nukaly.test');
  const r = tok(linkIn(rev));
  assert.equal((await k.call(`review/${r}`)).body.report.d.total, 90);
  await k.call(`review/${r}`, {action: 'send'}); await k.call(`review/${r}`, {action: 'send'});
  assert.equal(k.box.filter((m) => m.subject.startsWith('Your AI diagnosis')).length, 1, 'sent once');
  assert.equal(k.box.at(-1).to, 'dana@acme.com'); assert.equal(linkIn(k.box.at(-1)), `http://x/f/${f}`); assert.ok(!k.box.at(-1).text.includes('Pasting'), 'the email is only a link');
  assert.equal((await k.call(`founder/${f}`)).body.report.d.n, 18);
  assert.equal((await k.call(`team/${a}`, sample[0])).status, 409);
});

test('closes by itself when everyone is done, and sends after 22 hours', async (t) => {
  const k = await setup(t), {f, a} = await begin(k, {...guess, people: 6});
  for (const p of sample.slice(0, 6)) await k.call(`team/${a}`, p);
  assert.equal((await k.call(`founder/${f}`)).body.closed, true);
  k.clock.t += 21 * HOUR; await k.app.sweep(); assert.equal((await k.call(`founder/${f}`)).body.report, null);
  k.clock.t += 2 * HOUR; await k.app.sweep(); assert.ok((await k.call(`founder/${f}`)).body.report);
});

test('a held diagnosis waits', async (t) => {
  const k = await setup(t), {f, a} = await begin(k, {...guess, people: 5});
  for (const p of sample.slice(0, 5)) await k.call(`team/${a}`, p);
  await k.call(`review/${tok(linkIn(k.box.at(-1)))}`, {action: 'hold'});
  k.clock.t += 48 * HOUR; await k.app.sweep();
  assert.equal((await k.call(`founder/${f}`)).body.report, null);
});

test('the review page offers only what can still be done', () => {
  const view = {report: {company: 'acme.com'}, who: 'Dana, Founder', auto: Date.parse('2026-12-23T10:00:00Z')};
  const waiting = reviewBar({...view, state: 'waiting'}), held = reviewBar({...view, state: 'held', auto: 0}), sent = reviewBar({...view, state: 'sent'});
  assert.match(waiting, /Goes out by itself/); assert.match(waiting, /data-v="send"/); assert.match(waiting, /data-v="hold"/);
  assert.doesNotMatch(held, /by itself|data-v="hold"/); assert.match(held, /data-v="send"/);
  assert.match(sent, /Sent to the founder\./); assert.doesNotMatch(sent, /by itself|<button/);
});

test('failed emails are retried and lose nothing', async (t) => {
  const k = await setup(t); k.mail.down = true;
  const {f, a} = await begin(k, {...guess, people: 5});
  assert.equal(k.box.length, 0); k.mail.down = false; await k.app.sweep();
  assert.equal(linkIn(k.box[0]), `http://x/f/${f}`);
  k.mail.down = true; for (const p of sample.slice(0, 5)) await k.call(`team/${a}`, p);
  k.mail.down = false; await k.app.sweep(); assert.equal(k.box.at(-1).to, 'me@nukaly.test');
});

test('works when the founder never guesses, and closes itself after a quiet week', async (t) => {
  const k = await setup(t), {f, a} = await begin(k, null);
  assert.equal((await k.call(`team/${a}`)).body.rules, null);
  for (const p of sample.slice(0, 7)) await k.call(`team/${a}`, p);
  k.clock.t += 5 * 24 * HOUR; await k.app.sweep(); assert.equal((await k.call(`founder/${f}`)).body.closed, false);
  k.clock.t += 2 * 24 * HOUR; await k.app.sweep(); assert.equal((await k.call(`founder/${f}`)).body.closed, true);
  k.clock.t += 23 * HOUR; await k.app.sweep();
  const {report} = (await k.call(`founder/${f}`)).body;
  assert.equal(report.founder, null); assert.equal(report.d.known, null); assert.ok(!reportHTML(report.d, null, report).includes('undefined'));
  assert.equal((await k.call(`founder/${f}/guess`, guess)).status, 409);
});

test('the rule sheet follows the guesses, takes edits and can be shared', async (t) => {
  const k = await setup(t), {f, a} = await begin(k);
  const {sheet, sheetLink} = (await k.call(`founder/${f}`)).body, s = tok(sheetLink);
  assert.deepEqual(sheet.rules.slice(0, 6), guess.rules); assert.equal(sheet.rules.length, 10);
  assert.equal((await k.call(`founder/${f}/sheet`, {...sheet, ask: '<b>Priya</b>', rules: [...sheet.rules.slice(0, 9), '']})).status, 200);
  const seen = (await k.call(`sheet/${s}`)).body;
  assert.equal(seen.sheet.ask, '<b>Priya</b>'); assert.ok(!JSON.stringify(seen).includes('dana')); assert.ok(sheetHTML(seen.sheet).includes('&#60;b&#62;Priya'));
  for (const bad of [{...sheet, rules: ['']}, {...sheet, rules: ['', ...sheet.rules.slice(1)]}, {...sheet, tools: Array(13).fill('x')}]) assert.equal((await k.call(`founder/${f}/sheet`, bad)).status, 400);
  for (const page of ['founder', 'team', 'review']) assert.equal((await k.call(`${page}/${s}`)).status, 404);
  assert.equal((await k.call(`sheet/${a}`)).status, 404);
  k.clock.t += 366 * 24 * HOUR; await k.app.sweep(); assert.equal((await k.call(`sheet/${s}`)).status, 404);
});

test('links open only their own page', async (t) => {
  const k = await setup(t), {f, a} = await begin(k);
  for (const page of ['founder', 'review', 'sheet']) assert.equal((await k.call(`${page}/${a}`)).status, 404);
  assert.equal((await k.call(`team/${f}`)).status, 404);
  assert.equal((await k.call('team/nope')).status, 404); assert.equal((await k.call('team/a.%F0')).status, 404);
  assert.ok(!JSON.stringify((await k.call(`team/${a}`)).body).includes('acme'), 'the team page does not leak the founder');
});

test('needs five answers, and refuses broken ones', async (t) => {
  const k = await setup(t), {f, a} = await begin(k);
  for (const p of sample.slice(0, 4)) await k.call(`team/${a}`, p);
  assert.equal((await k.call(`founder/${f}/close`, {})).status, 409);
  const ok = sample[0];
  for (const bad of [{...ok, role: 'boss'}, {...ok, jobs: []}, {...ok, jobs: [{...ok.jobs[0], hours: 1e9}, ...ok.jobs.slice(1)]}, {...ok, cards: ['fine']}, {...ok, tools: 'x'}, {...ok, tools: [null]}, {}]) assert.equal((await k.call(`team/${a}`, bad)).status, 400);
  assert.equal((await k.call(`founder/${f}`)).body.done, 4);
});

test('typed words: cut short, and shown only when three people agree', async (t) => {
  const k = await setup(t), {f, a} = await begin(k, {...guess, people: 5});
  for (const [i, p] of sample.slice(0, 5).entries()) await k.call(`team/${a}`, {...p, typed: [i < 3 ? 'Otter' : 'Only me', 'y'.repeat(900)]});
  await k.call(`review/${tok(linkIn(k.box.at(-1)))}`, {action: 'send'});
  const {also} = (await k.call(`founder/${f}`)).body.report.d;
  assert.deepEqual(also, ['Otter', 'Y' + 'y'.repeat(39)]); assert.ok(!also.includes('Only me'));
});

test('the website may start a check, others may not read the answer, and floods stop', async (t) => {
  const k = await setup(t);
  assert.equal((await k.call('start', who, {Origin: 'https://nukaly.test'})).headers.get('access-control-allow-origin'), 'https://nukaly.test');
  assert.equal((await k.call('start', who, {Origin: 'https://evil.test'})).headers.get('access-control-allow-origin'), null);
  for (const email of ['a@b.com,c@d.com', 'x', 'a@b.com\nBcc: z@z.com']) assert.equal((await k.call('start', {...who, email})).status, 400);
  let last; for (let i = 0; i < 6; i++) last = await k.call('start', who); assert.equal(last.status, 429);
  assert.equal((await fetch(`${k.root}/server/server.js`)).status, 404); assert.equal((await fetch(`${k.root}/..%2fserver/server.js`)).status, 404);
  assert.equal(domain('javascript:alert(1)'), '');
});

test('old checks are erased', async (t) => {
  const k = await setup(t); await begin(k);
  k.clock.t += 61 * 24 * HOUR; await k.app.sweep();
  assert.equal(k.app.db.prepare('SELECT count(*) n FROM checks').get().n, 0);
});

test('the exported agent files carry every rule at the founder’s chosen level', async () => {
  const {agentsMd, shortText, skillMd, zipOne} = await import('../agents.js'), {freshSheet} = await import('../sheet.js');
  const sheet = {...freshSheet('Acme'), ask: 'Priya', tools: ['Claude']}, md = agentsMd(sheet);
  assert.equal(md.match(/^- \*\*/gm).length, sheet.rules.length);
  const part = (t) => md.split(`## ${t}`)[1].split('\n## ')[0].match(/^- /gm).length;
  assert.deepEqual([part('Do not do these'), part('Ask first'), part('Go ahead')], ['no', 'ask', 'fine'].map((k) => sheet.rules.filter((r) => r === k).length));
  assert.ok(md.includes('Approved AI tools: Claude') && md.includes('Priya'));
  sheet.rules[9] = '';
  assert.ok(!agentsMd(sheet).includes('hiring'));
  const long = {...freshSheet('C'.repeat(60)), ask: 'A'.repeat(60)};
  for (const r of ['no', 'ask', 'fine']) assert.ok(shortText({...long, rules: long.rules.map(() => r)}).length <= 1500);
  assert.ok(shortText(long).length <= 1500);
  assert.match(skillMd(sheet), /^---\nname: company-ai-rules\ndescription: .+\n---\n/);
  assert.ok((await zipOne('a/b.md', 'hi').arrayBuffer()).byteLength > 100);
});
