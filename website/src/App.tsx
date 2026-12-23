import {useState} from 'react';
import {Button} from '@astryxdesign/core/Button';
import {Collapsible} from '@astryxdesign/core/Collapsible';
import {Heading} from '@astryxdesign/core/Heading';
import {Link} from '@astryxdesign/core/Link';
import {Section} from '@astryxdesign/core/Section';
import {Table} from '@astryxdesign/core/Table';
import {Text} from '@astryxdesign/core/Text';
import {Diagnosis} from './Diagnosis';
import {Footer} from './Footer';
import {Logo} from './Logo';
import {Figure} from './Figure';
import stack from './figure/stack.js';
import stairs from './figure/steps.js';
import {choices, diagnosis, jobs, layers, links, people, questions, steps} from './content';

const FLOORS = [[200, 262], [200, 226], [200, 172], [200, 146]];
const STEPS = [[145, 195], [182, 160], [219, 124], [255, 89]];

const arrow = <span aria-hidden="true">→</span>;

function TwoTone({first, second}: {first: string; second: string}) {
  return <Heading level={2} className="statement">{first} <span className="echo">{second}</span></Heading>;
}

function Hero() {
  const [open, setOpen] = useState(-1);
  const [floor, setFloor] = useState('rest');
  return (
    <>
      <div className="hero">
        <div className="hero-say">
          <Heading level={1} className="poster">Private automation. <span className="echo">Under your roof.</span></Heading>
          <div className="hero-foot">
            <Text as="p" display="block" className="lede">
              Nukaly builds private AI infrastructure that takes on your team’s busywork. Your data stays on systems you control, and you
              decide what the AI remembers, which model it uses, where it runs and what it connects to.
            </Text>
            <div className="actions">
              <Button variant="primary" label="Get your free diagnosis" href="#diagnosis" endContent={arrow} />
              <Button label="See how it works" href="#how" />
            </div>
          </div>
        </div>
        <Figure figure={stack} spots={FLOORS} open={open} onPart={setFloor} part="floor" />
      </div>
      <div className="floors">
        {layers.map((l, i) => (
          <a key={l.id} href="#layers" className="floor" data-open={floor === l.id}
            onPointerEnter={(e) => e.pointerType === 'mouse' && setOpen(i)} onPointerLeave={() => setOpen(-1)}
            onFocus={() => setOpen(i)} onBlur={() => setOpen(-1)}>
            <Text className="floor-name">{l.name}</Text>
            <Text type="supporting">{l.short}</Text>
          </a>
        ))}
      </div>
    </>
  );
}

function Busywork() {
  const [open, setOpen] = useState(-1);
  const [step, setStep] = useState('rest');
  return (
    <div className="work">
      <TwoTone first="Give it the busywork." second="Keep the judgment." />
      <Figure figure={stairs} spots={STEPS} open={open} onPart={setStep} part="step" />
      <ul className="jobs">
        {jobs.map(([layer, t, d], i) => (
          <li key={t} data-open={step === layer.toLowerCase()}
            onPointerEnter={(e) => e.pointerType === 'mouse' && setOpen(i)} onPointerLeave={() => setOpen(-1)}>
            <Text type="supporting" display="block" className="job-layer">{layer}</Text>
            <Text className="big">{t}</Text> <Text className="big echo">{d}</Text>
          </li>
        ))}
      </ul>
    </div>
  );
}

function FreeDiagnosis() {
  const [open, setOpen] = useState(false);
  return (
    <Section variant="section" padding={0} className="band check" id="diagnosis">
      <div className="split">
        <div>
          <TwoTone first="Get your free diagnosis" second="of your company’s AI infrastructure." />
          <Text as="p" display="block" color="secondary" className="aside">
            See how your team really uses AI, where your data goes, and what we’d fix or build first.
          </Text>
          <div className="actions check-action">
            <Button variant="primary" size="lg" label="Get your free diagnosis" onClick={() => setOpen(true)} endContent={arrow} />
          </div>
        </div>
        <ol className="path">
          {diagnosis.map(([t, d]) => <li key={t}><Heading level={3} className="big">{t}</Heading><Text as="p" display="block" color="secondary">{d}</Text></li>)}
        </ol>
      </div>
      <Diagnosis isOpen={open} onOpenChange={setOpen} />
    </Section>
  );
}

const team = (key: 'marketing' | 'design' | 'tech', header: string) => ({
  key, header,
  renderCell: (p: (typeof people)[number]) => (
    <span className="access"><i data-team={p[key] ? key : undefined} /><Text type="supporting">{p[key] ? 'Can ask' : 'Hidden'}</Text></span>
  ),
});

export function App() {
  return (
    <>
      <header className="top">
        <a href="#top" aria-label="Nukaly, back to top"><Logo /></a>
        <nav aria-label="Main">
          <Link href="#layers" color="primary">The four layers</Link>
          <Link href="#access" color="primary">Who sees what</Link>
          <Link href="#how" color="primary">How it works</Link>
        </nav>
        <Button label="Book a call" href={links.booking} />
      </header>
      <main id="top">
        <Hero />

        <Section variant="transparent" padding={0} className="band">
          <div className="split">
          <TwoTone first="Your team already wants AI." second="You have three choices." />
          <dl className="choices">
            {choices.map(([t, d], i) => (
              <div key={t} data-pick={i === 2}><dt><Text className="big">{t}</Text></dt><dd><Text color={i === 2 ? 'primary' : 'secondary'}>{d}</Text></dd></div>
            ))}
          </dl>
          </div>
        </Section>

        <Section variant="transparent" padding={0} className="band">
          <Busywork />
        </Section>

        <Section variant="transparent" padding={0} className="band" id="layers">
          <TwoTone first="Data leaks in four places." second="We build all four on your side." />
          <Text as="p" display="block" color="secondary" className="aside">
            These are the four areas we take care of, not products to buy. What you need depends on your diagnosis.
          </Text>
          <div className="layers">
            <div className="layers-head" aria-hidden="true"><span /><Text type="supporting">The usual way</Text><Text type="supporting">With Nukaly</Text></div>
            {layers.map((l) => (
              <article key={l.id}>
                <Heading level={3} className="big">{l.name}</Heading>
                <Text as="p" display="block" color="secondary"><span className="only-small">The usual way: </span>{l.usual}</Text>
                <Text as="p" display="block"><span className="only-small">With Nukaly: </span>{l.ours}</Text>
              </article>
            ))}
          </div>
        </Section>

        <Section variant="transparent" padding={0} className="band" id="access">
          <div className="split">
          <div>
            <TwoTone first="One company memory." second="Not everyone gets all of it." />
            <Text as="p" display="block" color="secondary" className="aside">
              The AI follows the same lines your company already has. A developer can’t ask it about marketing’s plans, and it
              won’t bring them up. You set who sees what, and you can change it any time.
            </Text>
          </div>
          <div className="scroll">
            <Table data={people} idKey="who" dividers="grid" density="spacious"
              columns={[{key: 'who', header: 'Who asks'}, team('marketing', 'Marketing'), team('design', 'Design'), team('tech', 'Tech')]} />
          </div>
          </div>
        </Section>

        <Section variant="transparent" padding={0} className="band" id="how">
          <TwoTone first="We do the building." second="You keep the keys." />
          <ol className="steps">
            {steps.map(([t, d]) => <li key={t}><Heading level={3} className="big">{t}</Heading><Text as="p" display="block" color="secondary">{d}</Text></li>)}
          </ol>
        </Section>

        <Section variant="transparent" padding={0} className="band">
          <div className="split">
          <TwoTone first="Fair questions." second="Straight answers." />
          <div className="faq">
            {questions.map(([q, a], i) => (
              <Collapsible key={q} defaultIsOpen={i === 1} trigger={<Text className="q">{q}</Text>}>
                <Text as="p" display="block" color="secondary" className="a">{a}</Text>
              </Collapsible>
            ))}
          </div>
          </div>
        </Section>

        <FreeDiagnosis />
      </main>
      <Footer />
    </>
  );
}
