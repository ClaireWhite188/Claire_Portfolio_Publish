'use strict';
const projects = Array.isArray(window.PORTFOLIO_PROJECTS) ? window.PORTFOLIO_PROJECTS : [];
const grid = document.querySelector('#project-grid');
const dialog = document.querySelector('#project-dialog');
const content = document.querySelector('#dialog-content');
const filters = [...document.querySelectorAll('.filter')];
const esc = s => String(s ?? '').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const safeAsset = path => typeof path === 'string' && /^assets\/[a-zA-Z0-9_./-]+$/.test(path) && !path.includes('..') ? path : '';
const safeLink = url => {try { const u = new URL(url, location.href); return ['https:','http:'].includes(u.protocol) ? u.href : ''; } catch {return '';}};
const coverHTML = (p,large=false) => {const asset=safeAsset(p.cover);return asset?`<img src="${esc(asset)}" alt="${esc(p.title)} project preview" loading="lazy">`:`<div class="cover-placeholder"><span class="cover-glyph">✳</span><span class="cover-name">${esc(p.title)}</span></div>`;};
function renderProjects(category='All'){
  grid.replaceChildren();
  const shown=projects.filter(p=>category==='All'||p.category===category);
  document.querySelector('#project-empty').hidden=shown.length>0;
  shown.forEach(p=>{
    const card=document.createElement('article');card.className='project-card';
    const button=document.createElement('button');button.type='button';button.className='project-link';button.setAttribute('aria-label',`View ${p.title} case study`);
    button.innerHTML=`<div class="project-cover">${coverHTML(p)}<span class="cover-corner">${esc(p.category)}</span></div><div class="project-info"><div><h3>${esc(p.title)}</h3><p>${esc(p.summary)}</p></div><span class="project-arrow" aria-hidden="true">↗</span></div>`;
    button.addEventListener('click',()=>openProject(p.slug));card.append(button);grid.append(card);
  });
}
function openProject(slug,updateURL=true){
  const p=projects.find(item=>item.slug===slug);if(!p)return;
  const fields=[['The challenge',p.problem],['My process',p.process],['Testing & feedback',p.testing],['Outcome',p.outcome],['Reflection',p.reflection]];
  const sections=fields.filter(([,v])=>v).map(([name,value])=>`<section class="case-section"><h3>${esc(name)}</h3><p>${esc(value)}</p></section>`).join('');
  const galleryItems=(p.images||[]).map((img,i)=>{const src=safeAsset(typeof img==='string'?img:img.src);const alt=typeof img==='string'?`${p.title} image ${i+1}`:(img.alt||`${p.title} image ${i+1}`);const caption=typeof img==='string'?'':(img.caption||'');return src?{src,alt,caption}:null;}).filter(Boolean);
  const gallery=galleryItems.length?`<section class="case-gallery" aria-label="${esc(p.title)} image gallery"><div class="gallery-heading"><h3>Project gallery</h3><span>${galleryItems.length} image${galleryItems.length===1?'':'s'} · Select to enlarge</span></div><div class="gallery-grid">${galleryItems.map((img,i)=>`<button class="gallery-thumb" type="button" data-gallery-index="${i}" aria-label="Enlarge image ${i+1}: ${esc(img.alt)}"><img src="${esc(img.src)}" alt="${esc(img.alt)}" loading="lazy"><span>${esc(img.caption||`Image ${i+1}`)}</span></button>`).join('')}</div></section>`:`<section class="case-gallery gallery-empty"><h3>Project gallery</h3><p>Project images coming soon.</p></section>`;
  const links=(p.links||[]).map(l=>{const href=safeLink(l.url);return href?`<a href="${esc(href)}" target="_blank" rel="noopener noreferrer">${esc(l.label||'View project')} ↗</a>`:''}).join('');
  content.innerHTML=`<article class="case-content"><p class="eyebrow">${esc(p.category)} / CASE STUDY</p><h2 id="dialog-title">${esc(p.title)}</h2><p class="case-summary">${esc(p.summary)}</p><div class="case-hero">${coverHTML(p,true)}</div><section class="case-section"><h3>Overview</h3><p>${esc(p.overview||'')}</p></section>${gallery}${sections}${links?`<div class="case-links">${links}</div>`:''}</article>`;
  content.querySelectorAll('[data-gallery-index]').forEach(btn=>btn.addEventListener('click',()=>openGallery(galleryItems,Number(btn.dataset.galleryIndex))));
  if(!dialog.open)dialog.showModal(); dialog.scrollTop=0;if(updateURL)history.pushState({project:slug},'',`#project/${encodeURIComponent(slug)}`);
}
let activeGallery=[];let activeImage=0;
const lightbox=document.createElement('div');lightbox.className='gallery-lightbox';lightbox.hidden=true;
lightbox.innerHTML=`<div class="lightbox-bar"><span class="lightbox-count" aria-live="polite"></span><button type="button" class="lightbox-close" aria-label="Close enlarged image">✕ Close</button></div><div class="lightbox-stage"><button type="button" class="lightbox-prev" aria-label="Previous image">‹</button><figure><img alt=""><figcaption></figcaption></figure><button type="button" class="lightbox-next" aria-label="Next image">›</button></div>`;
dialog.append(lightbox);
let galleryReturnFocus=null;
function renderGalleryImage(){const item=activeGallery[activeImage];if(!item)return;lightbox.querySelector('img').src=item.src;lightbox.querySelector('img').alt=item.alt;lightbox.querySelector('figcaption').textContent=item.caption||item.alt;lightbox.querySelector('.lightbox-count').textContent=`${activeImage+1} / ${activeGallery.length}`;const multi=activeGallery.length>1;lightbox.querySelector('.lightbox-prev').hidden=!multi;lightbox.querySelector('.lightbox-next').hidden=!multi;}
function openGallery(items,index){activeGallery=items;activeImage=index;galleryReturnFocus=document.activeElement;renderGalleryImage();lightbox.hidden=false;document.body.classList.add('lightbox-open');lightbox.querySelector('.lightbox-close').focus();}
function closeGallery(){lightbox.hidden=true;document.body.classList.remove('lightbox-open');if(galleryReturnFocus?.isConnected)galleryReturnFocus.focus();}
function moveGallery(delta){activeImage=(activeImage+delta+activeGallery.length)%activeGallery.length;renderGalleryImage();}
lightbox.querySelector('.lightbox-close').addEventListener('click',closeGallery);
lightbox.querySelector('.lightbox-prev').addEventListener('click',()=>moveGallery(-1));
lightbox.querySelector('.lightbox-next').addEventListener('click',()=>moveGallery(1));
lightbox.addEventListener('click',e=>{if(e.target===lightbox||e.target.classList.contains('lightbox-stage'))closeGallery();});
document.addEventListener('keydown',e=>{if(lightbox.hidden)return;if(e.key==='Escape'){e.preventDefault();e.stopPropagation();closeGallery();}if(e.key==='ArrowLeft')moveGallery(-1);if(e.key==='ArrowRight')moveGallery(1);if(e.key==='Tab'){const controls=[...lightbox.querySelectorAll('button:not([hidden])')];const first=controls[0],last=controls[controls.length-1];if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus();}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus();}}},true);
function closeProject(updateURL=true){if(!lightbox.hidden)closeGallery();if(dialog.open)dialog.close();if(updateURL&&location.hash.startsWith('#project/'))history.replaceState(null,'','#work');}
filters.forEach(btn=>btn.addEventListener('click',()=>{filters.forEach(b=>{b.classList.toggle('active',b===btn);b.setAttribute('aria-pressed',String(b===btn));});renderProjects(btn.dataset.filter);}));
document.querySelector('.close-dialog').addEventListener('click',()=>closeProject());
dialog.addEventListener('cancel',e=>{e.preventDefault();if(!lightbox.hidden)closeGallery();else closeProject();});
dialog.addEventListener('click',e=>{if(e.target===dialog)closeProject();});
document.querySelector('#dialog-home').addEventListener('click',()=>closeProject(false));
const menu=document.querySelector('#menu-toggle'),nav=document.querySelector('#main-nav');
menu.addEventListener('click',()=>{const open=nav.classList.toggle('open');menu.setAttribute('aria-expanded',String(open));});
nav.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>{nav.classList.remove('open');menu.setAttribute('aria-expanded','false');}));
document.querySelector('#year').textContent=new Date().getFullYear();
// Add your profile URLs here; empty values keep the links hidden.
const socialLinks={linkedin:'',github:''};
Object.entries(socialLinks).forEach(([key,url])=>{const link=document.querySelector(`#${key}-link`);const href=url&&safeLink(url);if(href){link.href=href;link.hidden=false;}});
renderProjects();
function syncRoute(){const slug=location.hash.startsWith('#project/')?decodeURIComponent(location.hash.slice(9)):null;if(slug){if(!dialog.open)openProject(slug,false);}else if(dialog.open)closeProject(false);}
window.addEventListener('popstate',syncRoute);window.addEventListener('hashchange',syncRoute);syncRoute();
