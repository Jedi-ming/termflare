'use strict';
const el=id=>document.getElementById(id);
let clip,url;
function makeClip(still){
  return render({title:el('title').value,script:el('script').value,theme:el('theme').value,speed:Number(el('speed').value)||1,still});
}
function refresh(){
  el('status').textContent='';
  if(url) URL.revokeObjectURL(url);
  try {
    clip=makeClip(el('speed').value==='still');
    const blob=new Blob([clip.svg],{type:'image/svg+xml'});
    url=URL.createObjectURL(blob);
    el('preview').src=url;
    el('mode').textContent=clip.seconds ? 'SVG · Infinite loop' : 'SVG · Still';
    el('preview').alt=el('script').value;
    el('meta').textContent=clip.seconds+' s  ·  '+(blob.size/1024).toFixed(1)+' KB';
    el('error').textContent='';
  }catch(error){
    clip=null;
    el('meta').textContent='';
    el('error').textContent=error.message;
  }
  el('preview').hidden=el('download').disabled=el('png').disabled=el('copy').disabled=!clip;
}
function example(){
  el('title').value='vibegit / local demo';
  el('script').value='$ npm run demo\n✓ Created a temporary Git repo\n$ vg checkpoint create --local\n✓ Saved two files\n$ vg rewind ce5d5d77\n✓ Restored hello-world';
  el('theme').value='Ink';
  el('speed').value=matchMedia('(prefers-reduced-motion: reduce)').matches?'still':'1';
  refresh();
}
function download(href,name){
  const link=document.createElement('a');
  link.href=href;link.download=name;link.click();
}
el('download').onclick=()=>download(url,'terminal.svg');
el('png').onclick=async()=>{
  const image=new Image();
  const source=URL.createObjectURL(new Blob([makeClip(true).svg],{type:'image/svg+xml'}));
  try{
    image.src=source;
    await image.decode();
    const canvas=document.createElement('canvas');
    canvas.width=image.naturalWidth*2;
    canvas.height=image.naturalHeight*2;
    canvas.getContext('2d').drawImage(image,0,0,canvas.width,canvas.height);
    const png=await new Promise(resolve=>canvas.toBlob(resolve));
    const href=URL.createObjectURL(png);
    download(href,'terminal.png');
    setTimeout(()=>URL.revokeObjectURL(href),30000);
    el('status').textContent='Full transcript · '+canvas.width+' × '+canvas.height+' px';
  }catch{el('status').textContent='PNG unavailable. Download the still SVG instead.';}
  finally{URL.revokeObjectURL(source);}
};
el('copy').onclick=async()=>{
  try{await navigator.clipboard.writeText(clip.svg);el('status').textContent='SVG copied.';}
  catch{el('status').textContent='Clipboard unavailable. Download the SVG instead.';}
};
document.querySelector('.editor').oninput=refresh;
el('reset').onclick=example;
el('replay').onclick=refresh;
example();
