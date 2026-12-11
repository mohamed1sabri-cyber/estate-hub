const form=document.getElementById('property-form');
const currentUser=getCurrentUser();
const editId=new URLSearchParams(location.search).get('edit');
const imageInput=document.getElementById('property-images');
const preview=document.getElementById('image-preview');
let editingProperty=null;
let gallery=[];
const MAX_IMAGES=5;

// Optional, user-triggered address lookup for the map pin.
document.getElementById('locate-address')?.addEventListener('click',async()=>{
  const city=form.elements.namedItem('city').value.trim();
  const country=form.elements.namedItem('country').value.trim();
  const status=document.getElementById('location-lookup-status');
  if(!city||!country){status.textContent='Enter the city and country first.';return;}
  const button=document.getElementById('locate-address');
  button.disabled=true;status.textContent='Finding location…';
  try{
    const query=new URLSearchParams({format:'jsonv2',limit:'1',q:`${city}, ${country}`});
    const response=await fetch(`https://nominatim.openstreetmap.org/search?${query.toString()}`,{headers:{'Accept':'application/json'}});
    if(!response.ok)throw new Error('Location lookup failed');
    const results=await response.json();
    if(!results.length){status.textContent='No match found. Try a more specific city or enter coordinates manually.';return;}
    form.elements.namedItem('latitude').value=Number(results[0].lat).toFixed(6);
    form.elements.namedItem('longitude').value=Number(results[0].lon).toFixed(6);
    status.textContent='Coordinates found. You can adjust them before saving.';
  }catch(error){console.error(error);status.textContent='Could not find coordinates. Check your internet connection or enter them manually.';}
  finally{button.disabled=false;}
});

function renderImagePreview(){
  preview.innerHTML=gallery.map((src,index)=>`<div class="image-preview-item">
    <img src="${src}" alt="Property photo ${index+1}">
    ${index===0?'<span class="cover-label">Cover</span>':''}
    <button type="button" class="remove-image" data-remove-image="${index}" aria-label="Remove image">×</button>
  </div>`).join('');
  preview.querySelectorAll('[data-remove-image]').forEach(btn=>btn.addEventListener('click',()=>{
    gallery.splice(Number(btn.dataset.removeImage),1);renderImagePreview();
  }));
}

async function compressImage(file){
  const bitmap=await createImageBitmap(file);
  const scale=Math.min(1,1100/Math.max(bitmap.width,bitmap.height));
  const canvas=document.createElement('canvas');
  canvas.width=Math.max(1,Math.round(bitmap.width*scale));
  canvas.height=Math.max(1,Math.round(bitmap.height*scale));
  const ctx=canvas.getContext('2d');
  ctx.drawImage(bitmap,0,0,canvas.width,canvas.height);
  bitmap.close?.();
  return canvas.toDataURL('image/jpeg',0.68);
}

imageInput?.addEventListener('change',async()=>{
  const files=[...imageInput.files];
  if(gallery.length+files.length>MAX_IMAGES){alert(`You can upload up to ${MAX_IMAGES} photos per property.`);imageInput.value='';return;}
  for(const file of files){
    if(!file.type.startsWith('image/')) continue;
    try{
      const data=await compressImage(file);
      if(data.length>650000){alert(`${file.name} is still too large after compression. Please choose a smaller photo.`);continue;}
      gallery.push(data);
    }catch(error){console.error(error);alert(`Could not load ${file.name}. Please try another image.`);}
  }
  imageInput.value='';renderImagePreview();
});

if(editId){
  editingProperty=getProperties().find(p=>p.id===editId&&p.ownerEmail===currentUser?.email);
  if(!editingProperty){alert('This property cannot be edited from this account.');location.replace('dashboard.html');}
  else {
    document.getElementById('form-title').textContent='Edit your property.';
    document.getElementById('form-subtitle').textContent='Update the details and submit the listing for review again.';
    form.querySelector('button[type="submit"]').textContent='Save changes for review ↗';
    for(const [key,value] of Object.entries(editingProperty)){
      const field=form.elements.namedItem(key);
      if(field && !['id','ownerEmail','status','createdAt','location','images'].includes(key)) field.value=value;
    }
    const parts=(editingProperty.location||'').split(',').map(x=>x.trim());
    form.elements.namedItem('city').value=parts[0]||'';
    form.elements.namedItem('country').value=parts.slice(1).join(', ')||'';
    gallery=Array.isArray(editingProperty.images)&&editingProperty.images.length? [...editingProperty.images] : (editingProperty.image?[editingProperty.image]:[]);
    renderImagePreview();
  }
}

form.addEventListener('submit',e=>{
  e.preventDefault();
  const user=getCurrentUser();
  if(!user||user.role!=='seller'){alert('Please sign in with a seller account.');location.href='../auth/login.html';return;}
  const d=Object.fromEntries(new FormData(form));
  const fallback=d.image.trim()||editingProperty?.image||'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1000&q=85';
  const images=gallery.length?[...gallery]:[fallback];
  const property={
    ...(editingProperty||{}), id:editingProperty?.id||'p'+Date.now(), title:d.title.trim(), type:d.type,
    purpose:d.purpose, price:Number(d.price), currency:d.currency, country:d.country.trim(), city:d.city.trim(),
    location:[d.city.trim(),d.country.trim()].filter(Boolean).join(', '), latitude:d.latitude.trim()===''?null:Number(d.latitude), longitude:d.longitude.trim()===''?null:Number(d.longitude), beds:Number(d.beds)||0,
    baths:Number(d.baths)||0, area:Number(d.area), image:images[0], images,
    description:d.description.trim(), status:'Pending', ownerEmail:user.email,
    createdAt:editingProperty?.createdAt||new Date().toISOString(), updatedAt:new Date().toISOString(), reviewNote:''
  };
  const all=getProperties();
  const next=editingProperty?all.map(p=>p.id===editingProperty.id&&p.ownerEmail===user.email?property:p):[property,...all];
  try{
    saveProperties(next);
    alert(editingProperty?'Changes saved. Your property is pending admin review again.':'Property submitted successfully. It will appear publicly after admin approval.');
    location.href='dashboard.html';
  }catch(error){
    console.error(error);
    alert('The browser storage is full. Try fewer or smaller photos, then submit again.');
  }
});
