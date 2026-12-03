import { mkdir, writeFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
const base = new URL('https://rbp-genai-template.vercel.app/');
const root = resolve(process.argv[2]);
const match = /(?:\/(?:_next\/static\/|logos\/|integrations\/|images\/|videos\/|fonts\/|media\/|assets\/)?[a-zA-Z0-9_.~@/-]+\.(?:css|js|woff2?|png|jpe?g|webp|avif|svg|ico|mp4|webm|glb|gltf|ktx2|wasm|webmanifest))(?=[?\s"'\x60,)<>;]|$)/g;
const seen = new Set();
const queue = [];
function discover(body) {
  for (const [found] of body.matchAll(match)) {
    const path = found.startsWith('/immutable/')
      ? '/_next/static' + found.replace('/immutable/', '/site/')
      : /^\/media\/[^/]+\.woff2?$/.test(found)
        ? '/_next/static/site' + found
        : found;
    if (!seen.has(path) && !path.includes('..') && !path.startsWith('//')) {
      seen.add(path);
      queue.push(path);
    }
  }
}
const html = await fetch(base, {signal:AbortSignal.timeout(20000)});
if (!html.ok) throw Error('HTML '+html.status);
const document = (await html.text()).replace(
  '<head>',
  '<head><script>if(location.protocol==="file:")location.replace("http://127.0.0.1:5180/"+location.hash)</script>',
);
discover(document);
await writeFile(join(root,'index.html'), document);
let saved=0;
const missing=[];
while(queue.length) {
  await Promise.all(queue.splice(0,8).map(async path=>{
    try {
      const r = await fetch(new URL(path,base),{signal:AbortSignal.timeout(35000)});
      if(!r.ok || r.headers.get('content-type')?.includes('text/html')) { missing.push(path); return; }
      const data = Buffer.from(await r.arrayBuffer());
      const file = join(root, path.slice(1));
      await mkdir(dirname(file),{recursive:true});
      await writeFile(file,data);
      saved++;
      if(/\.(?:css|js)$/.test(path)) discover(data.toString('utf8'));
    } catch { missing.push(path); }
  }));
}
console.log(JSON.stringify({saved,missing},null,2));
