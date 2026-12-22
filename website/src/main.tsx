import {createRoot} from 'react-dom/client';
import {Theme} from '@astryxdesign/core/theme';
import '@astryxdesign/core/reset.css';
import '@astryxdesign/core/astryx.css';
import {nukalyTheme} from './theme/nukaly.js';
import './theme/nukaly.css';
import './site.css';
import {App} from './App';

createRoot(document.getElementById('root')!).render(
  <Theme theme={nukalyTheme} mode="dark"><App /></Theme>,
);
