/** The founder's diagnosis as a page. Used by the preview, the live site and your check before sending. */
import {bookCall, kinds, answers, cards, rules, layers} from './content.js';
import {door} from './sheet.js';

export const esc = (t) => String(t).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
export const hrs = (n) => `${n} ${n === 1 ? 'hour' : 'hours'} a week`;
export const headline = (d) => [d.ahead ? 'Your team is ahead of you on AI.' : d.match ? 'You know how your team uses AI.' : `Your team already uses ${d.toolCount} AI ${d.toolCount === 1 ? 'tool' : 'tools'}.`, d.total ? `They’d hand over ${d.total} hours of busywork a week.` : 'They’d rather keep their work in their own hands.'];

/** o: {note, company, print} */
export function reportHTML(d, F, o) {
  const top = d.byJob.slice(0, 5), max = top[0]?.hours, first = top[0], [one, two] = headline(d);
  const words = {fix: 'Fix first', care: 'Needs care', fine: 'Fine for now'}, of = (n) => `${n} <small>of ${d.n}</small>`;
  const row = (name, a, b) => `<dl class="gap${F ? '' : ' solo'}"><dt>${name}</dt>${F ? `<dd>${F[a]}</dd>` : ''}<dd>${b}</dd></dl>`;
  const word = (id) => answers.find((x) => x[0] === id)[1].toLowerCase();
  return `
  <section class="first"><h1 tabindex="-1">${one} <span>${two}</span></h1><p class="note">${o.note}</p></section>
  <section><h2>${F ? 'What you guessed, and what your team said' : 'What your team said'}</h2>
    ${F ? '<dl class="gap top"><dt></dt><dd>You guessed</dd><dd>Your team said</dd></dl>' : ''}
    ${row('AI tools in use', 'tools', d.toolCount)}
    ${row('People using a private account, or not sure whose it is', 'own', of(d.own))}
    ${row('Hours a week your team would hand over', 'hours', d.total)}
    ${F ? `<p class="shout">The leak you fear most is ${kinds.find(([id]) => id === F.worst)[1].toLowerCase()}. ${d.worst ? `${d.worst} of ${d.n} people have put that into an AI tool.` : 'Nobody has put that into an AI tool.'}</p>` : ''}</section>
  <section class="rules"><div><h2>${F ? `Your team knew ${d.match} of your ${cards.length} AI rules. <span>Give them the page that says it.</span>` : 'Your AI rule sheet is ready. <span>Give your team one page to follow.</span>'}</h2>
    <p class="lede">Your free AI rule sheet has ${F ? 'your own answers' : 'a safe starting point'}, the reason for each rule, a safer way to do it and who to ask. Edit it, share it, pin it up.</p>
    <div class="act"><button class="go" type="button" data-act="view" data-v="rules">Open my rule sheet</button></div></div>
    ${F ? `<ul class="known">${cards.map((_, i) => `<li>${door(F.rules[i])}<b>${rules[i].rule}</b><span>${d.known[i]} of ${d.n} knew it’s “${word(F.rules[i])}”</span></li>`).join('')}</ul>` : `<div class="doors">${answers.map(([id, n]) => `<div>${door(id)}<b>${n}</b></div>`).join('')}</div>`}</section>
  <section><h2>Where you stand on the four layers</h2><div class="two"><div id="slot"></div>
    <ul class="lay">${layers.map(([id, n, sub], i) => `<li><button type="button" data-act="layer" data-v="${i}" data-floor="${n.toLowerCase()}"><b>${n}</b><em data-s="${d.status[id]}">${words[d.status[id]]}</em><p>${sub}. ${d.why[id]}</p></button></li>`).join('')}</ul></div></section>
  <section><h2>The jobs worth handing over first</h2><div class="two"><div>${top.map((j) => `<div class="hbar"><b>${esc(j.name)}</b><span>${hrs(j.hours)}</span><i style="--w:${j.hours / max * 100}%"></i><small>${j.how}</small></div>`).join('') || '<p>No single job was picked by three or more people, so we can’t name one without pointing at someone.</p>'}
    <p class="note" style="margin-top:14px">Hours are what people told us, not something we measured. Jobs picked by one or two people aren’t shown.</p></div>
    <div class="heard"><div><h3>Hours by department</h3><ul>${d.teams.map((t) => `<li>${t.name}: ${t.hours} hours, from ${t.n} people</li>`).join('')}</ul></div>
    ${d.heard.map((t) => (t.facts.length ? `<div><h3>${t.name}</h3><ul>${t.facts.map(([n, say]) => `<li>${n} of ${t.n} ${say}</li>`).join('')}</ul></div>` : '')).join('')}
    ${d.also.length ? `<div><h3>Your team also named</h3><ul>${d.also.map((w) => `<li>${esc(w)}</li>`).join('')}</ul></div>` : ''}
    <p class="note" style="margin-top:20px">Departments with fewer than five answers are grouped together, so nobody can be picked out. Very small and very large counts are rounded for the same reason.</p></div></div></section>
  <section><h2>Your plan</h2><ol class="plan">
    <li><b>This week<small>Free</small></b><span>Share your AI rule sheet with everyone. ${F ? 'Start with the rules fewest people knew.' : ''}</span></li>
    <li><b>This month<small>Free or low cost</small></b><span>${d.own ? 'Give everyone a company AI account, so chats stop living in private ones.' : 'Keep AI use on company accounts.'}${d.plugged ? ' Ask everyone to disconnect AI tools from email and files unless the job needs it.' : ''}</span></li>
    ${first ? `<li><b>Next<small>With help</small></b><span>Set up a private AI for “${esc(first.name.charAt(0).toLowerCase() + first.name.slice(1))}”. It’s ${hrs(first.hours)}, and private details can be censored before anything goes out.</span></li>` : ''}
    <li><b>Don’t buy yet<small>Saves money</small></b><span>A specially trained model of your own. At your size, a good open-source model with your own files behind it will do more for less.</span></li></ol>
    <div class="act"><button class="go" type="button" data-act="book" data-v="1">${bookCall}</button>${o.print ? '<button type="button" data-act="print" data-v="all">Print or save the diagnosis</button>' : ''}<span class="say" role="status"></span></div></section>`;
}

const reviewLine = {waiting: 'Not sent yet.', held: 'On hold. It won’t go out until you send it.', sent: 'Sent to the founder.'};
/** What Nukaly sees above a diagnosis before it goes out. Offers only what can still be done. */
export function reviewBar({report, who, state, auto}) {
  const when = state === 'waiting' && auto ? `Goes out by itself at ${new Date(auto).toLocaleString([], {weekday: 'short', hour: '2-digit', minute: '2-digit'})} unless you hold it. ` : '';
  const send = '<button class="go" type="button" data-act="review" data-v="send">Send to the founder</button>', hold = '<button type="button" data-act="review" data-v="hold">Hold it</button>';
  return `<p><b>${esc(report.company)}</b>. ${esc(who)}. ${when}<span id="check" role="status">${reviewLine[state]}</span></p>`
    + (state === 'sent' ? '' : `<div class="act">${send}${state === 'waiting' ? hold : ''}<span class="say" role="status"></span></div>`);
}
