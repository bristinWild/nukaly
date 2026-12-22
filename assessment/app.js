import HL from './kernel.js';
import tower from './tower.js';
import {roles, tools, kinds, plugs, jobs, hows, answers, cards, roleQuestions, types, tips, layers, adders, exampleFounder} from './content.js';
import {sample, diagnose} from './diagnose.js';
import {reportHTML, esc, hrs} from './report.js';
import {agentFiles, agentsMd, shortText, agentsHTML} from './agents.js';
import {freshSheet, sheetHTML, sheetText, editorHTML} from './sheet.js';

const $ = (s) => document.querySelector(s);
const stage = $('#stage'), side = $('#side'), report = $('#report');
const label = (list, id) => list.find((x) => x[0] === id)[1];
const DONE = 13; // people finished before you, in this example

const freshMe = () => ({role: '', tools: [], own: {}, data: [], plugs: [], picks: [], hours: {}, how: {}, role3: [], cards: [], extra: {role: [], tool: [], data: [], plug: [], job: []}, adding: '', draft: ''});
/**
 * Set when the page runs on the real server, where the address says which part this is:
 * /f/ the founder's own page, /a/ the team, /r/ Nukaly's check, /s/ the shared rule sheet. Empty in the preview.
 */
const [, part, token] = location.pathname.match(/^\/([fars])\/([\w.-]+)$/) || [];
const live = part ? {part, token, people: 0, done: 0, busy: false, problem: ''} : null;
let s = {
  view: 'founder', f: 0, t: 0, founderDone: false, teamDone: false,
  founder: {people: 24, tools: 5, own: 5, hours: 20, worst: '', rules: []},
  me: freshMe(), sheet: null, sixFrom: '',
};

/* The tower */
HL.inject(document);
const svg = HL.mk('svg', {viewBox: '0 0 400 320', 'aria-hidden': 'true'}, $('#draw'));
const fig = tower.mount({stage: $('#draw'), svg, read: {set textContent(v) { markLayer(v); }, get textContent() { return ''; }}}, 30);
function markLayer(name) {
  document.querySelectorAll('.lay button').forEach((b) => { b.dataset.on = b.dataset.floor === name; });
}
function light() {
  const people = live ? live.people : s.founderDone ? s.founder.people : exampleFounder.people;
  const done = live ? live.done : Math.min(DONE, people - 1) + (s.teamDone ? 1 : 0);
  fig.light(people ? done / people : Math.min(0.9, done / 20));
  $('#lit').textContent = people ? `${done} of ${people} done` : `${done} done`;
}

/* Small builders */
const head = (title, lede = '') => `<h1 tabindex="-1">${title}</h1>${lede ? `<p class="lede">${lede}</p>` : ''}`;
const btn = (act, v, text, on, extra = '') => `<button type="button" id="${act}-${v}" data-act="${act}" data-v="${v}" aria-pressed="${!!on}" ${extra}>${text}</button>`;
const many = (act, list, chosen, max = 99) => `<div class="pick">${list.map(([id, name, sub]) => btn(act, id, `${name}${sub ? `<small>${sub}</small>` : ''}`, chosen.includes(id), chosen.length >= max && !chosen.includes(id) ? 'disabled' : '')).join('')}</div>`;
const slider = (key, max, unit, min = 0) => {
  const v = Math.min(s.founder[key], max);
  s.founder[key] = v;
  return `<output class="num" for="r-${key}">${v}</output><input type="range" id="r-${key}" data-key="${key}" min="${min}" max="${max}" value="${v}" aria-label="${unit}"><p class="lede">${unit}</p>`;
};
/** A list with "Something else": typed answers join the list, and tapping one removes it. */
const open = (act, list, chosen, max = 99) => {
  const M = s.me, isRole = act === 'role', mine = M.extra[act], full = !isRole && chosen.length >= max;
  const on = isRole ? M.role === 'other' : M.adding === act && !full, [name, eg] = adders[act];
  const box = `<div class="add"><label for="add-text">${name}</label><input id="add-text" type="text" maxlength="40" autocomplete="off" placeholder="${eg}" value="${esc(M.draft)}"><button type="button" id="add-go" data-act="add" data-v="${act}">Add</button><p>Just the name, nothing private. You can add more than one.</p></div>`;
  return many(act, list, chosen, isRole ? 99 : max).replace(/<\/div>$/, '')
    + (isRole && !on ? '' : mine.map((t) => btn('drop', `${act}:${esc(t)}`, `<span>${esc(t)}</span><small>Tap to remove</small>`, true)).join(''))
    + (isRole ? '' : btn('else', act, 'Something else', on, `aria-expanded="${on}" ${full ? 'disabled' : ''}`)) + '</div>' + (on ? box : '');
};
const jobName = (id) => (jobs[id] ? jobs[id][0] : esc(id.slice(1)));
const deck = (i, body) => `<div class="deck" data-left="${Math.min(2, cards.length - 1 - i)}"><div class="card"><p>${cards[i].text}</p><small>${i + 1} of ${cards.length}</small></div></div>${body}`;
const three = (act, chosen) => `<div class="three">${answers.map(([id, name]) => btn(act, id, name, chosen === id)).join('')}</div>`;

/* The founder's part: the link comes first, then guesses while the team plays. */
const shareText = (link) => `Hi all, can you spare 6 minutes? It’s a quick game about how we use AI at work. Be honest: I only see team totals, never your answers.\n\n${link}`;
function linkPage() {
  const L = live || {link: 'https://example.com/assessment/your-company', done: 13, guessed: s.founderDone};
  if (L.closed) return head('Your team is done. <span>Now it’s our turn.</span>', `Within 24 hours you’ll get an email with a link to your diagnosis. ${L.done} people answered, and their separate answers are already deleted.`)
    + '<div class="act"><button class="go" type="button" data-act="view" data-v="rules">Open my rule sheet</button></div>';
  return head('Your link is ready. <span>Share it with your team.</span>', 'Paste this into Slack, Teams or any chat. You’ll see how many people have finished, never who.')
    + `<div class="msg" id="msg">${esc(shareText(L.link))}</div><div class="act"><button class="go" type="button" data-act="copy" data-v="msg">Copy message</button><button type="button" id="close" data-act="close" data-v="1" ${L.done < 5 ? 'disabled' : ''}>${L.sure ? 'Yes, close it for everyone' : 'Close and diagnose'}</button><span class="say" role="status">${L.sure ? 'Nobody can answer after this.' : ''}</span></div>`
    + `<p class="note">Your diagnosis comes by email within 24 hours of everyone finishing, or of you closing it. At least five people need to answer.${live ? ' We’ve emailed you a link back to this page.' : ' This link is only an example.'}</p>`
    + `<div class="next"><h2>${L.guessed ? 'Your AI rule sheet is ready' : 'While they play: can you guess what they’ll say?'}</h2><p>${L.guessed ? 'It’s free and yours to share. Wait until your team has played, so the game stays fair.' : 'Two minutes. Your diagnosis puts your guesses next to their answers, and your free AI rule sheet is made from them.'}</p>${live ? `<div class="act"><button type="button" data-act="${L.guessed ? 'view' : 'guess'}" data-v="rules">${L.guessed ? 'Open my rule sheet' : 'Make my guesses'}</button></div>` : ''}</div>`;
}
function founderSteps() {
  const F = s.founder;
  return [
    {next: 'Make my guesses', intro: true, html: linkPage()},
    {html: head('How many people will you send it to?') + slider('people', 200, 'people, not counting you. It takes at least five, so nobody’s answers stand out.', 5)},
    {html: head('How many different AI tools does your team use for work?') + slider('tools', 20, 'tools, as a guess')},
    {html: head('How many people use their own private account for it?', 'Not one the company pays for.') + slider('own', F.people, `of ${F.people} people`)},
    {html: head('How many hours a week could your team hand over to AI?', 'Add up everyone’s busywork: retyping, sorting, writing the same reply again.') + slider('hours', 200, 'hours a week, for everyone together')},
    {ok: !!F.worst, html: head('What would hurt most if it got out?') + many('worst', kinds, [F.worst])},
    ...cards.map((_, i) => ({ok: !!F.rules[i], auto: i < cards.length - 1 || !live, html: head('Is this okay in your company?', i ? '' : 'Your answers become your AI rule sheet. Your team will guess what you said.') + deck(i, three('rule', F.rules[i])), ...(live && i === cards.length - 1 ? {send: true, next: 'Save and see my rule sheet'} : {})})),
    ...(live ? [] : [{last: true, next: 'See what the team sees', html: head('That’s your side. <span>Your AI rule sheet is ready.</span>', 'It’s made from your six answers, with the reason for each rule and a safer way to do it. It’s free, and yours to edit and share.')
      + '<div class="act"><button type="button" data-act="view" data-v="rules">Open my rule sheet</button></div>'}]),
  ];
}

/* The team's part */
function myJobs() {
  return Object.entries(jobs).filter(([, [, who]]) => !who.length || who.includes(s.me.role)).sort((a, b) => b[1][1].length - a[1][1].length).map(([id, [name]]) => [id, name]);
}
function teamSteps() {
  const M = s.me, F = live ? {rules: live.rules} : s.founderDone ? s.founder : exampleFounder, uses = M.tools.length > 0;
  const steps = [
    {next: 'I’m in', intro: true, html: head('Nobody will know it’s you. <span>Not even your boss.</span>', 'Six minutes, mostly tapping. Tell us how you really use AI, and get the busywork off your desk.')
      + `<ul class="promise"><li>We don’t ask your name or email.</li><li>Your company only gets team totals, never one person’s answers.</li><li>We ask what kind of information you use, never the information itself. Anything you type stays out of the diagnosis unless at least three people say the same.</li><li>Your answers are deleted as soon as the diagnosis is made. Backup copies are gone within a week.</li></ul>`},
    {ok: !!M.role, html: head('What kind of work do you do?') + open('role', roles, [M.role])},
    {next: uses || M.draft.trim() ? '' : 'I don’t use any', html: head('Which AI tools did you use for work last month?', 'Tap all of them, even the ones you’re not sure are allowed.') + open('tool', tools.map((t) => [t, t]), M.tools)},
  ];
  if (uses) steps.push(
    {ok: M.tools.every((t) => M.own[t]), html: head('Whose account is it?') + `<div>${M.tools.map((t) => { const n0 = esc(t); return `<fieldset class="row"><b>${n0}</b><div class="seg" role="group" aria-label="${n0}">${[['company', 'Company’s'], ['own', 'Mine'], ['unsure', 'Not sure']].map(([id, n]) => btn('own', `${n0}:${id}`, n, M.own[t] === id)).join('')}</div></fieldset>`; }).join('')}</div>`},
    {next: M.data.length || M.draft.trim() ? '' : 'None of these', html: head('What have you put into them?', 'Only the kind of thing. Nobody is in trouble.') + open('data', kinds, M.data)},
    {next: M.plugs.length || M.draft.trim() ? '' : 'None of these', html: head('What can they open by themselves?', 'Anything you’ve connected or given access to.') + open('plug', plugs, M.plugs)},
  );
  steps.push(
    {ok: M.picks.length === 3, wait: `Pick ${3 - M.picks.length} more`, html: head('Which three jobs would you happily never do again?') + open('job', myJobs(), M.picks, 3)},
    {ok: M.picks.every((id) => M.how[id]), wait: 'Choose who does each job', html: head('How long do they take, and who should do them?') + `<div>${M.picks.map((id) => `<div class="job"><p><span>${jobName(id)}</span><output>${hrs(M.hours[id])}</output></p><input type="range" id="h-${esc(id)}" data-job="${esc(id)}" min="1" max="15" value="${M.hours[id]}" aria-label="Hours a week: ${jobName(id)}"><div class="seg" role="group" aria-label="Who should do it">${hows.map(([h, n]) => btn('how', `${esc(id)}:${h}`, n, M.how[id] === h)).join('')}</div></div>`).join('')}</div>`},
    ...(roleQuestions[M.role] || roleQuestions.other).map(([, q, opts], i) => ({ok: M.role3[i] !== undefined, auto: true, html: head(q) + `<div class="pick wide">${opts.map((o, k) => btn('role3', k, o, M.role3[i] === k)).join('')}</div>`, slot: i})),
    ...cards.map((_, i) => {
      const mine = M.cards[i], right = F.rules && mine === F.rules[i];
      return {ok: !!mine, slot: i, html: head('What would your boss say?', i ? '' : F.rules ? 'Your founder answered the same six cards. How many can you match?' : 'Your founder gets the same six cards. Say what you think they’d answer.') + deck(i, three('card', mine)
        + `<p class="verdict" role="status">${mine ? (!F.rules ? '<b>Noted.</b> We’ll compare it with your founder’s answer.' : right ? '<b>That’s a match.</b> Your founder said the same.' : `<b>Not quite.</b> Your founder said “${label(answers, F.rules[i]).toLowerCase()}”.`) : ''}</p>`)};
    }),
    live ? {send: true, next: 'Send my answers', html: head('That’s everything. <span>Ready to send?</span>', 'Once they’re sent, you can’t change them, because nobody can tell which ones are yours.')}
      : {last: true, next: 'See the founder’s diagnosis', html: result(F)},
  );
  return steps;
}

function result(F) {
  const M = s.me, how = M.picks.map((id) => M.how[id]), careful = M.cards.filter((c) => c !== 'fine').length;
  const type = how.length && how.every((h) => h === 'keep') ? 'craft' : M.tools.length >= 4 ? 'explorer' : careful >= 5 || (M.tools.length && !M.data.length && careful >= 3) ? 'gate' : 'drafter';
  const tip = !M.tools.length ? 'none' : M.data.includes('customer') ? 'customer' : M.plugs.length ? 'plugged' : Object.values(M.own).includes('own') ? 'own' : 'any';
  const hit = F.rules && M.cards.filter((c, i) => c === F.rules[i]).length;
  const back = M.picks.filter((id) => M.how[id] !== 'keep').reduce((n, id) => n + M.hours[id], 0);
  return `<div class="me">${`<h2 tabindex="-1">${types[type][0]}</h2>`}<p>${types[type][1]}</p>${F.rules ? `<p>You matched ${hit} of ${cards.length} of your founder’s rules${back ? `, and you’d hand over ${hrs(back)}` : ''}.</p>` : back ? `<p>You’d hand over ${hrs(back)}.</p>` : ''}<p class="tip">${tips[tip]}</p></div><p class="lede">Only you can see this card. You’ve just lit another part of the tower.</p>`;
}

/* The diagnosis */
function drawReport() {
  let d, F, o;
  if (live) ({d, founder: F, ...o} = live.report);
  else {
    F = s.founderDone ? s.founder : exampleFounder;
    d = diagnose(s.teamDone ? [...sample, asPerson()] : sample, F);
    o = {note: `This is an example built from ${sample.length} invented people${s.teamDone ? ' plus the answers you just gave as a team member' : ''}. ${s.founderDone ? 'The guesses are yours.' : 'The guesses are invented too. Play the founder’s part to see your own.'}`};
  }
  report.innerHTML = reportHTML(d, F, o);
  $('#slot').append($('#figure'));
  fig.light(0);
  fig.show(Math.max(0, layers.findIndex(([id]) => d.status[id] === 'fix')));
}
/* The rule sheet */
const folds = new Set();
function mySheet() {
  if (live) return live.sheet;
  // In the preview the sheet follows the six cards until the founder changes it here.
  const six = s.founderDone ? s.founder.rules : null, from = String(six);
  if (!s.sheet || s.sixFrom !== from) { s.sheet = {...(s.sheet || freshSheet('Your company')), rules: freshSheet('', six).rules}; s.sixFrom = from; }
  return s.sheet;
}
const today = () => new Date().toLocaleDateString('en-GB', {day: 'numeric', month: 'long', year: 'numeric'});
function drawRules() {
  const x = mySheet(), shared = part === 's';
  report.innerHTML = `<div class="desk${shared ? ' only' : ''}">${shared ? '' : editorHTML(x, {open: folds, link: !!live, print: !!live, lede: `${live ? live.guessed : s.founderDone} `.startsWith('true') ? 'Your six answers, plus four rules worth having. Edit anything, then share it. It’s free to keep.' : 'We’ve filled in a safe starting point. Change anything, then share it. It’s free to keep.'})}<div class="sheetbox">${sheetHTML(x, shared ? live.updated : today())}</div>${shared ? agentsHTML(folds.has('agents'), true) : ''}</div>`;
}
let saving;
function sheetChanged(redraw) {
  if (redraw) { const id = document.activeElement?.id; drawRules(); if (id) document.getElementById(id)?.focus({preventScroll: true}); } else $('.sheetbox').innerHTML = sheetHTML(mySheet(), today());
  if (!live) return;
  clearTimeout(saving);
  saving = setTimeout(async () => { try { await api(`founder/${token}/sheet`, live.sheet); say($('.edit .go'), 'Saved.'); } catch (e) { say($('.edit .go'), e.message); } }, 600);
}
function addTool() {
  const x = mySheet(), t = $('#se-tool').value.trim().replace(/\s+/g, ' ');
  if (!t) return;
  const old = [...tools, ...x.tools].find((k) => k.toLowerCase() === t.toLowerCase()) || t;
  if (!x.tools.includes(old) && x.tools.length < 12) x.tools.push(old);
  sheetChanged(true); $('#se-tool').focus({preventScroll: true});
}
/** One person's answers, as they are counted. Nothing here says who they are. */
const asPerson = () => ({role: s.me.role, tools: s.me.tools.map((name) => ({name, own: s.me.own[name]})), data: s.me.data, plugs: s.me.plugs, jobs: s.me.picks.map((id) => ({id, hours: s.me.hours[id], how: s.me.how[id]})), role3: s.me.role3, cards: s.me.cards, typed: ['role', 'tool', 'data', 'plug'].filter((k) => k !== 'role' || s.me.role === 'other').flatMap((k) => s.me.extra[k])});

/* Showing a step */
const flow = () => (s.view === 'founder' ? ['f', founderSteps()] : ['t', teamSteps()]);
function draw(moved) {
  document.querySelectorAll('nav a').forEach((a) => a.toggleAttribute('aria-current', a.hash === `#${s.view}`));
  if (live?.screen && s.view !== 'rules') { drawScreen(moved); return; }
  const isReport = s.view === 'diagnosis' || s.view === 'rules';
  $('main').hidden = isReport; report.hidden = !isReport;
  if (isReport) { if (!side.contains($('#figure'))) side.append($('#figure')); if (s.view === 'rules') drawRules(); else drawReport(); }
  else {
    if (!side.contains($('#figure'))) { side.append($('#figure')); fig.show(-1); }
    const [k, steps] = flow();
    s[k] = Math.min(s[k], steps.length - 1);
    const at = s[k], step = steps[at], focus = document.activeElement?.id;
    if (step.last) s[s.view === 'founder' ? 'founderDone' : 'teamDone'] = true;
    side.classList.toggle('small', !!(step.intro || step.last));
    stage.innerHTML = `<div class="bar" role="img" aria-label="Step ${at + 1} of ${steps.length}">${steps.map((_, i) => `<i class="${i <= at ? 'on' : ''}"></i>`).join('')}</div><div class="body">${step.html}${live?.problem ? `<p class="problem" role="alert">${esc(live.problem)}</p>` : ''}</div><div class="foot">${at ? '<button type="button" class="back" id="back" data-act="back">Back</button>' : ''}<button type="button" class="go" id="next" data-act="next" ${step.ok === false || live?.busy ? 'disabled' : ''}>${step.next || (step.ok === false && step.wait) || 'Next'}</button></div>`;
    if (!moved && focus) document.getElementById(focus)?.focus({preventScroll: true});
    light();
  }
  if (moved) { scrollTo(0, 0); (isReport ? report : stage).querySelector('[tabindex="-1"]')?.focus({preventScroll: true}); }
}
const toggle = (list, v) => (list.includes(v) ? list.filter((x) => x !== v) : [...list, v]);
function go(view) { if (location.hash === `#${view}`) { s.view = view; draw(true); } else location.hash = view; }
function move(by) {
  // Moving on with a word still in the box counts as adding it.
  if (s.view === 'team') { const M = s.me, act = M.role === 'other' && s.t === 1 ? 'role' : M.adding; if (by > 0 && act) add(act); M.adding = ''; M.draft = ''; }
  const [k, steps] = flow();
  if (by > 0 && steps[s[k]].send) { send(); return; }
  if (by > 0 && steps[s[k]].last) { go(s.view === 'founder' ? 'team' : 'diagnosis'); return; }
  s[k] = Math.max(0, s[k] + by); draw(true);
}
/** Saves files from the preview. The real version downloads them itself. */
let saver = null;
globalThis.claude?.use?.('downloads').then((d) => { saver = d; }).catch(() => {});
const say = (el, text) => { el.closest('.act').querySelector('.say').textContent = text; };

/** Where each list keeps its chosen answers. Typed jobs, information and access carry a "+" in front. */
const store = {tool: 'tools', data: 'data', plug: 'plugs', job: 'picks'};
const known = {tool: () => tools.map((t) => [t, t]), data: () => kinds, plug: () => plugs, job: myJobs, role: () => []};
const keyOf = (act, t) => (act === 'tool' ? t : `+${t}`);
function add(act) {
  const M = s.me, text = M.draft.trim().replace(/\s+/g, ' '), same = (t) => t.toLowerCase() === text.toLowerCase();
  M.draft = '';
  if (!text || (act === 'job' && M.picks.length >= 3)) return;
  const old = known[act]().find(([, name]) => same(name));
  if (!old && M.extra[act].some(same)) return;
  if (!old) M.extra[act].push(text);
  if (act === 'role') return;
  const id = old ? old[0] : keyOf(act, text), list = M[store[act]];
  if (!list.includes(id)) list.push(id);
  if (act === 'job') M.hours[id] ??= 3;
}
function forget(t) { delete s.me.own[t]; if (!s.me.tools.length) { s.me.data = []; s.me.plugs = []; s.me.extra.data = []; s.me.extra.plug = []; } }
const cut = (v) => { const i = v.lastIndexOf(':'); return [v.slice(0, i), v.slice(i + 1)]; };

const acts = {
  else: (v) => { s.me.adding = s.me.adding === v ? '' : v; s.me.draft = ''; },
  add: (v) => add(v),
  drop: (v) => {
    const i = v.indexOf(':'), act = v.slice(0, i), t = v.slice(i + 1), M = s.me;
    M.extra[act] = M.extra[act].filter((x) => x !== t);
    if (act !== 'role') M[store[act]] = M[store[act]].filter((x) => x !== keyOf(act, t));
    if (act === 'tool') forget(t);
  },
  next: () => move(1), back: () => move(-1),
  worst: (v) => { s.founder.worst = v; },
  rule: (v) => { s.founder.rules[s.f - 6] = v; },
  role: (v) => { if (s.me.role !== v) { Object.assign(s.me, {role: v, picks: [], role3: [], draft: ''}); s.me.extra.job = []; } },
  tool: (v) => { s.me.tools = toggle(s.me.tools, v); if (!s.me.tools.includes(v)) forget(v); },
  own: (v) => { const [t, w] = cut(v); s.me.own[t] = w; },
  data: (v) => { s.me.data = toggle(s.me.data, v); }, plug: (v) => { s.me.plugs = toggle(s.me.plugs, v); },
  job: (v) => { s.me.picks = toggle(s.me.picks, v); s.me.hours[v] ??= 3; },
  how: (v) => { const [id, h] = cut(v); s.me.how[id] = h; },
  role3: (v) => { s.me.role3[teamSteps()[s.t].slot] = +v; },
  card: (v) => { const i = teamSteps()[s.t].slot; s.me.cards[i] ??= v; },
};
const quiet = {
  copy: async (v, el) => { try { await navigator.clipboard.writeText(document.getElementById(v).innerText); say(el, 'Copied.'); } catch { say(el, 'Copying is blocked here. Select the text to copy it.'); } },
  book: (_, el) => { const to = live?.booking || live?.report?.booking; if (to) location.href = to; else say(el, live ? 'Reply to the email that brought you here, and we’ll find a time.' : 'Your booking link goes here.'); },
  print: (v) => { document.body.dataset.print = v; print(); },
  close: () => (live ? closeRound() : go('diagnosis')),
  view: (v) => { if (live) { s.view = v; draw(true); } else go(v); },
  guess: () => { live.screen = ''; s.view = 'founder'; s.f = 1; draw(true); },
  srule: (v) => { const [i, id] = cut(v); mySheet().rules[+i] = id; sheetChanged(true); },
  stool: (v) => { const x = mySheet(); if (x.tools.includes(v) || x.tools.length < 12) x.tools = toggle(x.tools, v); sheetChanged(true); },
  stooladd: () => addTool(),
  sheettext: async (_, el) => { try { await navigator.clipboard.writeText(sheetText(mySheet(), live ? live.sheetLink : 'https://example.com/rules/your-company')); say(el, 'Copied. Paste it in your team chat.'); } catch { say(el, 'Copying is blocked here. Select the sheet to copy it.'); } },
  sheetlink: async (_, el) => { try { await navigator.clipboard.writeText(live.sheetLink); say(el, 'Link copied. Anyone who has it can read the sheet.'); } catch { say(el, live.sheetLink); } },
  agentfile: async (v, el) => {
    const {filename, data} = agentFiles[v](mySheet());
    try {
      if (live) { const a = Object.assign(document.createElement('a'), {href: URL.createObjectURL(data), download: filename}); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1e4); }
      else await saver.save({filename, data});
      say(el, `${filename} saved.`);
    } catch (e) { say(el, e?.code === 'declined' ? 'Not saved.' : 'Saving is blocked here. Try it in a browser.'); }
  },
  agentcopy: async (v, el) => { try { await navigator.clipboard.writeText((v === 'short' ? shortText : agentsMd)(mySheet())); say(el, v === 'short' ? 'Copied. Now paste it in your AI’s settings.' : 'Copied.'); } catch { say(el, 'Copying is blocked here.'); } },
  again: () => { forgetDone(); location.reload(); },
  review: (v, el) => review(v, el),
  layer: (v) => fig.show(+v),
};
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-act]');
  if (!b || b.disabled) return;
  const {act, v} = b.dataset;
  if (quiet[act]) { quiet[act](v, b); return; }
  acts[act](v);
  if (act === 'next' || act === 'back') return;
  draw(false);
  if (act === 'else' || act === 'add' || (act === 'role' && v === 'other')) { $('#add-text')?.focus({preventScroll: true}); $('.add')?.scrollIntoView({block: 'center'}); }
  const [k, steps] = flow(), at = s[k];
  if (steps[at].auto && steps[at].ok) setTimeout(() => { if (s[k] === at && flow()[0] === k) move(1); }, 260);
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' && e.target.id === 'se-tool' && !e.isComposing) { e.preventDefault(); addTool(); }
  if (e.key === 'Enter' && e.target.id === 'add-text' && !e.isComposing) { e.preventDefault(); $('#add-go').click(); }
});
document.addEventListener('toggle', (e) => { const f = e.target.dataset?.fold; if (f) folds[e.target.open ? 'add' : 'delete'](f); }, true);
document.addEventListener('input', (e) => {
  if (e.target.dataset.sheet) { mySheet()[e.target.dataset.sheet] = e.target.value; sheetChanged(false); return; }
  if (e.target.id === 'add-text') {
    s.me.draft = e.target.value;
    const step = teamSteps()[s.t];
    if (step.ok !== false) $('#next').textContent = step.next || 'Next';
    return;
  }
  const {key, job} = e.target.dataset, v = +e.target.value;
  if (key) { s.founder[key] = v; stage.querySelector('.num').textContent = v; }
  if (job) { s.me.hours[job] = v; e.target.closest('.job').querySelector('output').textContent = hrs(v); }
});
const views = ['founder', 'team', 'diagnosis', 'rules'];
addEventListener('hashchange', () => { if (live) return; s.view = views.includes(location.hash.slice(1)) ? location.hash.slice(1) : 'founder'; draw(true); });

/* The real thing: everything below runs only on the server */
async function api(path, body) {
  const res = await fetch(`/api/${path}`, body === undefined ? {} : {method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify(body)});
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || 'Something went wrong. Please try again.');
  return data;
}
const doneKey = () => `nukaly-done-${token}`;
function forgetDone() { try { localStorage.removeItem(doneKey()); } catch { /* storage is off */ } }
const goneText = ['This link doesn’t work. <span>It may have been cut short.</span>', 'Check that you copied all of it, or ask for it again.'];

/** Pages without steps: {html, small} */
function drawScreen(moved) {
  if (!side.contains($('#figure'))) { side.append($('#figure')); fig.show(-1); }
  $('main').hidden = false; report.hidden = true;
  side.classList.add('small');
  stage.innerHTML = `<div class="body">${live.screen}</div>`;
  if (live.people || live.done) light(); else { fig.light(0); $('#lit').textContent = live.link ? 'Your team’s tower. A window lights up as people finish.' : ''; }
  if (moved) { scrollTo(0, 0); stage.querySelector('[tabindex="-1"]')?.focus({preventScroll: true}); }
}
const founderScreen = linkPage;
const busyElsewhere = () => s.view === 'rules' || (s.view === 'founder' && !live.screen && s.f > 0);
async function refresh() {
  const was = `${live.done} ${live.closed}`;
  const {sheet, ...rest} = await api(`founder/${token}`);
  Object.assign(live, rest);
  live.sheet ??= sheet;
  if (busyElsewhere()) return live.closed;
  if (live.report) { live.screen = ''; s.view = 'diagnosis'; draw(true); return true; }
  if (was !== `${live.done} ${live.closed}` && !live.sure) { live.screen = founderScreen(); draw(false); }
  return live.closed;
}
async function closeRound() {
  if (!live.sure) { live.sure = true; live.screen = founderScreen(); draw(false); $('#close').focus(); return; }
  try { Object.assign(live, await api(`founder/${token}/close`, {}), {sure: false}); live.screen = founderScreen(); draw(true); }
  catch (e) { say($('#close'), e.message); }
}
async function send() {
  if (live.busy) return;
  live.busy = true; live.problem = ''; draw(false);
  try {
    if (part === 'f') {
      const {people, tools: t, own, hours, worst, rules} = s.founder;
      Object.assign(live, await api(`founder/${token}/guess`, {people, tools: t, own, hours, worst, rules}));
      live.screen = founderScreen(); s.view = 'rules';
    } else {
      const got = await api(`team/${token}`, asPerson());
      Object.assign(live, got);
      const card = result({rules: live.rules});
      try { localStorage.setItem(doneKey(), '1'); } catch { /* storage is off */ }
      live.screen = card;
    }
    live.busy = false; draw(true);
  } catch (e) { live.busy = false; live.problem = e.message; draw(false); }
}
async function review(v, el) {
  try { const {state} = await api(`review/${token}`, {action: v}); $('#check').textContent = reviewLine(state); } catch (e) { say(el, e.message); }
}
const reviewLine = (state) => ({waiting: 'Not sent yet.', held: 'On hold. It won’t go out until you send it.', sent: 'Sent to the founder.'})[state];
async function boot() {
  document.body.dataset.live = part;
  $('nav').remove();
  $('header p').textContent = {s: 'AI rule sheet', f: 'Your private page', a: 'Private and anonymous', r: 'Check before sending'}[part];
  try {
    if (part === 's') {
      Object.assign(live, await api(`sheet/${token}`)); s.view = 'rules';
    } else if (part === 'a') {
      s.view = 'team';
      Object.assign(live, await api(`team/${token}`));
      let done = false;
      try { done = !!localStorage.getItem(doneKey()); } catch { /* storage is off */ }
      if (live.closed) live.screen = head('This round has closed. <span>Thanks for coming by.</span>', 'Your company is getting its diagnosis. There’s nothing left to fill in.');
      else if (done) live.screen = head('You’ve already answered. <span>Thank you.</span>', 'Your answers are in, and nobody can tell which ones are yours.') + '<div class="act"><button type="button" data-act="again" data-v="1">Someone else is using this device</button></div>';
    } else if (part === 'f') {
      const settled = await refresh();
      if (!live.report) live.screen = founderScreen();
      const timer = setInterval(async () => { if (document.hidden) return; try { if (!live.report) await refresh(); else clearInterval(timer); } catch { /* try again next time */ } }, settled ? 60000 : 20000);
      if (live.report) return;
    } else {
      Object.assign(live, await api(`review/${token}`));
      s.view = 'diagnosis';
      report.insertAdjacentHTML('beforebegin', `<div class="check"><p><b>${esc(live.report.company)}</b>. ${esc(live.who)}. ${live.auto ? `Goes out by itself at ${new Date(live.auto).toLocaleString([], {weekday: 'short', hour: '2-digit', minute: '2-digit'})} unless you hold it.` : ''} <span id="check" role="status">${reviewLine(live.state)}</span></p><div class="act"><button class="go" type="button" data-act="review" data-v="send">Send to the founder</button><button type="button" data-act="review" data-v="hold">Hold it</button><span class="say" role="status"></span></div></div>`);
    }
  } catch (e) { live.screen = e.message === 'gone' ? head(...goneText) : head('We can’t open this right now. <span>Please try again.</span>', esc(e.message)); }
  draw(true);
}

/* Keeps answers when the page is updated while someone is playing. */
const hot = window.claude?.hot;
hot?.snapshot?.(() => s);
const start = (d) => { if (d?.founder) { const blank = freshMe(); s = {...d, me: {...blank, ...d.me, extra: {...blank.extra, ...d.me?.extra}}}; s.me.tools = s.me.tools.filter((t) => t !== 'Something else'); } if (views.includes(location.hash.slice(1))) s.view = location.hash.slice(1); draw(false); };
if (live) boot(); else if (hot?.ready) hot.ready(start); else start(hot?.data);
