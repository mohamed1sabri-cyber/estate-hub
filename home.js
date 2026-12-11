const featured=getProperties().filter(p=>p.featured&&p.status==='Available').slice(0,3);
document.getElementById('featured-properties').innerHTML=featured.map(propertyCard).join('');
bindFavoriteButtons();document.getElementById('home-search').addEventListener('submit',e=>{e.preventDefault();
const d=Object.fromEntries(new FormData(e.target));const q=new URLSearchParams();
if(d.purpose!=='all')q.set('purpose',d.purpose);
if(d.location)q.set('location',d.location);
if(d.type!=='all')q.set('type',d.type);
location.href='properties.html?'+q.toString()})