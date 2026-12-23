import {Button} from '@astryxdesign/core/Button';
import {Heading} from '@astryxdesign/core/Heading';
import {Link} from '@astryxdesign/core/Link';
import {Section} from '@astryxdesign/core/Section';
import {Text} from '@astryxdesign/core/Text';
import {Footer} from './Footer';
import {Logo} from './Logo';
import {contact} from './content';
import {mount} from './mount';

/** Keep this in step with assessment/server/README.md, "What is kept, and for how long". */
const parts: [string, string[]][] = [
  ['If you ask for a diagnosis', [
    'We keep your name, work email, company website and job title, so we can make your link and send you the report.',
    'We can read the report, and usually check it before it goes out.',
    'Your details and the report are deleted 90 days after your team’s round closes. A round that never closes is deleted 60 days after it was started.',
    'Your AI rule sheet stays for a year after its last edit, so a link you shared keeps working.',
    'If you write to us, your email stays in our inbox until you ask us to delete it.',
  ]],
  ['If you answer for your team', [
    'We don’t ask for your name or email. No name, time or internet address is stored with your answers.',
    'Your company only gets team totals. Groups of fewer than five people are never shown on their own.',
    'Your separate answers are deleted as soon as the round closes and the report is made. If it never closes, they go after 60 days.',
    'Your browser remembers that you’ve answered, so you don’t do it twice by mistake. That note stays on your device.',
    'Because nothing links you to your answers, we can’t find or change them once they’re sent.',
  ]],
  ['If we wrote to you first', [
    'We may keep your name or handle, your job, your company and a link to the public post or page where we found you.',
    'We use it only to decide whether to write to you, and to remember that we did.',
    'If you say no, we stop. We keep only your handle and the date, so we don’t write again.',
    'If we never hear from you, we delete it after 90 days.',
  ]],
  ['What we don’t do', [
    'We don’t sell your data or use it for ads.',
    'This website has no cookies and no visitor tracking.',
    'We don’t use anyone’s answers to train AI.',
  ]],
  ['Who else handles it', [
    'A hosting company runs our server, and email companies deliver our messages. They handle data only to do that job.',
    'To limit misuse, our server holds internet addresses in its memory for up to a day when someone asks for a diagnosis. They’re never saved with answers.',
    'Backup copies are gone within a week.',
  ]],
];

function Privacy() {
  return (
    <>
      <header className="top">
        <a href="./" aria-label="Nukaly, home"><Logo /></a>
        <nav />
        <Button label="Back to the website" href="./" />
      </header>
      <main>
        <Section variant="transparent" padding={0} className="band">
          <div className="page">
            <Heading level={1} className="statement">What we keep, <span className="echo">and when we delete it.</span></Heading>
            {parts.map(([title, lines]) => (
              <section key={title}>
                <Heading level={2} className="big">{title}</Heading>
                <ul>{lines.map((l) => <li key={l}><Text color="secondary">{l}</Text></li>)}</ul>
              </section>
            ))}
            <section>
              <Heading level={2} className="big">Your choices</Heading>
              <Text as="p" display="block" color="secondary">
                You can ask what we have about you, have it corrected or deleted, or tell us to stop using it. Write to{' '}
                <Link href={`mailto:${contact}`} color="primary" hasUnderline>{contact}</Link>. You can also complain to
                the data protection authority in your country.
              </Text>
              <Text as="p" display="block" color="secondary">Last changed on 24 December 2026.</Text>
            </section>
          </div>
        </Section>
      </main>
      <Footer />
    </>
  );
}

mount(<Privacy />);
