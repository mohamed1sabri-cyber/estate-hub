const buyer=getCurrentUser();
const host=document.getElementById('buyer-messages');
function renderBuyerMessages(){
  const all=getInquiries();
  const mine=all.filter(m=>(m.senderEmail||m.email||'').toLowerCase()===(buyer?.email||'').toLowerCase()).sort((a,b)=>new Date(b.date)-new Date(a.date));
  document.getElementById('buyer-messages-empty').classList.toggle('hidden',mine.length>0);
  host.innerHTML=mine.map(m=>`<article class="panel buyer-message-card"><div class="message-top"><div><span class="eyebrow">PROPERTY ENQUIRY</span><h2>${escapeHTML(m.propertyTitle||'Property enquiry')}</h2></div><span class="status-pill ${m.replies?.length?'status-approved':'status-pending'}">${m.replies?.length?'Reply received':'Awaiting reply'}</span></div><p class="message-body">${escapeHTML(m.message||'')}</p><span class="tiny muted">Sent ${new Date(m.date).toLocaleString()}</span>${(m.replies||[]).map(r=>`<div class="buyer-reply"><b>Reply from property owner</b><p>${escapeHTML(r.text)}</p><small>${new Date(r.date).toLocaleString()}</small></div>`).join('')}</article>`).join('');
  let changed=false;mine.forEach(m=>(m.replies||[]).forEach(r=>{if(!r.seenByBuyer){r.seenByBuyer=true;changed=true;}}));if(changed)saveInquiries(all);
}
renderBuyerMessages();