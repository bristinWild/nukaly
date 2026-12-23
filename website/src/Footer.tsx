import {Link} from '@astryxdesign/core/Link';
import {Text} from '@astryxdesign/core/Text';
import {Logo} from './Logo';
import {contacts, links} from './content';

export function Footer() {
  return (
    <footer className="foot">
      <Logo />
      <ul className="contacts">
        {contacts.map(([label, address]) => (
          <li key={address}><Text type="supporting">{label}</Text><Link href={`mailto:${address}`} color="primary">{address}</Link></li>
        ))}
        <li><Text type="supporting">Your data</Text><Link href={links.privacy} color="primary">Privacy</Link></li>
      </ul>
    </footer>
  );
}
