import fs from 'node:fs';
// Civic Curriculum, figure 1: one water service drawn as the thing itself,
// from the source to the tap and back. House line style, desktop and phone.
const ink='var(--text,#092b3e)', blue='var(--figure-accent,#174bc5)', muted='var(--text-dim,#52616a)', rule='var(--line,#d4d9d7)', paper='var(--bg,#f5f3ed)', water='var(--surface-2,#e8edf0)';
const serif="font-family:var(--font-display,'Newsreader',Georgia,serif)";
const esc = s => s.replaceAll('&','&amp;').replaceAll('<','&lt;');
const text=(x,y,s,size=13,fill=ink,anchor='middle',style='')=>`<text x="${x}" y="${y}" text-anchor="${anchor}" font-size="${size}" fill="${fill}"${style?` style="${style}"`:''}>${esc(s)}</text>`;
const stroke=(d,color=ink,width=1.5,extra='')=>`<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`;
const flow=(d,delay=0,head='')=>stroke(d,rule,2)+stroke(d,blue,2.5,`pathLength="1" class="vs-motion sl-flow" style="animation-delay:${delay}s"${head?` marker-end="url(#${head})"`:''}`);
const reveal=(body,delay=0)=>`<g class="vs-motion sl-reveal" style="animation-delay:${delay}s">${body}</g>`;
const shape=(d)=>`<path d="${d}" fill="${paper}" stroke="${ink}" stroke-width="1.5" stroke-linejoin="round"/>`;
// Each icon stands on a ground point (x, g).
const icons={
 source:(x,g)=>shape(`M${x-18} ${g} V${g-26} H${x+18} V${g} Z`)+stroke(`M${x-23} ${g-26} L${x} ${g-40} L${x+23} ${g-26}`)+stroke(`M${x-7} ${g-13} H${x+7}`,blue,2),
 treat:(x,g)=>shape(`M${x-34} ${g} V${g-38} H${x-2} V${g} Z`)+shape(`M${x+6} ${g} V${g-24} Q${x+20} ${g-34} ${x+34} ${g-24} V${g} Z`)+stroke(`M${x-26} ${g-26} H${x-10} M${x-26} ${g-16} H${x-10}`,blue,2),
 store:(x,g)=>shape(`M${x-24} ${g-92} Q${x} ${g-104} ${x+24} ${g-92} V${g-66} Q${x} ${g-56} ${x-24} ${g-66} Z`)+stroke(`M${x-16} ${g-63} L${x-22} ${g} M${x+16} ${g-63} L${x+22} ${g} M${x} ${g-60} V${g} M${x-19} ${g-30} H${x+19}`)+stroke(`M${x-24} ${g-80} H${x+24}`,blue,2),
 home:(x,g)=>shape(`M${x-24} ${g} V${g-30} L${x} ${g-52} L${x+24} ${g-30} V${g} Z`)+stroke(`M${x-7} ${g} V${g-18} H${x+7} V${g}`)+stroke(`M${x+12} ${g-30} h8`,blue,2),
 reclaim:(x,g)=>shape(`M${x-34} ${g} V${g-18} H${x+34} V${g} Z`)+stroke(`M${x-34} ${g-26} H${x+34} M${x} ${g-26} V${g-6}`)+stroke(`M${x-26} ${g-9} H${x+26}`,blue,2),
};
const stations=[
 ['source','01 / Source','The source','aquifer, river, reservoir'],
 ['treat','02 / Treat','Treatment','treated and tested'],
 ['store','03 / Store','Storage','pressure and reserve'],
 ['home','04 / Use','Your tap','safe water, and a bill'],
 ['reclaim','05 / Return','Reclamation','cleaned and sent back'],
];
function compose(m){
 let b='',w=m?380:820,h=m?676:392;
 if(!m){
  const xs=[90,250,410,570,730],g=214;
  b+=`<rect x="20" y="330" width="780" height="42" rx="21" fill="${water}" stroke="${rule}"/>`;
  b+=stroke(`M20 ${g} H800`,rule,1.5);
  b+=flow(`M${xs[0]} 330 V250 H${xs[3]} V${g+3}`,.2,'civic-w-a')+flow(`M${xs[1]} 250 V${g+3}`,.9)+flow(`M${xs[2]} 250 V${g+3}`,1.3);
  b+=stroke(`M${xs[3]+16} ${g+3} V282 H${xs[4]-16} V${g+5}`,ink,1.5,'stroke-dasharray="5 5" marker-end="url(#civic-w-d)"');
  b+=flow(`M${xs[4]+16} ${g+3} V326`,2.2,'civic-w-a');
  stations.forEach(([kind,step,name,sub],i)=>{const x=xs[i];
   b+=reveal(icons[kind](x,g),i*.3);
   b+=text(x,32,step,12,blue)+text(x,60,name,22,ink,'middle',serif)+text(x,82,sub,12.5,muted);});
  b+=text(330,242,'water main',12,muted)+text(650,274,'sewer',12,muted);
  b+=stroke('M196 351 H124',ink,1.5,'marker-end="url(#civic-w-d)"')+text(470,356,'The same water, on its way back to the source',14,ink);
 }else{
  const x=66,ys=[84,206,356,470,586];
  stations.forEach(([kind,step,name,sub],i)=>{const g=ys[i];
   b+=reveal(icons[kind](x,g),i*.3);
   b+=text(128,g-36,step,12,blue,'start')+text(128,g-10,name,22,ink,'start',serif)+text(128,g+10,sub,13,muted,'start');});
  b+=flow(`M${x} ${ys[0]+2} V${ys[1]-42}`,.3,'civic-m-a')+flow(`M${x} ${ys[1]+2} V${ys[2]-106}`,.8,'civic-m-a')+flow(`M${x} ${ys[2]+2} V${ys[3]-56}`,1.3,'civic-m-a');
  b+=stroke(`M${x} ${ys[3]+2} V${ys[4]-30}`,ink,1.5,'stroke-dasharray="5 5" marker-end="url(#civic-m-d)"');
  b+=`<rect x="16" y="622" width="348" height="40" rx="20" fill="${water}" stroke="${rule}"/>`;
  b+=flow(`M${x} ${ys[4]+2} V618`,2,'civic-m-a');
  b+=text(204,647,'The same water, back to the source',14,ink);
 }
 const id=`civic-${m?'m':'w'}`;
 const head=(n,c)=>`<marker id="${id}-${n}" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M1.5 1.5 L8.5 5 L1.5 8.5" fill="none" stroke="${c}" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></marker>`;
 return `<svg class="vital-graphic" xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-labelledby="${id}-title ${id}-desc" style="font-family:var(--font-body,Inter,Arial,sans-serif)"><title id="${id}-title">One water service, from the source to the tap and back</title><desc id="${id}-desc">Water leaves a source, is treated and tested, stored under pressure, used at a household tap, then collected, cleaned and returned to the same water it came from.</desc><style>.sl-flow{stroke-dasharray:1;stroke-dashoffset:0;animation:sl-draw 2.4s ease both}.sl-reveal{animation:sl-reveal 1.1s ease both;transform-box:fill-box;transform-origin:center}@keyframes sl-draw{0%{stroke-dashoffset:1}100%{stroke-dashoffset:0}}@keyframes sl-reveal{0%{opacity:.12;transform:translateY(8px)}100%{opacity:1;transform:translateY(0)}}@media(prefers-reduced-motion:reduce){.sl-flow,.sl-reveal{animation:none!important}}</style><defs>${head('a',blue)}${head('d',ink)}</defs>${b}</svg>`;
}
const dir='public/images/articles/civic-curriculum';
fs.writeFileSync(`${dir}/source-to-tap.svg`,compose(false)+'\n');
fs.writeFileSync(`${dir}/source-to-tap-mobile.svg`,compose(true)+'\n');
console.log('Built the civic source-to-tap figure in desktop and phone layouts.');
