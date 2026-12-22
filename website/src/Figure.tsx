import {useEffect, useRef, useState} from 'react';
import {Text} from '@astryxdesign/core/Text';
import HL from './figure/kernel.js';

const TOUCH = matchMedia('(hover: none)').matches;

type Props = {
  /** A Hairline figure from ./figure. */
  figure: {name: string; means: string; range: number[]; mount: Function};
  /** A resting point on each part, in the drawing's own 400 × 320 space. */
  spots: number[][];
  /** Part to hold open from outside; -1 for none. */
  open: number;
  /** Called with the name of the part being pointed at, or "rest". */
  onPart: (name: string) => void;
  /** What a visitor can point at, such as "floor". */
  part: string;
};

export function Figure({figure, spots, open, onPart, part}: Props) {
  const stage = useRef<HTMLDivElement>(null);
  const report = useRef(onPart);
  report.current = onPart;
  const [label, setLabel] = useState('rest');

  useEffect(() => {
    const el = stage.current!;
    HL.inject(document);
    const svg = HL.mk('svg', {viewBox: '0 0 400 320', 'aria-hidden': 'true'}, el);
    let text = 'rest';
    const read = {
      get textContent() { return text; },
      set textContent(value: string) { text = value; setLabel(value); report.current(value); },
    };
    const mounted = figure.mount({stage: el, svg, read}, figure.range[1]);
    return () => { mounted.destroy(); svg.remove(); };
  }, [figure]);

  useEffect(() => {
    const el = stage.current!;
    const send = (type: string, x: number, y: number) =>
      el.dispatchEvent(new PointerEvent(type, {pointerType: 'mouse', pointerId: 1, bubbles: true, clientX: x, clientY: y}));
    if (open < 0) { send('pointerleave', 0, 0); return; }
    const box = el.getBoundingClientRect();
    send('pointermove', box.left + (spots[open][0] / 400) * box.width, box.top + (spots[open][1] / 320) * box.height);
  }, [open, spots]);

  return (
    <div className={`figure figure-${figure.name}`}>
      <Text type="code" className="figure-read" aria-hidden="true">{label === 'rest' ? `${TOUCH ? 'Tap' : 'Point at'} a ${part}` : label}</Text>
      <div ref={stage} className="figure-stage" data-hairline={figure.name} role="img" aria-label={figure.means} />
    </div>
  );
}
