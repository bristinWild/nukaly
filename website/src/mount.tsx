import type {ReactNode} from 'react';
import {createRoot} from 'react-dom/client';
import {Theme} from '@astryxdesign/core/theme';
import '@astryxdesign/core/reset.css';
import '@astryxdesign/core/astryx.css';
import {nukalyTheme} from './theme/nukaly.js';
import './theme/nukaly.css';
import './site.css';

export const mount = (page: ReactNode) => createRoot(document.getElementById('root')!).render(<Theme theme={nukalyTheme} mode="dark">{page}</Theme>);
