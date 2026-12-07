import fs from 'node:fs';
import assert from 'node:assert/strict';
let source=fs.readFileSync('content/pagina-original.txt','utf8').replace(/\r/g,'').split(/^## SEÇÃO 01:.*$/m)[1].split('Qual é o próximo passo')[0];
// The recipe card and closing CTA were removed from section 02 at the user's request.
source=source.replace(/(^## SEÇÃO 02:[\s\S]*?)(?=^## SEÇÃO 03:)/m, section=>section.split(/^>/m)[0]);
const html=fs.readFileSync('dist/index.html','utf8');
const punctuation=s=>s.replace(/ — e /g, ', e ').replace(/ — perfeito/g, '. Perfeito').replace(/ — /g, ': ').replace(/…/g, ',');
const normalize=s=>punctuation(s).replaceAll('R$ 27,90','R$ 19,90').replace('Por apenas R$ 14,90','De R$ 14,90 por R$ 10,00').replace(/<[^>]*>/g,' ').replace(/&amp;/g,'&').replace(/[\s*~#>]+/g,' ').trim().replaceAll('PLANO ESSENCIAL','PLANO BÁSICO').replaceAll('QUERO O KIT COMPLETO AGORA','QUERO O PLANO PREMIUM AGORA').replace('KIT COMPLETO SAÚDE CANINA (Mais Vendido 🔥)','PLANO PREMIUM Kit Completo Saúde Canina');
const visible=normalize(html);
let checked=0;
for(let line of source.split('\n')){
 line=line.trim();if(["De ~~R$ 97,00~~ por apenas **R$ 14,90** (ou **R$ 27,90** no Kit Completo)","Menos que um pacote de petisco industrializado. Pagamento único. Acesso vitalício."].includes(line))continue;if(!line||/^## SEÇÃO|^---|^\*\*\[(MÍDIA|MOCKUP|IMAGEM)|^\*\*(Barra de Topo|Headline|Subheadline|Ancoragem)|CARD DE AMOSTRA/.test(line)||/^\| ?---/.test(line))continue;
 let fragments=line.startsWith('|')?line.split('|').slice(1,-1):[line];
 for(let f of fragments){f=f.replace(/^>\s*/,'').replace(/^(\* |\d+\. )/,'').replace('**[BOTÃO CTA]:','').replace(/\[QUERO ([^\]]+)\]/g,'QUERO $1');f=f.replace(' e no seu WhatsApp','');f=normalize(f);if(!f||f.startsWith('Compra 100% segura')||f==='Ideal para testar as primeiras receitas'||f==='SIM! QUERO TESTAR POR 30 DIAS SEM RISCO')continue;assert.ok(visible.includes(f),`Copy missing: ${f}`);checked++;}
}
assert.equal((html.match(/<section /g)||[]).length,11);
assert.equal((html.match(/<details>/g)||[]).length,6);
assert.equal((html.match(/class="bonus-mockup"/g)||[]).length,6);
assert.equal((html.match(/<h1>/g)||[]).length,1);
assert.equal((html.match(/data-checkout=/g)||[]).length,2);
for(const match of html.matchAll(/(?:src|href)="(assets\/[^"#]+)"/g))assert.ok(fs.existsSync('dist/'+match[1].split('?')[0]),`Missing asset: ${match[1]}`);
assert.ok(!html.includes('[BOTÃO CTA]'));
assert.ok(!html.includes('class="floating"'));
assert.ok(html.includes('class="premium-badge">MAIS VENDIDO</span>'));
assert.ok(!html.includes('PLANO ESSENCIAL'));
assert.ok(!html.includes('WhatsApp'));
assert.ok(html.indexOf('class="topbar"') > html.indexOf('QUERO AS 100 RECEITAS AGORA'));
assert.ok(!html.split('<body>')[1].includes('—'));
console.log(`Verified ${checked} copy fragments; 11 sections, 6 FAQs, 6 bonus mockups, two checkout buttons and all local assets.`);

assert.equal((html.match(/src="assets\/mockup-kit-completo-v1-w720.webp"/g)||[]).length,1);

for(const tag of html.matchAll(/<img\b[^>]*>/g)){assert.ok(/width="\d+"/.test(tag[0])&&/height="\d+"/.test(tag[0]),'Image dimensions missing');}
assert.ok(!html.includes('fonts.googleapis.com'));
assert.ok(html.includes('data-srcset='));
assert.ok(html.includes('fetchpriority="high"'));
