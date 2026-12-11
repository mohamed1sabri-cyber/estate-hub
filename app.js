// Shared navigation and UI helpers for every page.
const isNested = /\/(auth|user|seller|admin)\//.test(location.pathname);
const prefix = isNested ? '../' : '';

function escapeHTML(s=''){
  return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
}
function formatPrice(p){
  return new Intl.NumberFormat('en-US',{style:'currency',currency:p.currency||'USD',maximumFractionDigits:0})
    .format(Number(p.price)||0) + (p.purpose==='Rent'?' / month':'');
}
function getCurrentUser(){
  try { return JSON.parse(localStorage.getItem('eh_current_user')||'null'); }
  catch { return null; }
}
function getInquiries(){
  try { const items=JSON.parse(localStorage.getItem('eh_inquiries')||'[]'); return Array.isArray(items)?items:[]; }
  catch { return []; }
}
function saveInquiries(items){ localStorage.setItem('eh_inquiries',JSON.stringify(items)); }
function inboxCount(user){
  if(!user) return 0;
  const items=getInquiries();
  if(user.role==='seller') return items.filter(m=>m.ownerEmail===user.email && m.status==='New').length;
  if(user.role==='buyer') return items.filter(m=>m.senderEmail===user.email && Array.isArray(m.replies) && m.replies.some(r=>!r.seenByBuyer)).length;
  return 0;
}
function roleHome(role){
  if(role==='admin') return prefix+'admin/dashboard.html';
  if(role==='seller') return prefix+'seller/dashboard.html';
  return prefix+'user/profile.html';
}
function accountLinks(user){
  if(!user) return `<a href="${prefix}auth/login.html">Sign in</a><a href="${prefix}auth/register.html">Create account</a>`;
  if(user.role==='admin') return `<a href="${prefix}admin/dashboard.html">Admin dashboard</a>`;
  if(user.role==='seller') return `<a href="${prefix}seller/dashboard.html">Seller dashboard ${inboxCount(user)?`<span class=\"nav-count\">
    ${inboxCount(user)}</span>`:''}</a><a href="${prefix}seller/add-property.html">Add a property</a><a href="${prefix}user/profile.html">My profile</a>`;
  return `<a href="${prefix}user/profile.html">My profile</a><a href="${prefix}user/messages.html">Messages 
  ${inboxCount(user)?`<span class=\"nav-count\">${inboxCount(user)}</span>`:''}
  </a><a href="${prefix}user/favorites.html">Saved properties</a><a href="${prefix}user/compare.html">Compare properties</a>`;
}
function header(){
  const user = getCurrentUser();
  return `<header class="site-header">
    <div class="container nav-wrap">
      <a class="brand" href="${prefix}index.html" aria-label="EstateHub home">
        <span class="brand-mark">E</span><span>ESTATE<span>HUB</span><small>GLOBAL REAL ESTATE</small></span>
      </a>
      <button class="mobile-menu" id="mobile-menu" aria-label="Toggle navigation" aria-expanded="false">☰</button>
      <nav class="main-nav" id="main-nav" aria-label="Main navigation">
        <a href="${prefix}index.html">Home</a>
        <a href="${prefix}properties.html">Properties</a>
        <a href="${prefix}about.html">About</a>
        <a href="${prefix}contact.html">Contact</a>
      </nav>
      <div class="nav-actions">
        <div class="nav-more">
          <button class="nav-more-btn" id="nav-more-btn" aria-expanded="false">${user?'My workspace ⌄':'Account ⌄'}</button>
          <div class="nav-dropdown" id="nav-dropdown">${accountLinks(user)}</div>
        </div>
        ${user
          ? `<a class="nav-account" href="${roleHome(user.role)}">${escapeHTML((user.name||'Account').split(' ')[0])} ↗</a>
             <button class="nav-logout" id="nav-logout">Sign out</button>`
          : `<a class="nav-login" href="${prefix}auth/login.html">Sign in</a>
             <a class="btn btn-gold btn-nav" href="${prefix}auth/register.html">Get started</a>`}
      </div>
    </div>
  </header>`;
}
function footer(){
  const user=getCurrentUser();
  const workspaceTitle=user?.role==='admin'?'Administration':user?.role==='seller'?'Seller workspace':'My account';
  const workspaceLinks=accountLinks(user);
  const extraLinks=user?.role==='admin' || user?.role==='seller' ? '' : `<a href="${prefix}auth/register.html">Create account</a>`;
  const ownerLinks=user?.role==='seller' ? `<a href="${prefix}seller/add-property.html">List a property</a><a href="${prefix}seller/dashboard.html">Seller dashboard</a>` : `<a href="${prefix}auth/register.html">Become a seller</a>`;
  return `<footer class="site-footer">
    <div class="container footer-top">
      <div><a class="brand" href="${prefix}index.html"><span class="brand-mark">E</span><span>ESTATE<span>HUB</span><small>GLOBAL REAL ESTATE</small></span></a><p>Discover exceptional properties.<br>Find your place in the world.</p></div>
      <div><b>Explore</b><a href="${prefix}index.html">Home</a><a href="${prefix}properties.html">All properties</a><a href="${prefix}about.html">About us</a><a href="${prefix}contact.html">Contact</a></div>
      <div><b>${workspaceTitle}</b>${workspaceLinks}${extraLinks}</div>
      <div><b>For property owners</b>${ownerLinks}<p class="muted tiny">A global property experience,<br>designed around you.</p></div>
    </div>
    <div class="container footer-bottom"><span>© 2026 EstateHub. All rights reserved.</span><span>Designed for better living.</span></div>
  </footer>`;
}
document.getElementById('site-header')?.insertAdjacentHTML('beforeend',header());
document.getElementById('site-footer')?.insertAdjacentHTML('beforeend',footer());

// Front-end route guard: useful for the demo, but not a security boundary.
(function enforceRoleAccess(){
  const path=location.pathname;
  const user=getCurrentUser();
  const isAdminPage=/\/admin\//.test(path);
  const isSellerPage=/\/seller\//.test(path);
  const isUserPage=/\/user\//.test(path);
  if(isAdminPage && user?.role!=='admin'){
    alert(user ? 'This area is for administrators only.' : 'Please sign in with an administrator account.');
    location.replace(prefix+(user ? roleHome(user.role).replace(prefix,'') : 'auth/login.html'));
  } else if(isSellerPage && user?.role!=='seller'){
    alert(user ? 'This area is for property sellers only.' : 'Please sign in as a seller to continue.');
    location.replace(prefix+(user ? roleHome(user.role).replace(prefix,'') : 'auth/login.html'));
  } else if(isUserPage && !user){
    alert('Please sign in to access your account.');
    location.replace(prefix+'auth/login.html');
  }
})();

document.getElementById('mobile-menu')?.addEventListener('click',()=>{
  const nav=document.getElementById('main-nav');
  const open=nav.classList.toggle('open');
  document.getElementById('mobile-menu').setAttribute('aria-expanded',String(open));
});
document.getElementById('nav-more-btn')?.addEventListener('click',()=>{
  const menu=document.getElementById('nav-dropdown');
  const open=menu.classList.toggle('show');
  document.getElementById('nav-more-btn').setAttribute('aria-expanded',String(open));
});
document.getElementById('nav-logout')?.addEventListener('click',()=>{
  localStorage.removeItem('eh_current_user');
  location.href=prefix+'index.html';
});

function propertyCard(p){
  const fav=JSON.parse(localStorage.getItem('eh_favorites')||'[]')
  .includes(p.id);return `<article class="property-card"><div class="card-image">
  <a href="${prefix}property-details.html?id=${encodeURIComponent(p.id)}"><img src="${escapeHTML(p.image)}" alt="${escapeHTML(p.title)}
  " loading="lazy"></a><span class="property-tag">${escapeHTML(p.purpose)}</span><button class="heart-btn ${fav?'saved':''}" data-fav="
  ${escapeHTML(p.id)}" aria-label="Save property">${fav?'♥':'♡'}</button></div><div class="card-body"><div class="card-location">⌖ 
  ${escapeHTML(p.location)}</div><h3><a href="${prefix}property-details.html?id=${encodeURIComponent(p.id)}">${escapeHTML(p.title)}
  </a></h3><div class="card-meta"><span>${escapeHTML(p.type)}</span><span>${p.beds||'—'} beds</span><span>${p.area} m²</span></div><div class="card-bottom"><strong>
  ${formatPrice(p)}</strong><a href="${prefix}property-details.html?id=${encodeURIComponent(p.id)}" aria-label="View property">↗</a></div></div></article>`}
function bindFavoriteButtons(){
  document.querySelectorAll('[data-fav]').forEach(b=>b.addEventListener('click',()=>{let ids=JSON.parse(localStorage.getItem('eh_favorites')||'[]');
    ids=ids.includes(b.dataset.fav)?ids.filter(x=>x!==b.dataset.fav):[...ids,b.dataset.fav];localStorage.setItem('eh_favorites',JSON.stringify(ids));b.classList.toggle('saved');
    b.textContent=ids.includes(b.dataset.fav)?'♥':'♡'}))}
function addCompare(id){
  let ids=JSON.parse(localStorage.getItem('eh_compare')||'[]');if(ids.includes(id))return alert('This property is already in your comparison.');
  if(ids.length>=3)return alert('You can compare up to 3 properties.');ids.push(id);localStorage.setItem('eh_compare',JSON.stringify(ids));
  alert('Property added to comparison.')}
