/** The AI rule sheet: a free one-page set of AI rules a founder can edit, share and print. Words live in content.js. */
import {agentsHTML} from './agents.js';
import {bookCall, answers, rules, tools as knownTools, beforePaste, slip, startRules} from './content.js';

const esc = (t) => String(t).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
/** The brand's doorway: open with your data in view, ajar, or shut. */
export const door = (kind) => `<svg class="door" viewBox="0 0 50 50" aria-hidden="true"><path class="wall" d="M9 45V5H29A12 12 0 0 1 41 17V45"/>${{
  fine: '<path class="bit" d="M19 29H31V41H19Z"/><path class="leaf" d="M9 5L3 9V49L9 45"/>',
  ask: '<path class="bit" d="M22 29H34V41H22Z"/><path class="leaf" d="M9 5L25 10V49L9 45Z"/><path d="M21 28V32"/>',
  no: '<path class="shut" d="M12.5 45V8.5H29A8.5 8.5 0 0 1 37.5 17V45Z"/><path class="knob" d="M32 26V31"/>',
}[kind]}<path d="M1 45H49"/></svg>`;

/** A new sheet from the founder's six answers. Without them it starts from Nukaly's suggestions. */
export const freshSheet = (company, six) => ({company, ask: '', tools: [], rules: rules.map((_, i) => six?.[i] || startRules[i])});
const grouped = (sheet) => answers.map(([id, n]) => [id, n, rules.filter((_, i) => sheet.rules[i] === id)]).filter(([, , l]) => l.length);
const who = (sheet) => sheet.ask || 'the person who sent you this';

export function sheetHTML(sheet, date = '') {
  return `<article class="paper" id="sheet"><header><h1 tabindex="-1">How we use AI${sheet.company ? ` at ${esc(sheet.company)}` : ''}</h1><p>Use AI. Keep what’s private in the building.</p></header>
  ${grouped(sheet).map(([id, n, list]) => `<section class="band">${door(id)}<h2>${n}</h2><ul>${list.map((r) => `<li><b>${r.rule}</b><span>${r.why}</span><span><i>Safer way:</i> ${r.safe}</span></li>`).join('')}</ul></section>`).join('')}
  <div class="trio"><section><h2>Before you put anything into an AI tool</h2><ol>${beforePaste.map((q) => `<li>${q}</li>`).join('')}</ol><p>If any answer is yes, take that part out or ask first.</p></section>
  <section><h2>${sheet.tools.length ? 'Tools we use' : 'Not sure?'}</h2>${sheet.tools.length ? `<p>${sheet.tools.map(esc).join(', ')}. On the company’s account, not your own.</p>` : ''}<p>${sheet.tools.length ? 'Not sure if something is OK to share with AI? Ask' : 'Before you share something with AI, ask'} ${esc(who(sheet))} first. Nobody minds a question.</p></section>
  <section><h2>If something slips</h2><ol>${slip.map((q) => `<li>${q.replace('{who}', esc(who(sheet)))}</li>`).join('')}</ol></section></div>
  <footer><span>${date ? `Updated ${esc(date)}. ` : ''}A starting point, not legal advice.</span><span>Made free with Nukaly</span></footer></article>`;
}

/** The short version for Slack or Teams. */
export const sheetText = (sheet, link = '') => [`How we use AI${sheet.company ? ` at ${sheet.company}` : ''}`, ...grouped(sheet).map(([, n, list]) => `${n}\n${list.map((r) => `• ${r.rule}. Safer way: ${r.safe}`).join('\n')}`),
  ...(sheet.tools.length ? [`Tools we use: ${sheet.tools.join(', ')}`] : []), `Not sure if something is OK to share with AI? Ask ${who(sheet)} first.`, ...(link ? [`See the full page and add the rules to your own AI: ${link}`] : [])].join('\n\n');

export function editorHTML(sheet, o) {
  const row = (r, i) => `<fieldset class="set"><legend>${r.rule}</legend><div class="seg">${[...answers, ...(i > 5 ? [['', 'Leave out']] : [])].map(([id, n]) => `<button type="button" id="sr-${i}-${id}" data-act="srule" data-v="${i}:${id}" aria-pressed="${sheet.rules[i] === id}">${n}</button>`).join('')}</div></fieldset>`;
  const list = [...knownTools, ...sheet.tools.filter((t) => !knownTools.includes(t))];
  return `<div class="edit"><h1 tabindex="-1">Your AI rule sheet. <span>One page your whole team can follow.</span></h1><p class="lede">${o.lede}</p>
  <div class="act"><button class="go" type="button" data-act="sheettext" data-v="1">Copy for team chat</button>${o.link ? '<button type="button" data-act="sheetlink" data-v="1">Copy link</button>' : ''}${o.print ? '<button type="button" data-act="print" data-v="sheet">Print it</button>' : ''}<span class="say" role="status"></span></div>
  <h2>Make it yours</h2>
  <label for="se-company">Company name</label><input type="text" id="se-company" data-sheet="company" maxlength="60" autocomplete="organization" value="${esc(sheet.company)}">
  <label for="se-ask">Who should people ask?</label><input type="text" id="se-ask" data-sheet="ask" maxlength="60" autocomplete="off" placeholder="For example, Priya in operations" value="${esc(sheet.ask)}">
  <details ${o.open.has('tools') ? 'open' : ''} data-fold="tools"><summary>Which AI tools are approved?</summary><div class="chips">${list.map((t) => `<button type="button" id="st-${esc(t)}" data-act="stool" data-v="${esc(t)}" aria-pressed="${sheet.tools.includes(t)}">${esc(t)}</button>`).join('')}</div>
    <div class="more"><label for="se-tool">Something else</label><input type="text" id="se-tool" maxlength="40" autocomplete="off"><button type="button" data-act="stooladd" data-v="1">Add</button></div></details>
  <details ${o.open.has('six') ? 'open' : ''} data-fold="six"><summary>Change your six rules</summary>${rules.slice(0, 6).map(row).join('')}</details>
  <details ${o.open.has('extra') ? 'open' : ''} data-fold="extra"><summary>Change the four rules we added</summary>${rules.slice(6).map((r, i) => row(r, i + 6)).join('')}</details>
  ${agentsHTML(o.open.has('agents'))}
  <div class="act"><button class="go" type="button" data-act="book" data-v="1">${bookCall}</button><span class="say" role="status"></span></div></div>`;
}
