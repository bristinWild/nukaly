import {useState, type FormEvent} from 'react';
import {Button} from '@astryxdesign/core/Button';
import {Dialog, DialogHeader} from '@astryxdesign/core/Dialog';
import {FormLayout} from '@astryxdesign/core/FormLayout';
import {Link} from '@astryxdesign/core/Link';
import {Text} from '@astryxdesign/core/Text';
import {TextInput} from '@astryxdesign/core/TextInput';
import {contact, links} from './content';

type Field = 'name' | 'email' | 'website' | 'title';
const EMPTY: Record<Field, string> = {name: '', email: '', website: '', title: ''};

/** "https://www.acme.com/about" → "acme.com"; empty when it is not a website. */
function domain(website: string) {
  const host = website.trim().toLowerCase().replace(/^https?:\/\//, '').replace(/^www\./, '').split(/[/?#]/)[0];
  return /^[a-z0-9-]+(\.[a-z0-9-]+)+$/.test(host) ? host : '';
}

const CHECKS: Record<Field, (v: string) => string> = {
  name: (v) => (v.trim() ? '' : 'Please add your name.'),
  email: (v) => (/^\S+@\S+\.\S+$/.test(v.trim()) ? '' : 'Please add the email that should get the diagnosis.'),
  website: (v) => (domain(v) ? '' : 'Please add your company’s website, like acme.com.'),
  title: (v) => (v.trim() ? '' : 'Please add your job title.'),
};

const FAILED = 'We couldn’t start your diagnosis. Your details are still here, so please try again.';

/** Only follow an answer that stays on the assessment server. */
function sameServer(next: unknown): next is string {
  try { return new URL(next as string).origin === new URL(links.assessmentEndpoint, location.href).origin; } catch { return false; }
}

type Props = {isOpen: boolean; onOpenChange: (open: boolean) => void};

export function Diagnosis({isOpen, onOpenChange}: Props) {
  const [values, setValues] = useState(EMPTY);
  const [tried, setTried] = useState(false);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState('');
  const [link, setLink] = useState('');
  const preview = !links.assessmentEndpoint;

  const field = (key: Field) => {
    const message = tried ? CHECKS[key](values[key]) : '';
    return {
      value: values[key], size: 'lg' as const, isRequired: true,
      onChange: (v: string) => setValues((old) => ({...old, [key]: v})),
      status: message ? {type: 'error' as const, message} : undefined,
    };
  };

  async function generate(e: FormEvent) {
    e.preventDefault();
    setTried(true);
    setNote('');
    if ((Object.keys(CHECKS) as Field[]).some((key) => CHECKS[key](values[key]))) return;
    // Not connected yet: show what the last step will look like, and say so.
    if (preview) { setLink(`https://example.com/assessment/${domain(values.website).split('.')[0]}`); return; }
    setBusy(true);
    try {
      const res = await fetch(links.assessmentEndpoint, {
        method: 'POST', headers: {'Content-Type': 'application/json', Accept: 'application/json'},
        body: JSON.stringify({...values, website: domain(values.website)}),
      });
      const answer = await res.json();
      // The founder's private page opens in this tab, with the team link on it.
      if (res.ok && sameServer(answer.next)) { location.assign(answer.next); return; }
      setNote(typeof answer.error === 'string' && !res.ok ? answer.error : FAILED);
    } catch { setNote(FAILED); }
    setBusy(false);
  }

  // The website is online before the assessment is: say so before anyone types their details.
  if (preview && import.meta.env.PROD) return (
    <Dialog isOpen={isOpen} onOpenChange={onOpenChange} purpose="info" width={520} maxHeight="92dvh" padding={6} className="diagnosis">
      <div className="diagnosis-body">
        <DialogHeader title="The free diagnosis opens soon" onOpenChange={onOpenChange} subtitle="We’re doing the last checks." />
        <Text as="p" display="block" color="secondary">Would you like to be one of the first? Send us a short email with your company’s name, and we’ll write back when it opens.</Text>
        <div className="actions"><Button variant="primary" label={`Email ${contact}`} href={`mailto:${contact}?subject=Free%20AI%20diagnosis`} /></div>
      </div>
    </Dialog>
  );

  return (
    <Dialog isOpen={isOpen} onOpenChange={onOpenChange} purpose="form" width={520} maxHeight="92dvh" padding={6} className="diagnosis">
      {link ? (
        <div className="diagnosis-body">
          <DialogHeader title="Your link will appear here" onOpenChange={onOpenChange}
            subtitle="Share it in Slack, Teams or wherever your company talks. Each person fills it in on their own." />
          <TextInput label="Assessment link" value={link} isReadOnly size="lg" />
          <Text as="p" display="block" color="secondary">This is a preview. The assessment isn’t open yet, so this link is an example and your details weren’t saved.</Text>
          <div className="actions">
            <Button variant="primary" label="Copy link" onClick={() => setNote('This is only an example link, so there’s nothing to share yet.')} />
            <Button label="Edit details" onClick={() => { setLink(''); setNote(''); }} />
          </div>
          <Text as="p" display="block" role="status" className="form-note">{note}</Text>
        </div>
      ) : (
        <form className="diagnosis-body" onSubmit={generate} noValidate>
          <DialogHeader title="Get your free diagnosis" onOpenChange={onOpenChange}
            subtitle={preview ? 'Tell us who it’s for, and we’ll make one link for your whole team.' : 'Your team’s link is ready on the next page. We’ll email it to you too.'} />
          <FormLayout>
            <TextInput label="Your name" autoComplete="name" {...field('name')} />
            <TextInput label="Work email" type="email" autoComplete="email" description="We’ll send the diagnosis here." {...field('email')} />
            <TextInput label="Company website" inputMode="url" autoCapitalize="none" autoComplete="url" placeholder="acme.com" {...field('website')} />
            <TextInput label="Job title" autoComplete="organization-title" placeholder="For example, Founder" {...field('title')} />
          </FormLayout>
          <Button type="submit" variant="primary" label="Generate assessment link" isLoading={busy} />
          <Text as="p" display="block" color="secondary">
            We use your details only for this diagnosis. <Link href={links.privacy} color="primary" hasUnderline target="_blank">Read how we handle data</Link>
          </Text>
          <Text as="p" display="block" role="status" className="form-note">{note}</Text>
        </form>
      )}
    </Dialog>
  );
}
