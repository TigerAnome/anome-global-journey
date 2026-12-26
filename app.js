'use strict';
let slides=[],current=0;const stage=document.getElementById('stage');const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const logoNames=['Base','Sei','Bitlayer','B² Network','CertiK','Particle Network','Binance','OKX Wallet','HashKey NFT','Gate.io','MEXC','LBank','KuCoin','XT.COM','Toobit','OURBIT','Bitbaby','HOTCOIN','HiBT','PancakeSwap','OpenOcean','Wello','OneBlock+','UPay','OneKey','CoinRank','Google Cloud','CRUST','TinTin','Coinlive','coins.ph','BUZZUP'];
function blocks(s){return s.blocks.map((b,i)=>{const note=b.note||(/^(上图|下图|左图|右图|照片来源|原文节选|图片|配图|截图|来源：|影片|视频发布日期|此页|项目方补充)/.test(b.text)||i===s.blocks.length-1&&/尚未|未核|不代表|不等同/.test(b.text));return b.kind==='heading'?`<h2>${esc(b.text)}</h2>`:`<p class="${note?'note':''}">${esc(b.text)}</p>`}).join('')}
function media(s){return `<div class="media ${s.images.length===2?'two':s.images.length>=3?'three':''}">${s.images.map((m,i)=>`<button class="photo" data-image="${i}" data-page="${s.id}" aria-label="${esc(ui().zoom)} ${esc(m.alt)}"><img src="${m.src}" alt="${esc(m.alt)}" width="${m.width}" height="${m.height}" decoding="async" loading="lazy"></button>`).join('')}</div>`}
function sectionHTML(s){let cls=s.id===1?'cover':s.key==='original-2'?'timeline':s.key==='videos'?'film':s.logos?'logos':s.key==='audit'?'audit':s.key==='base-data'?'dense':s.featured?'milestone':'';let body=media(s)+`<div class="copy">${blocks(s)}</div>`;
if(s.key==='seed-investors'){body=`<div class="copy seed-intro"><h2>${esc(s.blocks[0].text)}</h2><p>${esc(s.blocks[1].text)}</p><h2>${esc(s.blocks[2].text)}</h2></div><div class="seed-grid">${s.images.map((m,i)=>`<div class="seed-card"><div class="seed-mark ${s.investors[i]==='BUZZUP'?'seed-mark-light':''}"><img src="${esc(m.src)}" alt="${esc(s.investors[i])}" loading="lazy"></div><h3>${esc(s.investors[i])}</h3><p>${esc(s.blocks[i+3].text)}</p></div>`).join('')}</div><div class="copy"><p class="note">${esc(s.blocks[9].text)}</p></div>`}
if(s.key==='videos'){body=`<div class="film-intro">${esc(s.blocks[0].text)}</div><div class="video-grid">${s.images.map((m,i)=>`<a class="video-card" href="${esc(s.links[i].url)}" target="_blank" rel="noopener noreferrer"><img src="${m.src}" alt="${esc(s.blocks[i+1].text)}"><div><strong>${esc(s.blocks[i+1].text)}</strong><small>${esc(s.links[i].label.replace('  播放',''))} · ${esc(ui().video)}</small></div></a>`).join('')}</div>`}
if(s.logos){body=`<div class="copy"><p>${esc(s.blocks[0].text)}</p></div><div class="logo-grid">${s.logos.map((m,i)=>`<div class="logo-cell"><img src="${m.src}" alt="${logoNames[i]}" title="${logoNames[i]}" width="${m.width}" height="${m.height}"></div>`).join('')}</div><div class="copy"><p class="note">${esc(s.blocks[1].text)}</p></div>`}
const links=s.key==='videos'?s.links.slice(9):s.links;return `<article id="section-${s.id}" data-section="${s.id}" data-key="${s.key}" class="slide ${cls}" aria-label="${s.id} / ${slides.length} · ${esc(s.title)}"><div class="slide-head"><div><span class="eyebrow">ANOME / ${esc(s.kicker)}</span><h1>${esc(s.title)}</h1></div><span class="slide-number">${String(s.id).padStart(2,'0')} / ${slides.length}</span></div><div class="slide-body">${body}</div><div class="sources"><strong>${esc(ui().sources)}</strong>${links.map(l=>`<a href="${esc(l.url)}" target="_blank" rel="noopener noreferrer">${esc(l.label)}</a>`).join('')}</div></article>`;}
function render(n){
 stage.innerHTML=slides.map(sectionHTML).join('');
 stage.querySelectorAll('[data-image]').forEach(el=>el.onclick=()=>showImage(+el.dataset.image,+el.dataset.page-1));
 requestAnimationFrame(()=>{go(n,false);syncSection()});
}
function syncSection(){
 if(!slides.length)return;
 const top=document.querySelector('.sticky-nav').getBoundingClientRect().bottom+30;
 const sections=[...stage.querySelectorAll('[data-section]')];let index=0;
 for(let i=0;i<sections.length;i++){if(sections[i].getBoundingClientRect().top<=top)index=i;else break}
 current=index;const s=slides[index];
 document.getElementById('progress').style.width=`${Math.min(100,(scrollY/(document.documentElement.scrollHeight-innerHeight||1))*100)}%`;

 const buttons=[...document.querySelectorAll('[data-jump]')];
 buttons.forEach((el,i)=>{const active=s.id>=+el.dataset.jump&&(!buttons[i+1]||s.id<+buttons[i+1].dataset.jump);const changed=active&&!el.classList.contains('active');el.classList.toggle('active',active);if(active)el.setAttribute('aria-current','location');else el.removeAttribute('aria-current');if(changed){const nav=el.parentElement;nav.scrollTo({left:Math.max(0,nav.scrollLeft+el.getBoundingClientRect().left-nav.getBoundingClientRect().left-(nav.clientWidth-el.offsetWidth)/2),behavior:'smooth'})}});
 document.querySelectorAll('#toc-grid button').forEach((el,i)=>el.classList.toggle('active',i===current));
 scheduleSectionURL(s.id);
}
// Navigation must keep working even if mobile Safari throttles History API writes.
let sectionURLTimer;
function scheduleSectionURL(id){
 clearTimeout(sectionURLTimer);
 if(location.hash==='#'+id)return;
 sectionURLTimer=setTimeout(()=>{
  try{const url=new URL(location.href);url.hash=id;if(location.hash!==url.hash)history.replaceState(null,'',url)}catch{}
 },250);
}
let scrollQueued=false;
function queueSectionSync(){
 if(scrollQueued)return;
 scrollQueued=true;
 requestAnimationFrame(()=>{scrollQueued=false;syncSection()});
}
window.addEventListener('scroll',queueSectionSync,{passive:true});
window.addEventListener('resize',queueSectionSync,{passive:true});
window.visualViewport?.addEventListener('resize',queueSectionSync,{passive:true});
stage.addEventListener('load',queueSectionSync,true);
const navObserver=new ResizeObserver(()=>{
 document.documentElement.style.setProperty('--nav-height',document.querySelector('.sticky-nav').getBoundingClientRect().height+'px');
 queueSectionSync();
});navObserver.observe(document.querySelector('.sticky-nav'));
function go(n,smooth=true){n=Math.max(0,Math.min(slides.length-1,n));current=n;const target=document.getElementById(`section-${slides[n].id}`);if(target){const offset=document.querySelector('.sticky-nav').getBoundingClientRect().height+16;window.scrollTo({top:target.getBoundingClientRect().top+scrollY-offset,behavior:smooth&&!matchMedia('(prefers-reduced-motion: reduce)').matches?'smooth':'instant'})}} 
function showImage(i,page=current){const m=slides[page].images[i];document.getElementById('large-image').src=m.src;document.getElementById('large-image').alt=m.alt;document.getElementById('image-caption').textContent=m.alt;document.getElementById('lightbox').showModal()}
document.querySelectorAll('[data-jump]').forEach(el=>el.onclick=()=>go(+el.dataset.jump-1));document.getElementById('contents').onclick=()=>document.getElementById('toc').showModal();document.querySelectorAll('dialog .close').forEach(el=>el.onclick=()=>el.closest('dialog').close());document.querySelectorAll('dialog').forEach(el=>el.addEventListener('click',e=>{if(e.target===el){const r=el.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)el.close()}}));document.getElementById('full').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{}};document.addEventListener('fullscreenchange',()=>document.getElementById('full').textContent=document.fullscreenElement?ui().exit:ui().full);window.addEventListener('hashchange',()=>{if(slides.length)go((parseInt(location.hash.slice(1))||1)-1)});

const languageButton=document.getElementById('language'),languageMenu=document.getElementById('language-menu');
function closeLanguageMenu(restore=false){languageMenu.hidden=true;languageButton.setAttribute('aria-expanded','false');if(restore)languageButton.focus()}
languageButton.onclick=()=>{const open=languageMenu.hidden;languageMenu.hidden=!open;languageButton.setAttribute('aria-expanded',String(open))};
for(const button of languageMenu.querySelectorAll('[data-lang]'))button.onclick=()=>{closeLanguageMenu(true);changeLanguage(button.dataset.lang)};
document.addEventListener('click',e=>{if(!e.target.closest('.language-picker'))closeLanguageMenu()});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!languageMenu.hidden){e.preventDefault();closeLanguageMenu(true)}});

let initialLanguage=new URL(location.href).searchParams.get('lang');
if(!initialLanguage){try{initialLanguage=localStorage.getItem('anome-language-v2')}catch{}}
changeLanguage(initialLanguage||'zh-TW',true);
