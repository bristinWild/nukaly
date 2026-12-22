import {defineTheme} from '@astryxdesign/core/theme';
import {neutralTheme} from '@astryxdesign/theme-neutral/built';

/** Nukaly's brand as an Astryx theme. Values are [Concrete, Night] and come from the brand book. */
export const nukalyTheme = defineTheme({
  name: 'nukaly',
  extends: neutralTheme,
  typography: {
    scale: {base: 17, ratio: 1.2},
    body: {family: 'Host Grotesk', fallbacks: '"Helvetica Neue", Arial, sans-serif'},
    heading: {family: 'Host Grotesk', fallbacks: '"Helvetica Neue", Arial, sans-serif'},
    code: {family: 'Fragment Mono', fallbacks: 'ui-monospace, Menlo, monospace'},
  },
  radius: {base: 0, multiplier: 0},
  tokens: {
    '--color-background-body': ['#d0d1cb', '#171716'],
    '--color-background-surface': ['#fbfbf9', '#232321'],
    '--color-background-card': ['#fbfbf9', '#232321'],
    '--color-background-popover': ['#fbfbf9', '#232321'],
    '--color-background-muted': ['#d0d1cb', '#171716'],
    '--color-text-primary': ['#1c1c1a', '#ecece6'],
    '--color-text-secondary': ['#52534c', '#a9aaa3'],
    '--color-text-accent': ['#982b00', '#ff8a5c'],
    '--color-text-error': ['#982b00', '#ff8a5c'],
    '--color-icon-primary': ['#1c1c1a', '#ecece6'],
    '--color-icon-secondary': ['#52534c', '#a9aaa3'],
    '--color-border': ['#a3a49d', '#41413e'],
    '--color-border-emphasized': ['#6d6e67', '#7f8079'],
    '--color-border-control': ['#6d6e67', '#7f8079'],
    '--color-error': ['#982b00', '#ff8a5c'],
    '--color-error-muted': ['#f3d9cd', '#472a1f'],
    '--color-on-error-muted': ['#7a2300', '#ffc4ab'],
    '--size-element-lg': '46px',
    '--color-accent': ['#1c1c1a', '#ecece6'],
    '--color-on-accent': ['#fbfbf9', '#171716'],
  },
  localTokens: {
    '--nk-signal': ['#d03c00', '#ff6a2e'],
    '--nk-on-signal': ['#ffffff', '#1c1c1a'],
    '--nk-echo': ['#696a64', '#8b8c85'],
    '--nk-team-marketing': ['#2360d6', '#6f9bff'],
    '--nk-team-design': ['#6a3ede', '#a98bff'],
    '--nk-team-tech': ['#4d7269', '#8fb8ad'],
  },
  components: {
    button: {
      base: {
        fontFamily: 'var(--font-family-code)',
        fontWeight: '400',
        textTransform: 'uppercase',
        fontSize: '0.8125rem',
        paddingInline: 'var(--spacing-4)',
        minHeight: '46px',
      },
      'variant:primary': {':hover': {backgroundColor: 'var(--nk-signal)', color: 'var(--nk-on-signal)'}},
      'variant:secondary': {
        backgroundColor: 'transparent',
        borderWidth: '1px',
        borderStyle: 'solid',
        borderColor: 'var(--color-border-emphasized)',
        ':hover': {borderColor: 'var(--color-text-primary)'},
      },
    },
  },
});
