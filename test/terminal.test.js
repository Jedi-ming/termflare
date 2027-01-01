const test = require('node:test');
const assert = require('node:assert/strict');
const {render} = require('../core.js');
const base = {title:'demo', script:'$ node demo.js\nhello-world', theme:'Ink', speed:1};

test('exports a standalone animated SVG with an accessible description', () => {
  const {svg, seconds} = render(base);
  assert.match(svg, /^<svg /);
  assert.match(svg, /<desc>/);
  assert.match(svg, /hello-world/);
  assert.match(svg, /@keyframes/);
  assert.match(svg, /prefers-reduced-motion/);
  assert.ok(seconds > 1 && render({...base, speed:2}).seconds < seconds);
});
test('keeps untrusted terminal output inert and XML valid', () => {
  const {svg} = render({...base, title:'</title><script>',script:'$ test\n\u001b[32m</text><image href="https://example.org">&\u0000'});
  assert.doesNotMatch(svg, /<(script|image)|\u001b|\u0000|32m/);
  assert.match(svg, /&lt;image/);
});
test('bounds the layout, handles wide characters, and rejects empty input', () => {
  assert.throws(()=>render({...base,script:' \n'}));
  assert.throws(()=>render({...base,script:'a\n'.repeat(80)}));
  assert.throws(()=>render({...base,script:'界'.repeat(45*24+1)}));
  assert.match(render({...base,script:'$ 你好\r\nOK'}).svg,/你好/);
});
test('still mode does not depend on the SVG viewer motion setting',()=>{
 const clip=render({...base,still:true});
 assert.equal(clip.seconds,0);
 assert.doesNotMatch(clip.svg,/@keyframes/);
});
test('wraps a long log without losing CJK text or changing the accessible transcript',()=>{
  const line='a'.repeat(89)+'中文 <ok>';
  const {svg}=render({...base,script:line,still:true});
  assert.match(svg,/<desc>a{89}中文 &lt;ok&gt;<\/desc>/);
  assert.match(svg,/>a{89}<\/text><text [^>]+>中文 &lt;ok&gt;<\/text>/);
  assert.throws(()=>render({...base,script:'a'.repeat(90*24+1)}),/24/);
});
test('keeps a combined accent and a joined emoji together when wrapping',()=>{
  const line='a'.repeat(89)+'e\u0301👩‍💻';
  const {svg}=render({...base,script:line});
  assert.match(svg,/>a{89}e\u0301<\/text><text [^>]+>👩‍💻<\/text>/);
});
