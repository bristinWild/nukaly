/** Every word on the page that is likely to change. */
export const links = {
  // Paste a calendar link here (Cal.com, Calendly). Until then, "Book a call" goes to the free diagnosis section.
  booking: '#diagnosis',
  // Receives {name, email, website, title} as JSON and answers {next}, the page to open, or {error}.
  // The built website uses the real address. Set VITE_ASSESSMENT_ENDPOINT to change it.
  // Empty means not connected: the form then shows an example link and says so.
  assessmentEndpoint: import.meta.env.VITE_ASSESSMENT_ENDPOINT ?? (import.meta.env.PROD ? 'https://check.getnukaly.com/api/start' : ''),
  privacy: './privacy.html',
};

export const contacts = [
  ['General questions', 'hello@getnukaly.com'],
  ['Help with your diagnosis', 'support@getnukaly.com'],
  ['Write to the founder', 'bristin@getnukaly.com'],
];

export const layers = [
  {
    id: 'memory', name: 'Memory', short: 'What the AI remembers, and who may ask.',
    usual: 'Chats and documents pile up on a vendor’s servers.',
    ours: 'They stay in an encrypted store you own. Each person can only ask about work they’re allowed to see.',
  },
  {
    id: 'model fit', name: 'Model Fit', short: 'The best AI model for each job, tested first.',
    usual: 'You’re tied to one closed model, whatever the job.',
    ours: 'We help you test open-source models on your real work and pick the best fit. You’re free to switch later.',
  },
  {
    id: 'gateway', name: 'Gateway', short: 'Runs the AI, and censors what goes out.',
    usual: 'Every question passes through someone else’s computers.',
    ours: 'The AI runs on your own hardware or private cloud. If you allow an outside model, we set up a check that removes personal details first and keeps a log.',
  },
  {
    id: 'connect', name: 'Connect', short: 'Plugs into your tools. Opens only what you allow.',
    usual: 'Plugins get wide access to email, files and customer records.',
    ours: 'We give each connection only the access it needs. Risky actions can wait for a person to approve them.',
  },
];

/** One job per layer, so the list never reads as memory alone. */
export const jobs = [
  ['Memory', 'Answer questions', 'from your own files, for the people allowed to ask.'],
  ['Model Fit', 'Take on specialist work', 'with a model tested on your own documents, tickets or code.'],
  ['Gateway', 'Handle sensitive work', 'on your own machines, with private details censored if anything goes out.'],
  ['Connect', 'Get things done in your tools', 'like sorting the inbox or updating a customer record, once you approve.'],
];

export const choices = [
  ['Ban it', 'Your team falls behind, or uses it anyway without telling you.'],
  ['Allow anything', 'Company and customer data ends up on servers you don’t control.'],
  ['Own it', 'Your team gets the help, and the data stays on your side.'],
];

export const people = [
  {who: 'CEO', marketing: true, design: true, tech: true},
  {who: 'Marketing lead', marketing: true, design: true, tech: false},
  {who: 'Developer', marketing: false, design: false, tech: true},
];

export const steps = [
  ['Diagnose', 'Your team fills in a short assessment, and we map which AI tools they use and where the data goes. This part is free.'],
  ['Plan', 'You get the diagnosis and book a call if you want to go further. We agree on the first job to hand over, and on who may see what.'],
  ['Set up', 'We build it on your systems and test it with your team.'],
  ['Hand over', 'It belongs to you, and we show your team how to run it. If you’d like us to keep looking after it, we agree on that separately.'],
];

export const questions = [
  ['Do we need to buy new hardware?', 'Often not. A recent Apple Silicon Mac can serve a small team. Bigger teams usually need a stronger server or a private cloud, and we’ll tell you which before you spend anything.'],
  ['Does our data ever go outside?', 'Only if you decide it should. Some companies want an outside model for a few hard tasks. In that case we set it up to remove personal details first and keep a log, so you can check what was sent.'],
  ['Can you promise there will never be a leak?', 'No, and be careful with anyone who does. What we promise is control: you own the system, you set the limits and you can see everything it did.'],
  ['Is this a subscription product?', 'No. We’re a service. We build the setup with you and it belongs to you.'],
  ['How big does our team need to be?', 'At least five people need to answer the diagnosis. With fewer, someone’s answers could be guessed, so we don’t make a report.'],
];

export const diagnosis = [
  ['Create your link', 'Tell us who you are and where to send the diagnosis.'],
  ['Share it with your team', 'Post it in Slack, Teams or any company chat. Everyone fills it in on their own, and at least five people need to answer.'],
  ['Get the diagnosis', 'Within 24 hours of your team finishing, it’s in your inbox.'],
];
