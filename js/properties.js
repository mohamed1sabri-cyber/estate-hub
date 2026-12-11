const params=new URLSearchParams(location.search);
const fields={location:document.getElementById('filter-location'),city:document.getElementById('filter-city'),country:document.getElementById('filter-country'),purpose:document.getElementById('filter-purpose'),type:document.getElementById('filter-type')};
for(const key of Object.keys(fields)){if(params.get(key))fields[key].value=params.get(key);}
const map=L.map('properties-map',{scrollWheelZoom:false}).setView([25,15],2);
L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:'&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'}).addTo(map);
const markers=L.featureGroup().addTo(map);
let visibleProperties=[];
function addMapMarkers(items){
  markers.clearLayers();
  items.forEach(p=>{
    const lat=Number(p.latitude),lng=Number(p.longitude);
    if(!Number.isFinite(lat)||!Number.isFinite(lng)||Math.abs(lat)>90||Math.abs(lng)>180)return;
    const marker=L.marker([lat,lng]).bindPopup(`<strong>${escapeHTML(p.title)}</strong><br>${escapeHTML(p.location)}<br>${escapeHTML(formatPrice(p))}<br><a href="property-details.html?id=${encodeURIComponent(p.id)}">View property ↗</a>`);
    markers.addLayer(marker);
  });
  if(markers.getLayers().length)map.fitBounds(markers.getBounds().pad(.18),{maxZoom:11});
  document.getElementById('map-count').textContent=`${markers.getLayers().length} mapped properties`;
}
function render(){
  let p=getProperties().filter(x=>x.status==='Available');
  const keyword=fields.location.value.trim().toLowerCase(),city=fields.city.value.trim().toLowerCase(),country=fields.country.value.trim().toLowerCase();
  const purpose=fields.purpose.value,type=fields.type.value;
  const min=Number(document.getElementById('filter-min').value)||0;
  const max=Number(document.getElementById('filter-max').value)||Infinity;
  const beds=document.getElementById('filter-beds').value;
  p=p.filter(x=>{
    const loc=(x.location||'').toLowerCase(),title=(x.title||'').toLowerCase();
    const cityMatch=!city||String(x.city||'').toLowerCase().includes(city)||loc.includes(city);
    const countryMatch=!country||String(x.country||'').toLowerCase().includes(country)||loc.includes(country);
    return (!keyword||loc.includes(keyword)||title.includes(keyword))&&cityMatch&&countryMatch&&
      (purpose==='all'||x.purpose===purpose)&&(type==='all'||x.type===type)&&
      Number(x.price)>=min&&Number(x.price)<=max&&(beds==='all'||Number(x.beds)>=Number(beds));
  });
  const sort=document.getElementById('sort-select').value;
  if(sort==='low')p.sort((a,b)=>a.price-b.price);
  if(sort==='high')p.sort((a,b)=>b.price-a.price);
  if(sort==='new')p.sort((a,b)=>new Date(b.createdAt||0)-new Date(a.createdAt||0));
  if(sort==='featured')p.sort((a,b)=>Number(Boolean(b.featured))-Number(Boolean(a.featured)));
  visibleProperties=p;
  document.getElementById('result-count').textContent=p.length+' properties';
  document.getElementById('all-properties').innerHTML=p.map(propertyCard).join('');
  document.getElementById('empty-state').classList.toggle('hidden',p.length>0);
  addMapMarkers(p);bindFavoriteButtons();
}
document.getElementById('apply-filters').onclick=render;
document.getElementById('sort-select').onchange=render;
document.getElementById('clear-filters').onclick=()=>{
  Object.values(fields).forEach(x=>x.value='all');fields.location.value='';fields.city.value='';fields.country.value='';
  ['filter-min','filter-max'].forEach(id=>document.getElementById(id).value='');
  document.getElementById('filter-beds').value='all';render();
};
for(const input of [fields.location,fields.city,fields.country,document.getElementById('filter-min'),document.getElementById('filter-max')])input.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();render();}});
render();setTimeout(()=>map.invalidateSize(),150);
