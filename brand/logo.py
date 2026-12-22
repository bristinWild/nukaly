from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont as inst
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
f=inst(TTFont('ds/project/fonts/HostGrotesk-Variable.woff2'),{'wght':600})
gs=f.getGlyphSet();cm=f.getBestCmap();upm=f['head'].unitsPerEm;cap=f['OS/2'].sCapHeight
# cap height matches the mark's 48 units; a touch smaller sits optically level
s=40/cap;x=78;pen=SVGPathPen(gs,lambda v:('%.2f'%v).rstrip('0').rstrip('.'))
for ch in 'Nukaly':
    g=cm[ord(ch)];gs[g].draw(TransformPen(pen,(s,0,0,-s,x,56)));x+=gs[g].width*s-0.022*upm*s
word=pen.getCommands();W=round(x+4)
ARCH='M8 56V8H36A20 20 0 0 1 56 28V56H44V28A8 8 0 0 0 36 20H20V56Z'
SQ='M25 42H39V56H25Z'
mark=lambda a,q:f'<path d="{ARCH}" fill="{a}"/><path d="{SQ}" fill="{q}"/>'
INK,PAPER,SIG,NS='#1c1c1a','#ecece6','#d03c00','#ff6a2e'
svg=lambda w,h,b,t:f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="{w}" height="{h}" role="img"><title>{t}</title>{b}</svg>'
o='ds/project/assets/Logos/'
def w(n,s):open(o+n,'w').write(s)
# lockup needs room for the y descender
w('nukaly-lockup-ink.svg',svg(W,72,mark(INK,SIG)+f'<path d="{word}" fill="{INK}"/>','Nukaly'))
w('nukaly-lockup-light.svg',svg(W,72,mark(PAPER,NS)+f'<path d="{word}" fill="{PAPER}"/>','Nukaly'))
w('nukaly-mark-ink.svg',svg(64,64,mark(INK,SIG),'Nukaly'))
w('nukaly-mark-light.svg',svg(64,64,mark(PAPER,NS),'Nukaly'))
av=lambda bg,a,q:svg(400,400,f'<rect width="400" height="400" fill="{bg}"/><g transform="translate(88 88) scale(3.5)">{mark(a,q)}</g>','Nukaly')
w('nukaly-avatar.svg',av('#d0d1cb',INK,SIG));w('nukaly-avatar-dark.svg',av(INK,PAPER,NS))
open('word.txt','w').write(word+'\n'+str(W))
