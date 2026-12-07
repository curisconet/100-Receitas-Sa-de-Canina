import { createHash } from 'node:crypto';
import fs from 'node:fs';
const manifest=JSON.parse(fs.readFileSync('assets/image-manifest.json','utf8'));
const css=['tokens.css','style.css','refinement.css'].map(f=>fs.readFileSync('assets/'+f,'utf8').replace(/@import\s+url\([^)]*\);/g,'')).join('\n');
const fonts=`@font-face{font-family:Nunito;font-style:normal;font-weight:200 1000;font-display:swap;src:url(assets/nunito-latin-variable.woff2) format('woff2')}@font-face{font-family:Inter;font-style:normal;font-weight:100 900;font-display:swap;src:url(assets/inter-latin-variable.woff2) format('woff2')}`;
export function optimizeHTML(html){
 html=html.replace(/<link rel="stylesheet" href="assets\/(?:tokens|style|refinement)\.css">/g,'');
 html=html.replace('</head>',`<link rel="preload" href="assets/nunito-latin-variable.woff2" as="font" type="font/woff2" crossorigin><link rel="preload" href="assets/inter-latin-variable.woff2" as="font" type="font/woff2" crossorigin><style>${fonts+css}</style></head>`);
 if(html.includes('abertura-antes-depois.png')) html=html.replace('<meta name="viewport" content="width=device-width,initial-scale=1">', '<meta name="viewport" content="width=device-width,initial-scale=1"><link rel="preconnect" href="https://tracking.utmify.com.br"><link rel="preload" as="image" type="image/avif" href="assets/abertura-antes-depois-w800.avif" imagesrcset="assets/abertura-antes-depois-w480.avif 480w, assets/abertura-antes-depois-w800.avif 800w, assets/abertura-antes-depois-w1200.avif 1200w" imagesizes="(max-width: 700px) calc(100vw - 40px), 800px" fetchpriority="high">');
 html=html.replace(/<img\b[^>]*>/g,tag=>{
  const file=tag.match(/src="assets\/([^"]+)"/)?.[1], m=manifest[file];if(!m)return tag;
  const hero=file==='abertura-antes-depois.png';
  const deferred=!hero && html.includes('assets/app.js');
  const sizes=hero?'(max-width: 700px) calc(100vw - 40px), 800px':file.startsWith('pagina-demonstrativa')?'(max-width: 460px) 78vw, 360px':file.startsWith('depoimento')?'(max-width: 460px) 65vw, 290px':/mockup-0/.test(file)?'340px':file.includes('kit-completo')?'420px':file.startsWith('problema')?'280px':'(max-width: 700px) calc(100vw - 80px), 560px';
  const fallback=m.variants.at(-1).file;
  const srcset=m.variants.map(v=>`assets/${v.file} ${v.width}w`).join(', ');
  tag=tag.replace(/\s(?:width|height|decoding)="[^"]*"/g,'').replace(`src="assets/${file}"`,`${deferred?'data-src':'src'}="assets/${fallback}" ${deferred?'data-srcset':'srcset'}="${srcset}" sizes="${sizes}"`);
  tag=tag.replace('>',` width="${m.width}" height="${m.height}" decoding="async">`);
  if(deferred)tag=tag.replace('loading="lazy"','loading="eager"');
  if(hero){
   const avifset=[480,800,1200].map(w=>'assets/abertura-antes-depois-w'+w+'.avif '+w+'w').join(', ');
   tag='<picture><source type="image/avif" srcset="'+avifset+'" sizes="'+sizes+'">'+tag+'</picture>';
  }
  return tag;
 });
 return html.replace('src="assets/app.js"','defer src="assets/app.js?v='+createHash('sha256').update(fs.readFileSync('assets/app.js')).digest('hex').slice(0,12)+'"');
}
