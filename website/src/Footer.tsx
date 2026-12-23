import {Link} from '@astryxdesign/core/Link';
import {Logo} from './Logo';
import {contact} from './content';

export function Footer() {
  return (
    <footer className="foot">
      <Logo />
      <Link href={`mailto:${contact}`} color="primary">{contact}</Link>
    </footer>
  );
}
