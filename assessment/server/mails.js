/** The three emails. Change the words here. */
import {esc, headline} from '../report.js';

const shell = (body) => `<!doctype html><html lang="en"><body style="margin:0;background:#d0d1cb;padding:28px 14px;font:16px/1.5 'Helvetica Neue',Arial,sans-serif;color:#1c1c1a"><div style="max-width:560px;margin:0 auto;background:#fbfbf9;padding:32px 28px">${body}<p style="margin:32px 0 0;border-top:1px solid #a3a49d;padding-top:16px;font-size:14px;color:#52534c">Nukaly. Private automation. Under your roof.<br>Need help? <a href="mailto:support@getnukaly.com" style="color:#52534c">support@getnukaly.com</a></p></div></body></html>`;
const h = (t) => `<h1 style="margin:0 0 14px;font-size:27px;line-height:1.15;font-weight:500">${esc(t)}</h1>`;
const p = (t) => `<p style="margin:0 0 16px">${esc(t)}</p>`;
const button = (link, t) => `<p style="margin:24px 0"><a href="${esc(link)}" style="display:inline-block;background:#1c1c1a;color:#fbfbf9;padding:14px 20px;text-decoration:none">${esc(t)}</a></p>`;

/** To the founder, right after the form: the way back to their page. */
export function welcome({company, link}) {
  const a = 'Your team link is ready', b = `Your page for ${company} has the link to share with your team, shows how many people have finished, and holds your free AI rule sheet.`, c = 'Keep this email. The page is private to you.', d = 'If this wasn’t you, ignore this email and nothing will happen.';
  return {subject: a, text: `${a}\n\n${b}\n\n${link}\n\n${c}\n\n${d}`, html: shell(h(a) + p(b) + button(link, 'Open my page') + p(c) + p(d))};
}

/** To Nukaly, when a round closes. */
export function review({c, link, auto}) {
  const a = `Check the diagnosis for ${c.website}`, b = `${c.done} people answered. Asked for by ${c.name}, ${c.title} (${c.email}).${c.email.endsWith(`@${c.website}`) || c.email.endsWith(`.${c.website}`) ? '' : ' Their email isn’t from that company’s website, so take a second look.'}`, d = `It goes to them by itself ${auto} hours after the round closed, unless you hold it.`;
  return {subject: a, text: `${a}\n\n${b}\n\n${link}\n\n${d}`, html: shell(h(a) + p(b) + button(link, 'Read it and send') + p(d))};
}

/** To the founder when the diagnosis is ready: short, with one link to the report. */
export function diagnosis({c, d, link}) {
  const [one, two] = headline(d), a = `${one} ${two}`, b = `${c.done} people at ${c.website} answered. Your diagnosis shows where your data goes, which jobs to hand over first and what to do this week. Your AI rule sheet is there too, ready to share.`, e = 'The report stays online for 90 days. Reply to this email if you’d like to talk it through.';
  return {subject: `Your AI diagnosis for ${c.website} is ready`, text: `${a}\n\n${b}\n\n${link}\n\n${e}`, html: shell(h(a) + p(b) + button(link, 'View my diagnosis') + p(e))};
}
