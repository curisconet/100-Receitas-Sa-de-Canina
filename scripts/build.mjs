import fs from 'node:fs';
import path from 'node:path';
const root=process.cwd();
const source=fs.readFileSync('content/pagina-original.txt','utf8').replace(/\r/g,'');
const sections=source.split(/^## SEÇÃO \d+:.*$/m).slice(1).map(s=>s.split('Qual é o próximo passo')[0].trim());
const esc=s=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
const punctuation=s=>s.replace(/ — e /g, ', e ').replace(/ — perfeito/g, '. Perfeito').replace(/ — /g, ': ').replace(/…/g, ',');
const inline=s=>esc(punctuation(s).replace(' e no seu WhatsApp','')).replace(/~~(.*?)~~/g,'<del>$1</del>').replace(/\*\*(.*?)\*\*/g,'<strong>$1</strong>').replace(/\*([^*]+)\*/g,'<em>$1</em>');
const icons={bowl:'<path d="M3 10h18c0 6-4 10-9 10S3 16 3 10Z"/><path d="M8 3v3m4-4v4m4-3v3"/>',calendar:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4m10-4v4M3 11h18m-13 4h3m3 0h3"/>',alert:'<path d="m12 3 10 18H2Z"/><path d="M12 9v5m0 3v1"/>',pot:'<path d="M5 8h14v11H5Zm-3 3h3m14 0h3M4 5h16M10 3h4"/>',swap:'<path d="M3 7h17m-4-4 4 4-4 4M21 17H4m4-4-4 4 4 4"/>',tag:'<path d="M3 3h8l10 10-8 8L3 11Z"/><circle cx="7" cy="7" r="1"/>',cake:'<path d="M4 12h16v9H4Zm0 4c3 3 5-3 8 0s5-3 8 0M8 12V8m8 4V8m-4 4V5"/><path d="m12 2-1 2h2Z"/>'};
const icon=name=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[name]||icons.bowl}</svg>`;
const brand=`<div class="brand">${icon('bowl')}<span>100 RECEITAS<br>SAÚDE CANINA</span></div>`;
const cta=(text,target)=>target?`<button class="cta" type="button" data-checkout="${target}">${inline(text)}</button>`:`<a class="cta" href="#planos">${inline(text)}</a>`;
function render(text){
 let out='',paragraph=[],list=[],ordered=false;
 const flushP=()=>{if(paragraph.length){out+=`<p>${inline(paragraph.join('\n'))}</p>`;paragraph=[];}};
 const flushL=()=>{if(list.length){out+=`<${ordered?'ol':'ul'}>${list.map(x=>`<li>${inline(x)}</li>`).join('')}</${ordered?'ol':'ul'}>`;list=[];}};
 for(let line of text.split('\n')){line=line.trim();
  if(!line||line==='---'){flushP();flushL();continue;}
  if(/^\*\*\[(MÍDIA|MOCKUP|IMAGEM)/.test(line)||/^\*\*(Barra de Topo|Headline|Subheadline|Ancoragem)/.test(line)){flushP();continue;}
  if(line.startsWith('**[BOTÃO CTA]:')){flushP();flushL();out+=cta(line.replace('**[BOTÃO CTA]:','').replace(/\*\*$/,'').trim());continue;}
  const heading=line.match(/^(#{1,4}) (.*)/);if(heading){flushP();flushL();let level=heading[1].length===1?1:heading[1].length===3?2:3;out+=`<h${level}>${inline(heading[2])}</h${level}>`;continue;}
  const item=line.match(/^(?:\* |\d+\. )(.*)/);if(item){flushP();if(list.length&&ordered!==/^\d/.test(line))flushL();ordered=/^\d/.test(line);list.push(item[1]);continue;}
  flushL();paragraph.push(line);
 }flushP();flushL();return out;
}
const image=(file,alt,cls='')=>`<img class="${cls}" src="assets/${file}" alt="${alt}" width="1536" height="1024" loading="lazy" decoding="async">`;
const book=`<figure class="product-book"><img src="assets/capa-guia.png" alt="Capa do Guia Visual 100 Receitas Saúde Canina" width="1035" height="1520" loading="lazy" decoding="async"></figure>`;
const sample=sections[1].split('\n').filter(l=>l.startsWith('>')).map(l=>l.replace(/^> ?/,'')).filter(l=>l.trim()&&!l.includes('[CARD DE AMOSTRA')).join('\n');
const sampleLines=sample.split('\n');
const recipe=`<article class="recipe"><div class="tags"><span class="tag">10 MIN</span><span class="tag">3 INGREDIENTES</span></div><h3>${inline(sampleLines[0])}</h3>${image('hero.png','Preparação ilustrativa de bolinhos com frango e cenoura')}${render(sampleLines.slice(1).join('\n'))}</article>`;
const bonusParts=sections[4].split(/\* \*\*🎁 /).slice(1);
const accents=['#1E3F32','#C83E37','#5C6661','#1E3F32','#5C6661','#1E3F32'];
const bonusTitles=['Guia da Mistura Sem Susto','Cartaz Vermelho','Guia de Sobras Seguras','Tabela de Trocas Rápidas','Pote Pronto + Planner','Comemoração & Sorvetes'];
const bonusIcons=['calendar','alert','pot','swap','tag','cake'];
const cover=(i)=>`<div class="cover" style="--accent:${accents[i]}"><span class="tag">BÔNUS ${String(i+1).padStart(2,'0')}</span>${icon(bonusIcons[i])}<b>${bonusTitles[i]}</b><small>100 RECEITAS<br>SAÚDE CANINA</small></div>`;
const bonusGrid=`<div class="bonuses">${bonusParts.map((b,i)=>{const [title,...rest]=b.split('\n');return `<article class="bonus">${cover(i)}<h3>${inline('🎁 '+title.replace(/\*\*:?$/,''))}</h3>${render(rest.join('\n'))}</article>`;}).join('')}</div>`;
const tableRows=sections[5].split('\n').filter(l=>l.startsWith('|')).filter(l=>!l.includes('---')).map(l=>l.split('|').slice(1,-1).map(v=>v.trim()));
const plans=`<div class="plans">${[0,1].map(i=>`<article class="plan ${i?'featured':''}">${i?'<span class="premium-badge">MAIS VENDIDO</span>':''}<h3>${i?'PLANO PREMIUM<span class="plan-subtitle">Kit Completo Saúde Canina</span>':'PLANO BÁSICO'}</h3><p>${inline(tableRows[1][i])}</p><ul>${tableRows.slice(2,-2).filter(row=>row[i]).map(row=>`<li>${inline(row[i])}</li>`).join('')}</ul><p class="price">${inline(tableRows.at(-2)[i])}</p>${cta(i?'QUERO O PLANO PREMIUM AGORA':'QUERO O PLANO BÁSICO',i?'completo':'essencial')}</article>`).join('')}</div>`;
const faq=sections[7].split(/(?=^\*\*\d+\. )/m).filter(s=>/^\*\*\d/.test(s)).map(s=>{const [q,...a]=s.trim().split('\n');return `<details><summary>${inline(q.replace(/^\*\*|\*\*$/g,''))}</summary>${render(a.join('\n').replace(/---/g,''))}</details>`;}).join('');
const topbar=sections[0].match(/^✓.*$/m)[0];
let hero=sections[0].replace(topbar,'').replace('*Compra 100% segura · Receba na hora no seu e-mail e WhatsApp*','');
const [heroBefore,heroAfter]=hero.split(/^\*\*\[MÍDIA PRINCIPAL\].*$/m);
const section=(content,cls='',id='')=>`<section class="${cls}" ${id?`id="${id}"`:''}><div class="wrap">${content}</div></section>`;
const head=title=>`<!doctype html><html lang="pt-BR"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="theme-color" content="#1E3F32"><title>${title}</title><meta name="description" content="Guia Visual 100 Receitas Saúde Canina. Receitas caseiras com até 4 ingredientes, fichas visuais e seis ferramentas práticas para a rotina."><link rel="icon" href="assets/favicon.svg" type="image/svg+xml"><link rel="stylesheet" href="assets/tokens.css"><link rel="stylesheet" href="assets/style.css"><link rel="stylesheet" href="assets/refinement.css"></head><body>`;
let html=head('100 Receitas Saúde Canina — Guia Visual');
html+=`<main>`;
html+=section(brand+render(heroBefore)+`<figure class="hero-photo"><img src="assets/hero.png" alt="Mockup ilustrativo do guia no celular, com ingredientes na bancada e cachorro junto à tigela" width="1536" height="1024" fetchpriority="high"></figure>`+render(heroAfter)+`<div class="topbar">${topbar}</div>`,'hero');
const sampleStart=sections[1].split(/^>/m)[0];
const sampleEnd=sections[1].slice(sections[1].indexOf('Viu só?'));
html+=section('<div class="section-rule"></div>'+render(sampleStart)+recipe+render(sampleEnd),'sample');
html+=section(render(sections[2]),'pain');
html+=section('<div class="section-rule"></div>'+render(sections[3]),'dark solution');
const productIntro=sections[4].split('### E garantindo')[0];
const bonusHeading=sections[4].match(/^### E garantindo.*$/m)[0];
html+=section(render(productIntro.split('**[MOCKUP')[0])+book+render(productIntro.slice(productIntro.indexOf('####')))+render(bonusHeading)+bonusGrid,'deliverables');
html+=section(render(sections[5].split('|')[0])+plans,'dark','planos');
html+=section('<div class="guarantee"><div class="seal"><b>30</b>DIAS DE GARANTIA</div>'+render(sections[6])+'</div>','guarantee-section');
html+=section('<h2>Perguntas frequentes</h2>'+faq,'faq');
html+=section(image('final.png','Imagem ilustrativa de cachorro feliz junto a uma tigela limpa','final-photo')+render(sections[8]).replace('href="#planos"','href="#planos"'),'closing');
html+=`</main><footer class="footer">${brand}<p>© 2026 · 100 Receitas Saúde Canina</p></footer><script src="assets/app.js"></script></body></html>`;
fs.mkdirSync('dist',{recursive:true});fs.cpSync('assets','dist/assets',{recursive:true});fs.writeFileSync('dist/index.html',html);
const colors=[['Canvas','#FAF8F5'],['Cards','#FFFFFF'],['Borda','#E6E2D8'],['Floresta','#1E3F32'],['Terracota','#D97736'],['Ação','#24824E'],['Alerta','#C83E37'],['Texto','#1C2420'],['Legendas','#5C6661']];
const swatches=`<div class="swatches">${colors.map(([name,hex])=>`<article class="swatch"><div style="background:${hex}"></div><p><strong>${name}</strong><br>${hex}</p></article>`).join('')}</div>`;
let guide=head('Identidade visual — Saúde Canina');
guide+=`<nav class="guide-nav"><a href="index.html">Página de vendas</a><a href="#paleta">Cores</a><a href="#tipografia">Tipografia</a><a href="#componentes">Componentes</a><a href="#capas">Capas</a><a href="ficha-template.html">Ficha A5</a></nav>`;
guide+=section(brand+'<h1>Comida de verdade.<br>Design com clareza.</h1><p>Identidade visual & Design System · Versão 2.0</p><p>Culinária artesanal limpa, confiança clínica moderna e organização de aplicativo. Uma marca editorial acolhedora, com informação fácil de encontrar na cozinha.</p>');
guide+=section('<h2>A marca</h2><div class="spec-grid"><article class="spec"><h3>Assinatura</h3>'+brand+'<p>Tigela em traço fino + nome em duas linhas. Usar floresta sobre creme ou creme sobre floresta. Área livre mínima: a altura da tigela. Largura mínima sugerida: 180 px. Não distorcer nem adicionar patinhas decorativas.</p></article><article class="spec"><h3>Direção editorial</h3><p>Títulos arredondados e encorpados, inspirados na capa do guia principal. Interfaces com profundidade suave, cantos generosos e vidro translúcido. Negritos em peso 800 com sublinhado terracota discreto. Fotografia com ingredientes reconhecíveis. Nenhum selo de autoridade deve sugerir revisão profissional sem comprovação.</p></article></div>');
guide+=section('<h2>Paleta funcional</h2>'+swatches+'<p>Creme domina os fundos; floresta organiza os capítulos; branco separa as fichas. Terracota é um acento de ingredientes e detalhes. Verde de ação fica reservado a ações. Vermelho identifica exclusivamente alertas e o Cartaz Vermelho.</p><p>Textos pequenos: carvão ou floresta sobre creme; branco sobre verde de ação. Terracota não deve ser usada para texto pequeno sobre branco. Bordas sutis são decorativas, não a única indicação de um controle.</p>','','paleta');
guide+=section('<h2>Nunito encontra Inter.</h2><div class="spec-grid"><article class="spec"><h3>Nunito · 900</h3><p>Títulos: tracking −0,035em; entrelinha 1,12. H1: 34–61 px. H2: 30–45 px. H3: 24 px. Fallback: ui-rounded / system-ui.</p></article><article class="spec"><h3>Inter · 400 / 600 / 800</h3><p>Corpo: 16–18 px / 1,75. Tags e legendas: 14 px. Botões: 15 px / 800. Números: tabulares. Fallback: Arial.</p><div class="tags"><span class="tag">10 MIN</span><span class="tag">100 g</span><span class="tag">3 INGREDIENTES</span></div></article></div>','','tipografia');
guide+=section('<h2>Um sistema, várias aplicações.</h2><div class="spec-grid"><article class="spec"><h3>Ritmo & grid</h3><p>Escala de espaço: 4, 8, 12, 16, 24, 32, 48, 64 e 96 px. Conteúdo central até 1080 px; texto até 740 px. Mobile com margens de 20 px; seções de 60 px. Desktop com seções de 88 px.</p></article><article class="spec"><h3>Cards & controles</h3><p>Cards: raio 28 px, borda branca de 1 px, superfície branca a 74% e sombra suave. Botões: mínimo 56 px, raio 20 px, foco visível de 3 px. Hover verde #1B693E; movimento de 2 px, desativado em reduced motion.</p></article><article class="spec"><h3>Ícones</h3>'+icon('bowl')+'<p>Grid 24 × 24; stroke 1,75; pontas arredondadas, sem preenchimento. Use significado + texto, nunca só cor.</p></article><article class="spec"><h3>Superfícies de vidro</h3><p>Cards translúcidos com blur de 20 px, bordas claras e reflexo interno. Fundos suaves em verde e terracota dão profundidade. Sem botão fixo: as ações acompanham o conteúdo. Fallback opaco em navegadores sem blur.</p></article></div>','','componentes');
guide+=section('<h2>Fotografia & mockups</h2><p>Luz de janela pela manhã. Bancadas de madeira clara ou pedra fosca; cerâmica branca e inox escovado. Flat-lay ou 45°, com textura real dos ingredientes. Cães em ambiente doméstico claro, próximos à tigela. Smartphone legível como demonstração de uso, nunca um mosaico de produtos ilegíveis.</p>'+image('hero.png','Direção visual ilustrativa da marca','final-photo')+'<p>As imagens geradas são ilustrações de apresentação. Fotografias de receitas e depoimentos reais devem ser identificadas e verificadas antes de serem usadas como prova.</p>');
guide+=section('<h2>Ficha tática de cozinha</h2><p>A5: 148 × 210 mm, margens de 10 mm. Digital 9:16: 1080 × 1920 px, margem de 64 px. Ordem: identificação → tempo e ingredientes → foto → lista → preparo → uso e conservação → porte. A versão digital deve manter corpo equivalente a pelo menos 16 px em tela.</p><p>Não reduzir letras para forçar conteúdo: dividir preparos longos. Tempos devem distinguir preparo ativo e cocção. Quantidades por porte são campos editoriais que exigem validação específica da receita.</p>'+`<a class="cta" href="ficha-template.html">Abrir template da ficha</a>`);
guide+=section('<h2>Seis capas. Uma coleção.</h2><p>Grid A5 com margens de 14 mm. Etiqueta superior, ícone central de 64 px, título Nunito de até quatro linhas e assinatura fixa no rodapé. Apenas etiqueta e ícone variam. Floresta e sálvia alternam na coleção; vermelho fica exclusivo para alimentos proibidos.</p><div class="bonuses">'+bonusParts.map((_,i)=>`<article>${cover(i)}</article>`).join('')+'</div>','','capas');
guide+='</body></html>';fs.writeFileSync('dist/design-system.html',guide);
const template=head('Template editorial — Ficha de receita')+`<nav class="guide-nav no-print"><a href="design-system.html">Voltar ao Design System</a><button onclick="window.print()">Imprimir A5</button></nav><article class="recipe"><div class="brand">${icon('bowl')}<span>100 RECEITAS<br>SAÚDE CANINA</span></div><h1 style="font-size:30px">[Nome da receita]</h1><div class="tags"><span class="tag">[TEMPO ATIVO]</span><span class="tag">[TEMPO TOTAL]</span><span class="tag">[N] INGREDIENTES</span></div><div style="padding:35px 10px;background:var(--canvas);border-radius:12px;margin:20px 0">[Fotografia da receita pronta]</div><h3>Ingredientes</h3><p>[Quantidade e ingrediente 1]<br>[Quantidade e ingrediente 2]<br>[Quantidade e ingrediente 3]</p><h3>Como preparar</h3><p>[Passos curtos e numerados. Incluir cocção, resfriamento e textura final.]</p><h3>Como oferecer</h3><div class="portion"><span>P<br>[porção]</span><span>M<br>[porção]</span><span>G<br>[porção]</span></div><p class="micro">[Orientação específica validada. Porte sozinho não define a porção.]</p><h3>Conservação</h3><p>[Recipiente, temperatura e prazo validados.]</p><p class="micro">[Categoria de uso · Restrições · Responsável pela revisão · Versão]</p></article></body></html>`;
fs.writeFileSync('dist/ficha-template.html',template);
fs.writeFileSync('assets/favicon.svg',`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect width="32" height="32" rx="8" fill="#1E3F32"/><path d="M6 13h20c0 7-4 12-10 12S6 20 6 13Zm6-7v3m4-4v4m4-3v3" fill="none" stroke="#FAF8F5" stroke-width="1.75" stroke-linecap="round"/></svg>`);
fs.copyFileSync('assets/favicon.svg','dist/assets/favicon.svg');
console.log('Built landing page, design system and recipe template.');
