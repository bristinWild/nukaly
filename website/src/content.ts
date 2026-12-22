/** Every word on the page that is likely to change. */
export const links = {
  // Paste a calendar link here (Cal.com, Calendly). Until then, "Book a call" goes to the free diagnosis section.
  booking: '#diagnosis',
  // Receives {name, email, website, title} as JSON and answers {next}, the page to open, or {error}.
  // Empty means it is not built yet: the form then shows an example link and says so.
  assessmentEndpoint: import.meta.env.VITE_ASSESSMENT_ENDPOINT ?? '',
};

export const layers = [
  {
    id: 'memory', name: 'Memory', short: 'What the AI remembers, and who may ask.',
    usual: 'Chats and documents pile up on a vendor’s servers.',
    ours: 'They stay in an encrypted store you own. Each person can only ask about work they’re allowed to see.',
  },
  {
    id: 'model fit', name: 'Model Fit', short: 'The best AI model for each job, tested first.',
    usual: 'You’re tied to one closed model, whatever the job.',
    ours: 'We test open-source models on your real work and pick the best fit. You can switch whenever you like.',
  },
  {
    id: 'gateway', name: 'Gateway', short: 'Runs the AI, and censors what goes out.',
    usual: 'Every question passes through someone else’s computers.',
    ours: 'The AI runs on your own hardware or private cloud. If you allow an outside model, personal details are censored before anything leaves, and every request is logged.',
  },
  {
    id: 'connect', name: 'Connect', short: 'Plugs into your tools. Opens only what you allow.',
    usual: 'Plugins get wide access to email, files and customer records.',
    ours: 'Each connection gets only the access it needs. Risky actions wait for a person to approve them.',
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
  ['Plan', 'We agree on the first job to hand over, and on who may see what.'],
  ['Set up', 'We build it on your systems and test it with your team.'],
  ['Look after', 'We keep it updated. A watchdog inside your own systems checks the logs and alerts you, not us, if something looks like a leak.'],
];

export const questions = [
  ['Do we need to buy new hardware?', 'Often not. A recent Apple Silicon Mac can serve a small team. Bigger teams usually need a stronger server or a private cloud, and we’ll tell you which before you spend anything.'],
  ['Does our data ever go outside?', 'Only if you decide it should. Some companies want an outside model for a few hard tasks. In that case personal details are removed first and every request is logged, so you can see exactly what was sent.'],
  ['Can you promise there will never be a leak?', 'No, and be careful with anyone who does. What we promise is control: you own the system, you set the limits and you can see everything it did.'],
  ['Is this a subscription product?', 'No. We’re a service. We build the setup with you and it belongs to you. Monthly care is there if you want us to keep looking after it.'],
];

export const diagnosis = [
  ['Create your link', 'Tell us who you are and where to send the diagnosis.'],
  ['Share it with your team', 'Post it in Slack, Teams or any company chat. Everyone fills it in on their own.'],
  ['Get the diagnosis', 'Within 24 hours of everyone finishing, it’s in your inbox.'],
];
