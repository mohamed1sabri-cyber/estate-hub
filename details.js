const id=new URLSearchParams(location.search).get('id');
const p=getProperties().find(x=>x.id===id);
const root=document.getElementById('property-detail');
if(!p || (p.status!=='Available' && getCurrentUser()?.email!==p.ownerEmail && getCurrentUser()?.role!=='admin')){
  root.innerHTML='<div class="empty-state"><h2>Property not found</h2><a class="btn btn-gold" href="properties.html">Back to properties</a></div>';
}else{
  const photos=Array.isArray(p.images)&&p.images.length?p.images:[p.image];
  root.innerHTML=`<a class="back-link" href="properties.html">← Back to properties</a>
  <div class="detail-head"><div><span class="eyebrow">${escapeHTML(p.type)} · FOR ${escapeHTML(p.purpose.toUpperCase())}</span><h1>${escapeHTML(p.title)}</h1><p class="muted">⌖ ${escapeHTML(p.location)}</p></div><div class="detail-price"><strong>${formatPrice(p)}</strong><button class="btn btn-outline" id="detail-fav">♡ Save property</button></div></div>
  <img class="detail-hero" id="detail-hero" src="${escapeHTML(photos[0])}" alt="${escapeHTML(p.title)}">
  ${photos.length>1?`<div class="detail-gallery" aria-label="Property photo gallery">${photos.map((src,i)=>`<button type="button" class="gallery-thumb ${i===0?'active':''}" data-photo-index="${i}" aria-label="View photo ${i+1}"><img src="${escapeHTML(src)}" alt="${escapeHTML(p.title)} photo ${i+1}"></button>`).join('')}</div>`:''}
  <div class="detail-layout"><section class="panel"><h2>Property overview</h2><div class="detail-stats"><div><b>${p.beds||'—'}</b><span>Bedrooms</span></div><div><b>${p.baths||'—'}</b><span>Bathrooms</span></div><div><b>${p.area}</b><span>Square metres</span></div><div><b>${escapeHTML(p.type)}</b><span>Property type</span></div></div><h3>About this property</h3><p class="muted">${escapeHTML(p.description||'Contact the listing owner for more information.')}</p><button class="btn btn-outline" id="compare-btn">＋ Add to compare</button></section>
  <aside class="panel contact-owner"><span class="eyebrow">INTERESTED IN THIS PROPERTY?</span><h2>Make it <em>yours.</em></h2><p class="muted">Send an inquiry to express your interest or arrange a viewing.</p><form id="inquiry-form"><label class="field-label">Your name<input name="name" required placeholder="Full name"></label><label class="field-label">Email<input type="email" name="email" required placeholder="you@example.com"></label><label class="field-label">Message<textarea name="message" rows="4">I am interested in ${escapeHTML(p.title)}.</textarea></label><button class="btn btn-gold full-btn">Send inquiry ↗</button></form><p class="tiny muted">Demo inquiry saved locally in this browser.</p></aside></div><section class="panel detail-map-panel"><div class="map-heading"><div><span class="eyebrow">PROPERTY LOCATION</span><h2>Explore the <em>neighbourhood.</em></h2></div></div><div id="detail-map" class="properties-map detail-map"></div><p class="tiny muted" id="detail-map-note"></p></section>`;
  const lat=Number(p.latitude),lng=Number(p.longitude);
  const mapNote=document.getElementById('detail-map-note');
  if(Number.isFinite(lat)&&Number.isFinite(lng)&&Math.abs(lat)<=90&&Math.abs(lng)<=180){
    const detailMap=L.map('detail-map').setView([lat,lng],14);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:'&copy; OpenStreetMap'}).addTo(detailMap);
    L.marker([lat,lng]).addTo(detailMap).bindPopup(escapeHTML(p.title)).openPopup();
    mapNote.textContent='Map data © OpenStreetMap contributors.';
  }else{
    document.getElementById('detail-map').innerHTML='<div class="map-unavailable">Exact map location has not been provided for this listing.</div>';
    mapNote.innerHTML=`<a target="_blank" rel="noopener" href="https://www.openstreetmap.org/search?query=${encodeURIComponent(p.location)}">Search this area on OpenStreetMap ↗</a>`;
  }
  document.querySelectorAll('[data-photo-index]').forEach(btn=>btn.addEventListener('click',()=>{
    document.getElementById('detail-hero').src=photos[Number(btn.dataset.photoIndex)];
    document.querySelectorAll('.gallery-thumb').forEach(x=>x.classList.toggle('active',x===btn));
  }));
  document.getElementById('detail-fav').onclick=()=>{let ids=JSON.parse(localStorage.getItem('eh_favorites')||'[]');ids=ids.includes(p.id)?ids.filter(x=>x!==p.id):[...ids,p.id];localStorage.setItem('eh_favorites',JSON.stringify(ids));document.getElementById('detail-fav').textContent=ids.includes(p.id)?'♥ Saved':'♡ Save property'};
  document.getElementById('compare-btn').onclick=()=>addCompare(p.id);
  document.getElementById('inquiry-form').onsubmit=e=>{
    e.preventDefault();
    const d=Object.fromEntries(new FormData(e.target));
    const user=getCurrentUser();
    if(user?.role==='seller' && user.email===p.ownerEmail){alert('You cannot send an inquiry to your own listing.');return;}
    const inquiries=getInquiries();
    inquiries.unshift({id:'msg_'+Date.now()+'_'+Math.random().toString(36).slice(2,7),...d,senderEmail:(user?.email||d.email).toLowerCase(),senderName:user?.name||d.name,propertyId:p.id,propertyTitle:p.title,ownerEmail:p.ownerEmail||'',date:new Date().toISOString(),status:'New',replies:[]});
    saveInquiries(inquiries);
    alert('Your inquiry has been sent to the property owner. You can track replies from My Account → Messages.');
    e.target.reset();
  };
}
