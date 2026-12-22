/** Turns everyone's answers into the founder's diagnosis. Plain counting, no AI. */
import {sampleTeam, jobs, roles, roleQuestions} from './content.js';

/** A department is shown only if this many of its people answered. */
export const MIN_GROUP = 5;

export const sample = sampleTeam.trim().split('\n').map((line) => {
  const [role, t, d, p, j, r, c] = line.split('|');
  const list = (s) => (s ? s.split(',') : []);
  return {
    role,
    tools: list(t).map((x) => ({name: x.replace('*', ''), own: x.endsWith('*') ? 'own' : 'company'})),
    data: list(d), plugs: list(p),
    jobs: list(j).map((x) => { const [id, h, how] = x.split(' '); return {id, hours: +h, how}; }),
    role3: list(r).map(Number), cards: list(c),
  };
});

/** Counts of 1 or 2 could point at someone, and "all of them" tells on everyone, so both ends are blurred. Nobody stays 0. */
export const few = (n, of) => (n === 0 ? 0 : n < 3 ? '1 or 2' : n >= of - 1 ? `At least ${of - 1}` : n);

/** Departments big enough to show. Small ones are merged, and if what is left is still small, the next smallest joins it. */
export function groups(people) {
  const all = roles.map(([id, name]) => ({name, ids: [id], people: people.filter((p) => p.role === id)})).filter((g) => g.people.length);
  const shown = all.filter((g) => g.people.length >= MIN_GROUP).sort((a, b) => b.people.length - a.people.length);
  const rest = {name: 'Everyone else', ids: [], people: []};
  const merge = (g) => { rest.ids.push(...g.ids); rest.people.push(...g.people); };
  all.filter((g) => g.people.length < MIN_GROUP).forEach(merge);
  while (rest.people.length && rest.people.length < MIN_GROUP && shown.length) merge(shown.pop());
  return {shown, rest: rest.people.length >= MIN_GROUP ? rest : null};
}

const handed = (j) => j.how !== 'keep';
const hoursOf = (people) => people.flatMap((p) => p.jobs).filter(handed).reduce((n, j) => n + j.hours, 0);

/** What comes out is safe to show: totals only, with every count already blurred. */
export function diagnose(people, founder) {
  const n = people.length, count = (f) => people.filter(f).length;
  const own = count((p) => p.tools.some((t) => t.own !== 'company'));
  const sensitive = count((p) => p.data.length), plugged = count((p) => p.plugs.length);
  const users = people.filter((p) => p.tools.length);
  const tools = [...new Map(people.flatMap((p) => p.tools.map((t) => [t.name.toLowerCase(), t.name]))).values()];
  const single = tools.map((t) => users.filter((p) => p.tools.length === 1 && p.tools[0].name === t).length).reduce((a, b) => Math.max(a, b), 0);
  const total = hoursOf(people), blur = (x) => few(x, n);
  // Words people typed under "Something else", kept only when three people wrote the same.
  const words = new Map();
  for (const p of people) for (const w of new Set([...(p.typed || [])].map((x) => x.toLowerCase()))) words.set(w, (words.get(w) || 0) + 1);
  const also = [...words].filter(([, k]) => k >= 3).map(([w]) => w.charAt(0).toUpperCase() + w.slice(1)).sort();

  // Jobs people typed themselves start with "+". Like any job, they show by name only when three people picked them.
  const typed = [...new Set(people.flatMap((p) => p.jobs.map((j) => j.id)).filter((id) => id.startsWith('+')))];
  const byJob = [...Object.entries(jobs), ...typed.map((id) => [id, [id.slice(1)]])].map(([id, [name]]) => {
    const mine = people.flatMap((p) => p.jobs).filter((j) => j.id === id && handed(j));
    const ai = mine.filter((j) => j.how === 'ai').length;
    return {id, name, hours: mine.reduce((s, j) => s + j.hours, 0), people: mine.length, how: ai * 2 > mine.length ? 'AI does it' : 'AI drafts, a person approves'};
  }).filter((j) => j.people >= 3).sort((a, b) => b.hours - a.hours);

  // The founder may not have made their guesses. Then there is nothing to compare with.
  const match = founder && (people.reduce((s, p) => s + p.cards.filter((c, i) => c === founder.rules[i]).length, 0) / n).toFixed(1).replace('.0', '');
  const g = groups(people);
  const share = (x) => x / n;

  const status = {
    memory: own ? (share(own) >= 0.2 ? 'care' : 'fine') : 'fine',
    fit: users.length && single / users.length >= 0.6 ? 'care' : 'fine',
    gateway: share(sensitive) >= 0.25 ? 'fix' : sensitive ? 'care' : 'fine',
    connect: share(plugged) >= 0.5 ? 'fix' : plugged ? 'care' : 'fine',
  };
  const why = {
    memory: own ? `${blur(own)} people keep useful AI chats in accounts the company may not own. When they leave, the chats leave too.` : 'AI chats stay in accounts the company owns.',
    fit: status.fit === 'care' ? 'Most people depend on one AI tool. If it changes its price or rules, you’re stuck with it.' : `Your team already works with ${tools.length} tools, so nothing ties you to one.`,
    gateway: sensitive ? `${blur(sensitive)} people have put company information into AI tools, with nothing censored on the way out.` : 'Nobody has put company information into an AI tool.',
    connect: plugged ? `${blur(plugged)} people have let AI tools into email, files, calendars or customer records.` : 'No AI tool can open your systems yet.',
  };

  return {
    n, toolCount: tools.length, own: blur(own), plugged: blur(plugged), total, also, status, why, match,
    known: founder && founder.rules.map((r, i) => blur(count((p) => p.cards[i] === r))),
    ahead: !!founder && (tools.length > founder.tools || own > founder.own),
    byJob: byJob.map(({name, hours, how}) => ({name, hours, how})),
    worst: founder && blur(count((p) => p.data.includes(founder.worst))),
    teams: [...g.shown, ...(g.rest ? [g.rest] : [])].map((t) => ({name: t.name, n: t.people.length, hours: hoursOf(t.people)})),
    heard: g.shown.map((t) => ({
      name: t.name, n: t.people.length,
      facts: roleQuestions[t.ids[0]].map(([, , , say], i) => [t.people.filter((p) => p.role3[i] === 0).length, say]).filter(([k]) => k).map(([k, say]) => [few(k, t.people.length), say]),
    })),
  };
}
