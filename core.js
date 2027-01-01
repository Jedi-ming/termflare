'use strict';
const themes = {
  Ink: ['#ffb755','#fa604e','#391a4f','#171720','#ffb168','#97ebbf','#f8f4ef'],
  Tide: ['#72ead4','#479de3','#273276','#061d32','#6cd9fa','#a4f6c1','#eaf7ff'],
  Paper: ['#d6ceff','#a7a2f5','#5055b4','#faf9ff','#6b38be','#067659','#20223e']
};

function clean(text) {
  return text.toWellFormed().replace(/\x1b\[[0-?]*[ -/]*[@-~]/g,'')
    .replace(/[\x00-\x08\x0b-\x1f\x7f\ufffe\uffff]/g,'').replace(/\t/g,'    ');
}
function xml(text) {
  return text.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
}
const graphemes=new Intl.Segmenter();
function wrap(text,limit) {
  const lines=[];
  let line='',cols=0;
  for(const {segment} of graphemes.segment(text)){
    const size=/[\u1100-\u115f\u2e80-\ua4cf\uac00-\ud7a3\uf900-\ufaff\uff01-\uff60\u{1f000}-\u{3ffff}]/u.test(segment)?2:1;
    if(segment==='\n'||cols+size>limit){
      lines.push({line,cols});
      line='';cols=0;
      if(segment==='\n')continue;
    }
    line+=segment;cols+=size;
  }
  lines.push({line,cols});
  return lines;
}
function render({title,script,theme,speed,still=false}) {
  if (script.length>5000 || ![0.5,1,1.5,2].includes(speed) || !Object.hasOwn(themes,theme)) throw Error('Check the theme, speed and 5,000 character limit.');
  title = clean(title).replaceAll('\n',' ').trim() || 'Terminal';
  const content=clean(script).replace(/^\n+|\n+$/g,'');
  const lines=wrap(content,90);
  if (!content.trim()) throw Error('Enter at least one command or line of output.');
  if (lines.length>24) throw Error('Keep the clip to 24 rows after wrapping at 90 columns.');
  if (wrap(title,44).length>1) throw Error('Shorten the window title to 44 columns.');
  const longest=Math.max(...lines.map(row=>row.cols));
  const [a,b,c,bg,prompt,ok,fg]=themes[theme];
  const width=Math.max(820,longest*15+176);
  const height=Math.max(442,220+lines.length*37);
  let clock=0.2;
  const rows=lines.map(({line,cols})=>{
    const command=line.startsWith('$ ');
    const time=command?Math.max(.38,cols*.042):.12;
    const start=clock;
    clock+=time+(command ? .32 : .19);
    return {line,cols,command,start,end:start+time};
  });
  const length=clock+2.2, pct=time=>(100*time/length).toFixed(3)+'%';
  const seconds=still ? 0 : +(length/speed).toFixed(2);
  let styles='',clips='',text='';
  rows.forEach(({line,cols,command,start,end},i)=>{
    const y=171+i*37, ink=command?prompt:/^(✓|PASS|OK\b)/.test(line)?ok:fg;
    const w=Math.max(1,cols*15+4);
    const easing=command?'steps('+cols+',end)':'linear';
    if(!still) styles+=`@keyframes line${i}{0%,${pct(start)}{transform:scaleX(0)}${pct(end)},100%{transform:scaleX(1)}}#r${i}{animation:line${i} ${seconds}s ${easing} infinite}`;
    clips+=`<clipPath id="c${i}"><rect id="r${i}" y="${y-29}" width="${w}" height="38"/></clipPath>`;
    text+=`<text x="0" y="${y}" fill="${ink}" clip-path="url(#c${i})">${xml(line)}</text>`;
  });
  const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-labelledby="name description">
<title id="name">${xml(title)}</title><desc>${xml(content)}</desc>
<defs>
<linearGradient id="base" x2="1" y2=".8"><stop stop-color="${a}"/><stop offset=".53" stop-color="${b}"/><stop offset="1" stop-color="${c}"/></linearGradient>
<pattern id="dots" width="9" height="9" patternUnits="userSpaceOnUse"><circle cx="3" cy="3" r=".8" fill="white" opacity=".24"/></pattern>
${clips}</defs><style>${styles}@media(prefers-reduced-motion:reduce){clipPath rect{animation:none!important}}</style>
<rect width="100%" height="100%" rx="20" fill="url(#base)"/><rect width="100%" height="100%" rx="20" fill="url(#dots)"/>
<rect x="48" y="61" width="${width-96}" height="${height-96}" rx="18" opacity=".17"/>
<rect x="48" y="48" width="${width-96}" height="${height-96}" rx="18" fill="${bg}"/>
<path d="M48 116H${width-48}" stroke="${fg}" opacity=".13"/>
<circle cx="81" cy="82" r="7" fill="#ff7065"/><circle cx="105" cy="82" r="7" fill="#ffbd56"/><circle cx="129" cy="82" r="7" fill="#60d696"/>
<text x="50%" y="89" fill="${fg}" opacity=".82" text-anchor="middle" font-family="monospace" font-size="18">${xml(title)}</text>
<g transform="translate(80 0)" font-family="Menlo,Consolas,monospace" font-size="23" xml:space="preserve">${text}</g></svg>`;
  return {svg,seconds};
}
if (typeof module !== 'undefined') module.exports = {render};
