const currentSeller = getCurrentUser();
const sellerItems = getProperties().filter(p => p.ownerEmail === currentSeller?.email);
const sellerGrid = document.getElementById('seller-listings');

function sellerStatus(status){
  const cls = status === 'Available' ? 'status-approved' : status === 'Rejected' ? 'status-rejected' : 'status-pending';
  const label = status === 'Available' ? 'Published' : status === 'Rejected' ? 'Rejected' : 'Pending review';
  return `<span class="status-pill ${cls}">${label}</span>`;
}
function renderSellerDashboard(){
  const items=getProperties().filter(p=>p.ownerEmail===currentSeller?.email);
  document.getElementById('stat-listings').textContent=items.length;
  document.getElementById('stat-active').textContent=items.filter(p=>p.status==='Available').length;
  document.getElementById('stat-pending').textContent=items.filter(p=>p.status==='Pending').length;
  sellerGrid.innerHTML=items.map(p=>`<article class="property-card seller-card">
    ${propertyCard(p).replace('<article class="property-card">','').replace(/<\/article>\s*$/,'')}
    <div class="seller-card-tools">${sellerStatus(p.status)}<div class="row-actions"><a class="btn btn-small btn-outline" href="add-property.html?edit=${encodeURIComponent(p.id)}">Edit</a><button class="btn btn-small btn-danger" data-delete-property="${escapeHTML(p.id)}">Delete</button></div></div>
    ${p.status==='Rejected'&&p.reviewNote?`<p class="review-note">Admin note: ${escapeHTML(p.reviewNote)}</p>`:''}
  </article>`).join('');
  document.getElementById('seller-empty').classList.toggle('hidden',items.length>0);
  sellerGrid.querySelectorAll('[data-fav]').forEach(btn=>btn.remove());
  sellerGrid.querySelectorAll('[data-delete-property]').forEach(btn=>btn.addEventListener('click',()=>{
    if(!confirm('Delete this property permanently?')) return;
    saveProperties(getProperties().filter(p=>!(p.id===btn.dataset.deleteProperty&&p.ownerEmail===currentSeller?.email)));
    renderSellerDashboard();
  }));
}
renderSellerDashboard();


function renderSellerInbox(){
  const all=getInquiries();
  const messages=all.filter(m=>m.ownerEmail===currentSeller?.email).sort((a,b)=>new Date(b.date)-new Date(a.date));
  const unread=messages.filter(m=>m.status==='New').length;
  document.getElementById('seller-inbox-count').textContent=`${messages.length} message${messages.length===1?'':'s'} · ${unread} new`;
  const box=document.getElementById('seller-inbox');
  document.getElementById('seller-inbox-empty').classList.toggle('hidden',messages.length>0);
  box.innerHTML=messages.map(m=>`<article class="message-card ${m.status==='New'?'message-unread':''}">
    <div class="message-top"><div><strong>${escapeHTML(m.senderName||'Buyer')}</strong><span class="muted tiny">${escapeHTML(m.senderEmail||'')}</span></div><span class="status-pill ${m.status==='New'?'status-pending':'status-approved'}">${m.status==='New'?'New':'Read'}</span></div>
    <p class="message-property">Regarding: <b>${escapeHTML(m.propertyTitle||'Property listing')}</b></p>
    <p class="message-body">${escapeHTML(m.message||'')}</p>
    <span class="tiny muted">${new Date(m.date).toLocaleString()}</span>
    ${(m.replies||[]).map(r=>`<div class="seller-reply"><b>Your reply</b><p>${escapeHTML(r.text)}</p><small>${new Date(r.date).toLocaleString()}</small></div>`).join('')}
    <form class="reply-form" data-reply-form="${escapeHTML(m.id)}"><label class="field-label">Reply to buyer<textarea name="reply" rows="2" required placeholder="Write a helpful response..."></textarea></label><button class="btn btn-small btn-gold">Send reply ↗</button></form>
  </article>`).join('');
  box.querySelectorAll('[data-reply-form]').forEach(form=>form.addEventListener('submit',e=>{
    e.preventDefault();const textValue=new FormData(form).get('reply').trim();if(!textValue)return;
    const current=getInquiries();const target=current.find(x=>x.id===form.dataset.replyForm&&x.ownerEmail===currentSeller?.email);if(!target)return;
    target.replies=Array.isArray(target.replies)?target.replies:[];
    target.replies.push({text:textValue,date:new Date().toISOString(),seenByBuyer:false});target.status='Read';saveInquiries(current);renderSellerInbox();
  }));
  messages.filter(m=>m.status==='New').forEach(m=>{const item=all.find(x=>x.id===m.id);if(item)item.status='Read';});
  if(unread){saveInquiries(all);}
}
renderSellerInbox();
