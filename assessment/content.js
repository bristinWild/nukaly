/**
 * Every question, answer, card and piece of advice in the assessment.
 * Change the words here and the pages follow. Keep the short ids (like 'crm') as they are.
 */
export const roles = [
  ['lead', 'Leadership', 'Running the company or a team'],
  ['tech', 'Tech and product', 'Building, designing, fixing'],
  ['sales', 'Sales and marketing', 'Finding and winning customers'],
  ['support', 'Customer support', 'Helping customers'],
  ['ops', 'Finance, HR and operations', 'Keeping things running'],
  ['legal', 'Legal and client work', 'Advising clients, contracts'],
  ['other', 'Something else', 'Tell us what it is'],
];

export const tools = ['ChatGPT', 'Microsoft Copilot', 'Google Gemini', 'Claude', 'Perplexity', 'Grammarly', 'GitHub Copilot', 'Cursor', 'Notion AI', 'An AI note-taker', 'Canva AI', 'Midjourney', 'DeepL'];

/** The box behind every "Something else": [what the box asks for, an example]. People can add as many as they like. */
export const adders = {
  role: ['Your kind of work', 'For example, warehouse'],
  tool: ['Name of the tool', 'For example, Otter'],
  data: ['Kind of information', 'For example, product plans'],
  plug: ['What it can open', 'For example, our website'],
  job: ['Name of the job', 'For example, ordering supplies'],
};

export const kinds = [
  ['customer', 'Customer details', 'Names, emails, messages'],
  ['contracts', 'Contracts', 'Or other signed papers'],
  ['code', 'Code', 'Or technical files'],
  ['money', 'Money matters', 'Sales, costs, bank details'],
  ['staff', 'Staff records', 'Pay, reviews, leave'],
];

export const plugs = [
  ['email', 'My email'], ['files', 'Company files'], ['calendar', 'My calendar'],
  ['crm', 'Customer records'], ['chat', 'Team chat'],
];

/** Every busywork job. `roles` says who sees it; empty means everyone. */
export const jobs = {
  notes: ['Writing up calls and meetings', []],
  email: ['Sorting and answering email', []],
  search: ['Hunting for files and answers', []],
  reports: ['Putting reports together', ['lead', 'ops', 'other']],
  chasing: ['Chasing people for updates', ['lead', 'other']],
  board: ['Board and investor updates', ['lead']],
  review: ['Checking other people’s code', ['tech']],
  docs: ['Writing documentation', ['tech']],
  bugs: ['Sorting bug reports', ['tech']],
  tests: ['Writing tests', ['tech']],
  crm: ['Updating customer records', ['sales', 'support']],
  proposals: ['Writing proposals', ['sales', 'legal']],
  drafts: ['First drafts of posts and emails', ['sales', 'other']],
  security: ['Filling in security questionnaires', ['sales', 'tech']],
  repeat: ['Answering the same customer questions', ['support']],
  tickets: ['Sorting support tickets', ['support']],
  articles: ['Writing help articles', ['support']],
  invoices: ['Handling invoices', ['ops']],
  entry: ['Retyping data between systems', ['ops', 'other']],
  scheduling: ['Scheduling interviews and meetings', ['ops']],
  policy: ['Answering policy questions', ['ops']],
  firstpass: ['First read of long documents', ['legal']],
  past: ['Finding past work to reuse', ['legal']],
  time: ['Filling in time records', ['legal']],
};

export const hows = [['ai', 'AI does it'], ['draft', 'AI drafts, I approve'], ['keep', 'Keep it human']];

/** The founder's six cards. The team then guesses what the founder said. */
export const answers = [['fine', 'Fine'], ['ask', 'Ask first'], ['no', 'Not fine']];
export const cards = [
  {text: 'You paste a customer’s angry email into ChatGPT to write a calmer reply.'},
  {text: 'You use AI to write the first draft of a job advert.'},
  {text: 'An AI note-taker joins a call with a client. Nobody mentions it.'},
  {text: 'You upload a signed contract so AI can explain one clause.'},
  {text: 'You let an AI assistant read your whole inbox so it can sort it.'},
  {text: 'You put last month’s sales numbers into an AI tool to make a chart.'},
];

/** The rule sheet. The first six match the six cards above, in order. The last four are ones we add. */
export const rules = [
  {rule: 'Pasting customer messages into a public AI tool', why: 'Customers gave their details to us, not to an AI company.', safe: 'swap names, emails and order numbers for plain words first.'},
  {rule: 'Using AI for first drafts with nothing private in them', why: 'It gets you past the blank page, and nothing private goes in.', safe: 'check the facts and make it sound like us before it goes out.'},
  {rule: 'Using an AI note-taker without telling the other side', why: 'People should know who is listening. In many places the law says so too.', safe: 'say it at the start of the call and offer to switch it off.'},
  {rule: 'Uploading contracts to a public AI tool', why: 'Contracts often promise to keep what’s in them secret.', safe: 'copy only the clause, with names and amounts taken out.'},
  {rule: 'Giving an AI tool access to a whole inbox', why: 'An inbox holds other people’s secrets as well as yours.', safe: 'start with one folder, and let it read but not send.'},
  {rule: 'Putting sales or money figures into a public AI tool', why: 'Numbers can tell our story before we’re ready to.', safe: 'build the chart with made-up numbers, then add the real ones yourself.'},
  {rule: 'Letting AI see our code', why: 'Code and error logs can hide passwords, keys and customer details.', safe: 'use the company’s account, and take those out first.'},
  {rule: 'Putting staff details into an AI tool', why: 'Pay, health and reviews are some of the most private things we hold.', safe: 'describe the situation without the person.'},
  {rule: 'Letting AI send things nobody has read', why: 'AI can be wrong and still sound sure.', safe: 'let it draft. A person presses send.'},
  {rule: 'Letting AI decide about someone’s job or pay', why: 'A choice like that needs a person who can explain it.', safe: 'use AI to sort the information. A person decides.'},
];
/** The button that opens the booking link, on the founder's rule sheet and on the diagnosis. */
export const bookCall = 'Book a call to discuss your company’s private agent setup';
/** Our suggested answers, used until the founder gives theirs. */
export const startRules = ['no', 'fine', 'no', 'no', 'ask', 'ask', 'ask', 'no', 'no', 'no'];
export const beforePaste = ['Could it point to a real person?', 'Is it secret, signed or about money?', 'Would a customer be upset to see it there?'];
export const slip = ['Tell {who} the same day. Nobody gets in trouble for saying so.', 'Delete the chat, and note what went in.', 'Change any password or key that was in it.'];

/** Three questions per kind of work: [id, question, options, how the diagnosis says it]. The first option is the one counted. */
export const roleQuestions = {
  lead: [
    ['l1', 'Has a customer asked how you use AI?', ['Yes', 'Not yet', 'I don’t know'], 'have had a customer ask how you use AI'],
    ['l2', 'Who says yes to a new AI tool today?', ['Nobody, people just start', 'Me or another leader', 'IT or a tech lead'], 'say nobody approves new AI tools'],
    ['l3', 'What do decisions wait for most?', ['Someone pulling the numbers together', 'Someone’s approval', 'They don’t wait'], 'say decisions wait for someone to pull numbers together'],
  ],
  tech: [
    ['t1', 'Does an AI helper see your code?', ['Yes, on my own account', 'Yes, on a company account', 'No'], 'let AI see company code from their own account'],
    ['t2', 'Has a password or key ever ended up in a prompt?', ['Yes, or probably', 'No', 'I don’t know'], 'think a password or key has ended up in a prompt'],
    ['t3', 'Could you switch AI models within a week?', ['No, we’re tied in', 'Yes', 'I don’t know'], 'say you’re tied to one AI model'],
  ],
  sales: [
    ['s1', 'Does an AI tool join your customer calls?', ['Yes, and we don’t always say so', 'Yes, and we tell people', 'No'], 'use AI on customer calls without always saying so'],
    ['s2', 'Have you put a customer list into an AI tool?', ['Yes', 'No', 'I don’t remember'], 'have put a customer list into an AI tool'],
    ['s3', 'Can AI send anything before you’ve read it?', ['Yes', 'No', 'I don’t know'], 'have AI that can send things nobody has read'],
  ],
  support: [
    ['c1', 'How much of your day is the same few questions?', ['More than half', 'Some of it', 'Hardly any'], 'spend more than half the day on the same few questions'],
    ['c2', 'When AI helps with a reply, what goes in?', ['The customer’s whole message', 'A version with names removed', 'I don’t use AI for replies'], 'paste the customer’s whole message into AI'],
    ['c3', 'Where do you find the right answer?', ['I ask a colleague', 'Our help articles', 'Old tickets'], 'ask a colleague because the answer isn’t written down'],
  ],
  ops: [
    ['o1', 'Has pay, bank or staff information gone into an AI tool?', ['Yes', 'No', 'I don’t know'], 'have put pay, bank or staff information into AI'],
    ['o2', 'Do you retype things from one system into another?', ['Every day', 'Now and then', 'Never'], 'retype between systems every day'],
    ['o3', 'What hurts most when it goes wrong?', ['A payment', 'A staff matter', 'A missed date'], 'worry most about a wrong payment'],
  ],
  legal: [
    ['g1', 'Do client contracts say anything about AI?', ['Yes, or I think so', 'No', 'I don’t know'], 'think client contracts already mention AI'],
    ['g2', 'Has client material gone into a public AI tool?', ['Yes', 'No', 'I’m not sure'], 'have put client material into a public AI tool'],
    ['g3', 'How long does it take to find a good past example?', ['More than half an hour', 'A few minutes', 'I start from scratch'], 'spend over half an hour finding past work'],
  ],
  other: [
    ['x1', 'If you had a question about AI at work, who would you ask?', ['Nobody', 'A colleague', 'My manager'], 'have nobody to ask about AI'],
    ['x2', 'Would you use AI more if the rules were clear?', ['Yes', 'No', 'I already do'], 'would use AI more if the rules were clear'],
    ['x3', 'Has AI ever given you a wrong answer you nearly used?', ['Yes', 'No', 'I couldn’t tell'], 'nearly used a wrong answer from AI'],
  ],
};

export const types = {
  craft: ['The Craftsperson', 'You like your own hands on the work, and you know which parts deserve them.'],
  explorer: ['The Explorer', 'You try everything first. Half the useful tools in the building probably came in with you.'],
  gate: ['The Gatekeeper', 'You use AI, and you think about what goes in before it does.'],
  drafter: ['The Drafter', 'AI starts it and you finish it. You keep the last word.'],
};

export const tips = {
  customer: 'Before you paste a customer’s message, swap their name for “the customer”. The reply comes out just as good, and nothing private leaves.',
  plugged: 'Look at what your AI tools can open. Most let you switch off email or files in the settings and still do the job.',
  own: 'If you use your own account, check its settings for a switch that stops your chats being used for training.',
  none: 'Start with something harmless, like turning your own rough notes into a tidy list. You’ll learn what AI is good at without any risk.',
  any: 'Ask AI to list what it isn’t sure about at the end of each answer. It’s a quick way to spot what needs checking.',
};

export const layers = [
  ['memory', 'Memory', 'What the AI remembers'],
  ['fit', 'Model Fit', 'Which AI does the job'],
  ['gateway', 'Gateway', 'Where it runs, and what goes out'],
  ['connect', 'Connect', 'What it can open'],
];

/** Example company for this preview. Used until someone plays the founder's part. */
export const exampleFounder = {people: 24, tools: 3, own: 2, hours: 20, worst: 'customer', rules: ['no', 'fine', 'no', 'no', 'ask', 'ask']};

/** 18 invented people. role | tools (* = own account) | data | plugged in | job hours how | role answers | card guesses */
export const sampleTeam = `
lead|ChatGPT*,Google Gemini|money|calendar|reports 2 draft,chasing 2 ai,email 2 keep|0,0,0|ask,fine,no,no,fine,fine
ops|ChatGPT|money||entry 3 ai,invoices 2 draft,policy 1 keep|1,0,0|no,fine,no,no,ask,no
tech|GitHub Copilot,Claude*|code|files|docs 2 draft,tests 2 ai,review 2 keep|0,2,1|ask,fine,ask,no,fine,ask
tech|Cursor*,ChatGPT*|code||tests 2 ai,bugs 1 ai,docs 1 draft|0,0,1|fine,fine,no,ask,fine,fine
tech|GitHub Copilot|code||review 2 keep,docs 1 draft,security 2 draft|1,1,1|no,fine,no,no,no,ask
tech|Claude*|||bugs 2 ai,docs 2 draft,notes 1 ai|2,1,2|ask,ask,ask,ask,ask,ask
tech|ChatGPT*,Cursor*|code||tests 1 ai,review 3 keep,search 1 ai|0,0,1|fine,fine,ask,ask,fine,fine
tech|Canva AI,Google Gemini|||docs 1 draft,notes 1 ai,security 2 draft|2,1,2|no,fine,no,ask,ask,fine
sales|ChatGPT*,An AI note-taker*|customer|calendar,email|crm 3 ai,notes 2 ai,proposals 2 draft|0,0,1|fine,fine,fine,no,fine,fine
sales|ChatGPT*|customer,money||crm 2 ai,notes 2 ai,drafts 2 draft|0,0,1|fine,fine,ask,ask,fine,fine
sales|Google Gemini,Canva AI|||drafts 2 draft,security 3 draft,email 2 keep|2,1,1|ask,fine,no,no,ask,ask
sales|Perplexity*,ChatGPT*|customer|email|crm 3 ai,proposals 3 keep,notes 2 ai|1,1,1|fine,fine,ask,no,fine,ask
sales||||crm 2 ai,proposals 2 keep,security 2 draft|2,1,1|no,ask,no,no,no,no
support|ChatGPT*|customer||repeat 5 draft,tickets 2 ai,search 1 ai|0,0,0|fine,fine,ask,no,ask,fine
support|ChatGPT*,DeepL*|customer||repeat 4 draft,crm 2 ai,articles 1 keep|0,0,0|fine,fine,no,ask,fine,ask
support|DeepL*|customer||repeat 5 draft,tickets 1 ai,search 1 ai|1,0,1|ask,fine,no,no,ask,ask
support|Google Gemini|||repeat 3 draft,articles 1 draft,email 2 keep|1,1,2|no,fine,no,no,no,fine
support||||repeat 4 draft,tickets 2 ai,crm 1 ai|0,2,0|no,ask,no,no,ask,no`;
