function adminPropertyRow(p){
  const state=p.status==='Available'?'Published':p.status==='Rejected'?'Rejected':'Pending';
  return `<div class="admin-row admin-property-row"><div class="admin-property-info"><b>${escapeHTML(p.title)}</b><p class="muted tiny">${escapeHTML(p.location||'Location not set')} · 
  ${formatPrice(p)}</p><span class="status-pill ${p.status==='Available'?'status-approved':p.status==='Rejected'?'status-rejected':'status-pending'}">${state}</span><small class="muted">Seller: 
  ${escapeHTML(p.ownerEmail||'EstateHub demo')}</small></div>
  ${p.status!=='Available'?`<button class="btn btn-small btn-gold" data-review="${escapeHTML(p.id)}" data-status="Available">Approve</button>`:''}
  ${p.status!=='Rejected'?`<button class="btn btn-small btn-outline" data-review="${escapeHTML(p.id)}" data-status="Rejected">Reject</button>`:''}
  <button class="btn btn-small btn-danger" data-admin-delete="${escapeHTML(p.id)}">Delete</button></div>`;
}
function drawAdmin(){
  const all=getProperties(),pending=all.filter(p=>p.status==='Pending');
  document.getElementById('admin-total').textContent=all.length;
  document.getElementById('admin-pending').textContent=pending.length;
  document.getElementById('admin-users').textContent=JSON.parse(localStorage.getItem('eh_users')||'[]').length;
  document.getElementById('pending-list').innerHTML=pending.length?pending.map(adminPropertyRow).join(''):'<p class="muted">No properties waiting for review.</p>';
  document.getElementById('all-listings').innerHTML=all.length?all.map(adminPropertyRow).join(''):'<p class="muted">No listings yet.</p>';
  document.querySelectorAll('[data-review]').forEach(btn=>btn.addEventListener('click',()=>{
    const note=btn.dataset.status==='Rejected'?prompt('Optional reason for rejection:')||'Please review the listing details and resubmit.':'';
    saveProperties(getProperties().map(p=>p.id===btn.dataset.review?{...p,status:btn.dataset.status,reviewNote:note,reviewedAt:new Date().toISOString()}:p));
    drawAdmin();
  }));
  document.querySelectorAll('[data-admin-delete]').forEach(btn=>btn.addEventListener('click',()=>{
    if(!confirm('Permanently delete this listing?'))return;
    saveProperties(getProperties().filter(p=>p.id!==btn.dataset.adminDelete));drawAdmin();
  }));
}
drawAdmin();