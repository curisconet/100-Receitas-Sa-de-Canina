import fs from 'node:fs';
import sharp from 'sharp';
const html=fs.readFileSync('dist/index.html','utf8')+fs.readFileSync('dist/design-system.html','utf8');
const files=fs.existsSync('assets/image-manifest.json') ? Object.keys(JSON.parse(fs.readFileSync('assets/image-manifest.json','utf8'))) : [...new Set([...html.matchAll(/src="assets\/([^"?]+\.(?:png|webp))"/g)].map(m=>m[1]))];
const manifest={};
for(const file of files){
 const input='assets/'+file, meta=await sharp(input).metadata();
 const textImage=/pagina-demonstrativa|depoimento|mockup/.test(file);
 const widths=file==='abertura-antes-depois.png'?[480,800,1200]:textImage?[360,720]:[480,800];
 const variants=[];
 for(const width of widths.filter(w=>w<=meta.width)){
  const output=file.replace(/\.(png|webp)$/,`-w${width}.webp`);
  await sharp(input).resize({width,withoutEnlargement:true}).webp({quality:textImage?86:80,effort:5}).toFile('assets/'+output);
  if(file==='abertura-antes-depois.png') await sharp(input).resize({width}).avif({quality:55,effort:6}).toFile('assets/'+output.replace('.webp','.avif'));
  variants.push({file:output,width,bytes:fs.statSync('assets/'+output).size});
 }
 manifest[file]={width:meta.width,height:meta.height,originalBytes:fs.statSync(input).size,variants};
}
fs.writeFileSync('assets/image-manifest.json',JSON.stringify(manifest,null,2));
for(const name of ['nunito','inter']){
 fs.copyFileSync(`node_modules/@fontsource-variable/${name}/files/${name}-latin-wght-normal.woff2`,`assets/${name}-latin-variable.woff2`);
 fs.copyFileSync(`node_modules/@fontsource-variable/${name}/LICENSE`,`assets/${name}-font-license.txt`);
}
console.log(JSON.stringify({images:files.length,originalBytes:Object.values(manifest).reduce((n,m)=>n+m.originalBytes,0),optimizedLargestBytes:Object.values(manifest).reduce((n,m)=>n+m.variants.at(-1).bytes,0),hero:manifest['abertura-antes-depois.png']},null,2));
