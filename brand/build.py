import json,re,glob
P='ds/project/'
T=[
('concrete','#d0d1cb','#171716','The page. Every page starts on this ground, edge to edge.'),
('paper','#fbfbf9','#232321','Raised panels: forms, readable text, the drawing plate. Sits on `concrete`.'),
('ink','#1c1c1a','#ecece6','Headlines, body text and the main button. On `concrete` or `paper`.'),
('ink-soft','#52534c','#a9aaa3','Supporting text and labels. On `concrete` or `paper`.'),
('ink-echo','#696a64','#8b8c85','Only the second line of a two-tone headline, 24px or larger, on `concrete` or `paper`.'),
('line','#a3a49d','#41413e','Hairlines that divide the page. Decoration only, never the edge of a control.'),
('line-strong','#6d6e67','#7f8079','Edges of buttons and fields, on `concrete` or `paper`.'),
('signal','#d03c00','#ff6a2e','The client\'s data. Fills the square in the logo and the blocks in a drawing. One spot per screen, always inside a line. Not for small text.'),
('on-signal','#ffffff','#1c1c1a','Text or icons on `signal`.'),
('signal-text','#982b00','#ff8a5c','The rare link or word that has to be orange, on `concrete` or `paper`.'),
('on-ink','#fbfbf9','#171716','Text on an `ink` button.'),
('team-blue','#2360d6','#6f9bff','Diagrams only: tells one team apart from another. Always beside the team\'s name.'),
('team-violet','#6a3ede','#a98bff','Diagrams only: a second team.'),
('team-sage','#4d7269','#8fb8ad','Diagrams only: a third team.'),
]
def L(h):
    v=[int(h[i:i+2],16)/255 for i in(1,3,5)];v=[x/12.92 if x<=.04045 else((x+.055)/1.055)**2.4 for x in v];return .2126*v[0]+.7152*v[1]+.0722*v[2]
def C(a,b):
    a,b=sorted((L(a),L(b)));return (b+.05)/(a+.05)
D={n:(l,d) for n,l,d,_ in T}
for fg,bgs,m in [('ink',['concrete','paper'],4.5),('ink-soft',['concrete','paper'],4.5),('ink-echo',['concrete','paper'],3),('line-strong',['concrete','paper'],3),('signal',['concrete','paper'],3),('on-signal',['signal'],4.5),('signal-text',['concrete','paper'],4.5),('on-ink',['ink'],4.5),('team-blue',['concrete','paper'],3),('team-violet',['concrete','paper'],3),('team-sage',['concrete','paper'],3)]:
    for b in bgs:
        for i in(0,1):
            c=C(D[fg][i],D[b][i])
            if c<m: print('FAIL',fg,b,i,round(c,2))
tok={"name":"Nukaly","version":1,
"color":{"themes":[{"id":"dark","name":"Night"},{"id":"light","name":"Concrete"}],"tokens":[{"name":n,"value":{"light":l,"dark":d},"usage":u} for n,l,d,u in T]},
"type":{"fonts":[{"family":"Host Grotesk","file":"fonts/HostGrotesk-Variable.woff2","weight":"300 800"},{"family":"Fragment Mono","file":"fonts/FragmentMono-Regular.woff2","weight":"400"}],
"families":{"sans":"\"Host Grotesk\", \"Helvetica Neue\", Arial, sans-serif","mono":"\"Fragment Mono\", ui-monospace, Menlo, monospace"},
"groups":[{"name":"Headlines","family":"sans","styles":[
{"name":"poster","fontSize":"64px","lineHeight":0.96,"fontWeight":500,"letterSpacing":"-0.035em","sample":"PRIVATE AUTOMATION","usage":"The first headline on a page, in capitals. One per page."},
{"name":"statement","fontSize":"40px","lineHeight":1.05,"fontWeight":500,"letterSpacing":"-0.03em","sample":"Your team already wants AI.","usage":"Section headlines, in sentence case. Often two-tone: the second line in `ink-echo`."},
{"name":"title","fontSize":"22px","lineHeight":1.2,"fontWeight":500,"letterSpacing":"-0.015em","sample":"Memory","usage":"Panel and card titles."}]},
{"name":"Text","family":"sans","styles":[
{"name":"body","fontSize":"17px","lineHeight":1.5,"fontWeight":400,"sample":"We set it up on systems your company controls.","usage":"Everything people read."},
{"name":"small","fontSize":"14px","lineHeight":1.45,"fontWeight":400,"sample":"Works on a Mac you already own.","usage":"Captions and helper text."}]},
{"name":"Labels","family":"mono","styles":[
{"name":"label","fontSize":"13px","lineHeight":1.25,"fontWeight":400,"sample":"FREE PRIVACY CHECK","usage":"Buttons, tags and readouts, in capitals, five words at most."}]}]},
"spacing":{"tokens":[{"name":"space-"+k,"value":v,"usage":u} for k,v,u in [("1","4px","Between an icon and its word."),("2","8px","Inside labels."),("3","16px","Inside buttons and cells."),("4","24px","Inside panels; the page margin on phones."),("5","40px","Between blocks; the page margin on desktop."),("6","64px","Around a section on phones."),("7","112px","Around a section on desktop.")]]},
"radius":{"tokens":[{"name":"radius-none","value":"0px","usage":"Panels, buttons and fields. The brand is square."},{"name":"radius-soft","value":"2px","usage":"Small things only: tags, tick boxes, team blocks."}]}}
json.dump(tok,open(P+'tokens.json','w'),indent=1)

css='''/* Nukaly components. Values come from the tokens. */
.nk{background:var(--concrete);color:var(--ink);font:400 17px/1.5 var(--font-sans);-webkit-font-smoothing:antialiased}
.nk *{box-sizing:border-box}
.nk-label{font:400 13px/1.25 var(--font-mono);text-transform:uppercase;letter-spacing:-.01em}
.nk-btn{display:inline-flex;align-items:center;gap:var(--space-3);min-height:46px;padding:0 var(--space-3);border:1px solid var(--line-strong);border-radius:var(--radius-none);background:none;color:var(--ink);font:400 13px/1.25 var(--font-mono);text-transform:uppercase;letter-spacing:-.01em;text-decoration:none;cursor:pointer;transition:background-color .16s,color .16s,border-color .16s}
.nk-btn i{font-style:normal;transition:transform .16s}
.nk-btn:hover{border-color:var(--ink)}.nk-btn:hover i{transform:translateX(3px)}
.nk-btn.main{background:var(--ink);border-color:var(--ink);color:var(--on-ink)}
.nk-btn.main:hover{background:var(--signal);border-color:var(--signal);color:var(--on-signal)}
.nk-btn:focus-visible,.nk-cell:focus-visible{outline:2px solid var(--ink);outline-offset:3px}
.nk-btn:disabled{color:var(--ink-soft);border-color:var(--line);cursor:not-allowed}
.nk-poster{margin:0;font-weight:500;text-transform:uppercase;letter-spacing:-.035em;line-height:.96;font-size:64px}
.nk-statement{margin:0;font-weight:500;letter-spacing:-.03em;line-height:1.05;font-size:40px;text-wrap:balance}
.nk-poster span,.nk-statement span{display:block;color:var(--ink-echo)}
.nk-title{margin:0;font-weight:500;font-size:22px;line-height:1.2;letter-spacing:-.015em}
.nk-cell{display:flex;flex-direction:column;align-items:flex-start;width:100%;height:100%;padding:var(--space-3) var(--space-4) var(--space-4);border:0;border-radius:0;background:none;color:inherit;font:inherit;text-align:left;cursor:pointer}
.nk-cell h3{display:flex;align-items:center;gap:10px}
.nk-cell h3::before{content:"";width:10px;height:10px;border:1px solid var(--line-strong)}
.nk-cell[aria-pressed=true] h3::before{background:var(--signal);border-color:var(--signal)}
.nk-cell p{margin:6px 0 0;font-size:15px;line-height:1.4;color:var(--ink-soft)}
/* The Hairline drawing, dressed in the brand: ink lines, orange blocks */
.nk-tower{--hairline-plate:var(--concrete);--hairline-hi:var(--signal);--hairline-edge:var(--ink);--hairline-mid:var(--ink-soft);--hairline-lo:var(--line-strong);--hairline-stroke:1.1}
.nk-tower svg g>path.sil.hi{fill:var(--signal);stroke:var(--signal)}
.nk-tower svg g>path.sil.hi~path{stroke:var(--on-signal);opacity:.75}
@media(prefers-reduced-motion:reduce){.nk-btn,.nk-btn i{transition:none}}
'''
open(P+'components/bundle.css','w').write(css)
S=glob.glob('/root/.claude/skills/synced/*/hairline-create/kernel.js')[0]
kernel=open(S).read();stack=open('stack.js').read()
word,W=open('word.txt').read().split('\n')[:2]
LOGO=f'<svg viewBox="0 0 {W} 72" height="34" role="img" aria-label="Nukaly"><path d="M8 56V8H36A20 20 0 0 1 56 28V56H44V28A8 8 0 0 0 36 20H20V56Z" fill="var(--ink)"/><path d="M25 42H39V56H25Z" fill="var(--signal)"/><path d="{word}" fill="var(--ink)"/></svg>'
HOST='''<script>
/* Mounts one Hairline figure on #stage. go(i) opens a floor; go(-1) closes it. */
let go=()=>{};
window.hairline=f=>{
 const stage=document.getElementById('stage'),out=document.getElementById('read'),spots=[[200,262],[200,226],[200,172],[200,146]];
 HL.inject(document);stage.dataset.hairline=f.name;stage.setAttribute('role','img');stage.setAttribute('aria-label',f.means);
 const svg=HL.mk('svg',{viewBox:'0 0 400 320','aria-hidden':'true'},stage);
 const read={get textContent(){return out.textContent},set textContent(v){out.textContent=v==='rest'?'Point at a floor':v;dispatchEvent(new CustomEvent('floor',{detail:v}))}};
 f.mount({stage,svg,read},f.range[1]);
 const r=()=>stage.getBoundingClientRect(),ev=(t,x,y)=>stage.dispatchEvent(new PointerEvent(t,{pointerType:'mouse',pointerId:1,bubbles:true,clientX:x,clientY:y}));
 go=i=>{const b=r();i<0?ev('pointerleave',0,0):ev('pointermove',b.left+spots[i][0]/400*b.width,b.top+spots[i][1]/320*b.height)};
};
</script>'''
FIG=f'<script>{kernel}</script>\n{HOST}\n<script type="module">{stack}</script>'
BASE='<style>html,body{margin:0;background:var(--concrete)}.pad{padding:28px}.row{display:flex;flex-wrap:wrap;gap:16px;align-items:center}</style>'
def pv(n,meta,body,readme=None):
    open(P+f'components/{n}/preview.html','w').write(f'<!-- @dsCard {meta} -->\n{BASE}\n{body}')
    if readme: open(P+f'components/{n}/README.md','w').write(readme)

pv('Homepage','group="In use" height=900 width=1280 subtitle="First screen of the website"','''<style>
.home{min-height:900px;display:grid;grid-template-rows:auto 1fr auto}
nav{display:flex;align-items:center;gap:32px;padding:14px 40px;border-bottom:1px solid var(--line)}nav svg{display:block;margin-right:auto}nav a:not(.nk-btn){color:var(--ink);text-decoration:none;font-size:15px}nav a:not(.nk-btn):hover{text-decoration:underline;text-underline-offset:4px}
.mid{display:grid;grid-template-columns:minmax(0,1.08fr) minmax(0,1fr)}
.say{padding:44px 40px 40px;display:flex;flex-direction:column;border-right:1px solid var(--line)}
.say .nk-poster{font-size:clamp(40px,4.7vw,80px)}
.say p{max-width:33em;margin:auto 0 26px;padding-top:32px;font-size:18px;text-wrap:pretty}
.fig{position:relative;display:grid;align-items:center;overflow:hidden}.fig #stage{width:136%;margin-left:-18%}
#read{position:absolute;right:24px;top:20px;color:var(--ink-soft)}
.four{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));border-top:1px solid var(--line)}.four>:first-child .nk-cell{padding-left:40px}.four>*+*{border-left:1px solid var(--line)}
@media(max-width:820px){nav{padding:12px 20px;gap:16px}nav a:not(.nk-btn){display:none}.mid{grid-template-columns:minmax(0,1fr)}.say{border-right:0;border-bottom:1px solid var(--line);padding:32px 20px}.four{grid-template-columns:repeat(2,minmax(0,1fr))}.four>:nth-child(3){border-left:0}.four>:nth-child(n+3){border-top:1px solid var(--line)}.four .nk-cell,.four>:first-child .nk-cell{padding:14px 20px 18px}}
</style>
<div class="nk home">
<nav>'''+LOGO+'''<a href="#how">How it works</a><a href="#stack">The private stack</a><a href="#about">About</a><a class="nk-btn" href="#call">Book a call</a></nav>
<div class="mid"><div class="say"><h1 class="nk-poster">Private automation.<span>Under your roof.</span></h1>
<p>Nukaly builds private AI infrastructure that takes on your team’s busywork. Your data stays on systems you control, and you decide what the AI remembers, which model it uses, where it runs and what it connects to.</p>
<div class="row"><a class="nk-btn main" href="#check">Get a free privacy check <i aria-hidden="true">→</i></a><a class="nk-btn" href="#how">See how it works</a></div></div>
<div class="fig nk-tower"><span id="read" class="nk-label"></span><div id="stage"></div></div></div>
<div class="four" id="four"></div></div>
<script>
const four=document.getElementById('four'),names=['memory','model fit','gateway','connect'];
[['Memory','What the AI remembers, and who may ask.'],['Model Fit','The best AI model for each job, tested first.'],['Gateway','Runs the AI, and censors what goes out.'],['Connect','Plugs into your tools. Opens only what you allow.']].forEach(([t,d],i)=>{const c=document.createElement('div');c.innerHTML='<button class="nk-cell" aria-pressed="false"><h3 class="nk-title">'+t+'</h3><p>'+d+'</p></button>';const b=c.firstChild;b.onpointerenter=b.onfocus=b.onclick=()=>go(i);b.onpointerleave=b.onblur=()=>go(-1);four.append(c)});
addEventListener('floor',e=>[...four.children].forEach((c,i)=>c.firstChild.setAttribute('aria-pressed',names[i]===e.detail)));
</script>
'''+FIG,'''The first screen of the website, showing every part of the brand together.

Point at a floor of the tower, or at one of the four names below it, and that layer opens.

- One `poster` headline, two-tone. The first line says what the AI does; the second says what the client keeps.
- One main button. It always leads to the free privacy check.
- The tower is the only picture, and its blocks are the only orange besides the logo.
''')
pv('Tower','group="Brand" height=560 subtitle="Signature drawing"','''<style>.t{position:relative;max-width:660px;margin:auto}#read{position:absolute;left:24px;top:24px;color:var(--ink-soft)}</style>
<div class="nk nk-tower t"><span id="read" class="nk-label"></span><div id="stage"></div></div>'''+FIG,'''The signature drawing: a building on its own plot, with one floor for each part of the private AI stack.

From the ground up: Memory, Model Fit, Gateway, Connect. Point at a floor and it opens to show what it keeps. Drawn with Hairline.

- Lines are `ink`. The blocks inside are `signal`, because they are the client's data.
- The blocks never leave the plot. That is the whole promise in one picture.
- Use it once per page, large. Do not recolor it, add labels inside it or put it on a photo.
''')
pv('Button','group="Interface" height=110 subtitle="Main, quiet, disabled"','<div class="nk pad row"><a class="nk-btn main" href="#">Get a free privacy check <i>→</i></a><a class="nk-btn" href="#">Book a call</a><button class="nk-btn" disabled>Sending</button></div>','''Square buttons with a monospace label. The main one turns orange when pointed at.

- One main button per screen, class `nk-btn main`. Everything else is `nk-btn`.
- Say what happens next: "Book a call", not "Submit" or "Learn more".
''')
pv('Headline','group="Interface" height=300 subtitle="Two-tone"','<div class="nk pad" style="display:grid;gap:44px"><h1 class="nk-poster">Private automation.<span>Under your roof.</span></h1><h2 class="nk-statement">Your team already wants AI.<span>Give them one you control.</span></h2></div>','''Two-tone headlines: the first line in `ink`, the second in `ink-echo`.

- The first line is the outcome. The second is what the client keeps.
- `poster` is in capitals and appears once per page. `statement` is in sentence case.
- Never color a word orange in a headline.
''')
pv('Panel','group="Interface" height=300 subtitle="Raised paper panel"','''<style>.p{max-width:620px;background:var(--paper);border:1px solid var(--line);padding:32px}.p p{margin:12px 0 24px;color:var(--ink-soft);max-width:34em}</style><div class="nk pad"><div class="p"><h3 class="nk-title">Free AI privacy check</h3><p>Tell us which AI tools your team uses. We send back a plain list of where your data goes and what to fix first.</p><a class="nk-btn main" href="#">Start the check <i>→</i></a></div></div>''','''A flat `paper` panel for the thing people should read or fill in.

- Square corners, one `line` hairline, no shadow.
- One panel at a time. If everything is raised, nothing is.
''')
pv('Departments','group="Diagrams" height=330 subtitle="Who can see what"','''<style>.d{max-width:720px;display:grid;grid-template-columns:minmax(120px,1.2fr) repeat(3,minmax(0,1fr));border:1px solid var(--line)}.d>*{padding:14px 16px;border-bottom:1px solid var(--line);min-height:52px;display:flex;align-items:center;gap:10px}.d>:nth-last-child(-n+4){border-bottom:0}.d>:not(:nth-child(4n+1)){border-left:1px solid var(--line)}
b{font-weight:500}.sq{width:16px;height:16px;border-radius:var(--radius-soft)}.no{width:16px;height:16px;border:1px solid var(--line-strong);border-radius:var(--radius-soft)}.d small{font-size:14px;color:var(--ink-soft)}</style><div class="nk pad"><div class="d" id="d"></div></div><script>
const c=['blue','violet','sage'],h=['Marketing','Design','Tech'];d.innerHTML='<b>Who asks</b>'+h.map(x=>'<b>'+x+'</b>').join('')+[['CEO',1,1,1],['Marketing lead',1,1,0],['Developer',0,0,1]].map(r=>'<span>'+r[0]+'</span>'+r.slice(1).map((v,i)=>v?'<span><i class="sq" style="background:var(--team-'+c[i]+')"></i></span><!---->':'<span><i class="no"></i></span>').join('')).join('');
d.querySelectorAll('.sq,.no').forEach(e=>e.insertAdjacentHTML('afterend','<small>'+(e.className=='sq'?'Can ask':'Hidden')+'</small>'))</script>''','''Shows which teams' memory each person can ask about.

- The only place the three team colors appear. Each always sits under its team's name.
- Filled means allowed, an empty outline means hidden, and both say so in words.
''')
open(P+'components/Cover/preview.html','w').write('''<!-- @dsCard height=320 -->
<style>html,body{margin:0;background:var(--concrete)}.c{position:relative;width:960px;height:320px;overflow:hidden;background:var(--concrete)}svg{position:absolute;inset:0}
.ink{fill:var(--ink)}.sig{fill:var(--signal)}.pap{fill:var(--paper)}.ln{stroke:var(--line-strong);stroke-width:1;fill:none}
.t{position:absolute;left:40px;bottom:36px;max-width:440px}.t b{display:block;font:500 112px/.95 var(--font-sans);letter-spacing:-.045em;color:var(--ink)}.t p{margin:16px 0 0;font:400 14px/1.4 var(--font-sans);color:var(--ink-soft)}</style>
<div class="c"><!-- blocks: ink arch 280x320, signal square 96, paper field 200x320
 arrangement: the arch of the logo at building size, bleeding off top and foot, a paper slab beside it
 pattern: editorial hairlines, "divide with lines, not shadows": four floor lines across the paper slab
 scales: steps of 40px and 24px; radius-none, and the arch's own shoulder -->
<svg viewBox="0 0 960 320" width="960" height="320" aria-hidden="true"><rect class="pap" x="780" width="180" height="320"/><path class="ln" d="M780 64.5H960M780 128.5H960M780 192.5H960M780 256.5H960"/><path class="ink" d="M500 320V0H650A130 130 0 0 1 780 130V320H700V138A58 58 0 0 0 642 80H580V320Z"/><rect class="sig" x="592" y="224" width="96" height="96"/></svg>
<div class="t"><b>Nukaly</b><p>AI that works for your company, on systems your company controls.</p></div></div>''')
open(P+'assets/Logos/README.md','w').write('''The mark is a lowercase n drawn as a doorway. The orange square is the client's data: inside, on the ground, and going nowhere.

- `nukaly-lockup-ink.svg` on `concrete` or `paper`; `nukaly-lockup-light.svg` on night or `ink`.
- `nukaly-mark-ink.svg` and `nukaly-mark-light.svg` where there is no room for the name, down to 16px.
- `nukaly-avatar.svg` and `nukaly-avatar-dark.svg` for LinkedIn, X and anywhere Nukaly speaks as itself.
- Keep clear space of one doorway leg on every side. Never move the square outside the arch, drop it or change its color.
''')
open(P+'README.md','w').write('''Nukaly sets up AI tools and automations that run on systems the client controls. The brand should feel like an architect's drawing of a well-built office: calm, exact and easy to read.

## The one idea

**Orange is the client's data, and it always stays inside a line.** It sits inside the doorway of the logo and inside the floors of the tower. If a layout puts orange outside a shape that holds it, the layout is wrong.

## Color

- Start every page on `concrete`, edge to edge. Raise one thing at a time onto `paper`.
- Set headlines and text in `ink`, supporting text in `ink-soft`.
- Use `signal` in one spot per screen besides the logo. It is for data and for the main button when pointed at. It is not for headlines, small text or backgrounds.
- `team-blue`, `team-violet` and `team-sage` are for diagrams that tell teams apart. They never decorate.
- **Night is the main theme.** Use it for the website, social profiles and anything new. Concrete is the light version, for print, documents and people whose devices are set to light.

## Type

- **Host Grotesk** for everything people read. **Fragment Mono** for buttons, tags and readouts. Both are free, open-source fonts.
- One `poster` headline per page, in capitals. Every other headline is a `statement` in sentence case.
- Headlines come in two tones: the outcome in `ink`, then what the client keeps in `ink-echo`.

## Layout

- Divide the page with one-pixel `line` hairlines, not boxes, shadows or gradients.
- Corners are square (`radius-none`). Margins are `space-5` on desktop and `space-4` on phones.
- Give the headline and the drawing the space. Leave the rest quiet.

## Drawings

- Every picture is a Hairline drawing: a real object in thin `ink` lines, seen from above at an angle, that responds when pointed at.
- The tower is the signature. New drawings follow it: one object, one idea, data in `signal`.
- No stock photos, robots, glowing brains, padlocks or shields.

## Voice

Plain words, short sentences, no jargon. Speak as "we" to "you".

| Say | Not |
| --- | --- |
| Private automation. Under your roof. | Unlock the power of secure AI |
| It runs on systems you control. | Sovereign on-prem inference |
| You decide what it remembers and connects to. | Zero leaks, guaranteed |
| Hi, I'm Nukaly, an AI. | Hi, I'm Sarah from Nukaly |

- Lead with the work that gets done, then the control.
- When you describe control, cover all four layers: what the AI remembers, which model it uses, where it runs and what it connects to. Do not let one layer stand for the whole.
- Never write "open AI model": it reads like the company OpenAI. Say "open-source model" or just "AI model".
- Say the privacy part out loud: the data stays on systems the client controls.
- Promise control and visibility. Never promise zero leaks.
- When Nukaly speaks as a persona, it says up front that it is an AI.

## Motion and access

- Motion answers a person: a floor opens, an arrow moves. Nothing loops by itself, and it stops for people who ask for less motion.
- Focus is a solid 2px `ink` ring, 3px away.
- Color never carries meaning alone. Pair it with a word.
''')
# local test pages
t=lambda i:';'.join(f'--{n}:{v[i]}' for n,v in D.items())
tc=f''':root{{{t(0)};--font-sans:"Host Grotesk";--font-mono:"Fragment Mono";{';'.join('--'+x['name']+':'+x['value'] for f in('spacing','radius') for x in tok[f]['tokens'])}}}[data-theme=dark]{{{t(1)}}}@font-face{{font-family:"Host Grotesk";src:url(ds/project/fonts/HostGrotesk-Variable.woff2);font-weight:300 800}}@font-face{{font-family:"Fragment Mono";src:url(ds/project/fonts/FragmentMono-Regular.woff2)}}'''
for d in glob.glob(P+'components/*/preview.html'):
    n=d.split('/')[-2]
    for th in('light','dark'):open(f't-{n}-{th}.html','w').write(f'<!doctype html><html data-theme={th}><meta charset=utf-8><style>{tc}{css}</style>'+open(d).read())
