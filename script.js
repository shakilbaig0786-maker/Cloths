// Mirza Cloths custom-order app — no fixed catalogue or product prices.
const year = document.getElementById("year"); if (year) year.textContent = new Date().getFullYear();
const type=document.getElementById("customType"), size=document.getElementById("customSize"), color=document.getElementById("customColor"), otherWrap=document.getElementById("otherGarmentWrap"), otherGarment=document.getElementById("otherGarment");
const previewTitle=document.getElementById("previewTitle"), previewDetails=document.getElementById("previewDetails"), previewSwatch=document.getElementById("previewSwatch");
function updatePreview(){const other=type.value.trim().toLowerCase()==="other", garment=other?(otherGarment.value.trim()||"Other garment"):(type.value||"Your custom garment");otherWrap.hidden=!other;otherGarment.required=other;const s=size.value||"size not selected",c=color.value.trim()||"color not selected";previewTitle.textContent=garment;previewDetails.textContent=`${s} · ${c}`;previewSwatch.style.backgroundColor=/^#[0-9a-f]{3,8}$/i.test(c)?c:c.toLowerCase();previewSwatch.title=`Selected color: ${c}`;}
[type,size,color,otherGarment].forEach(el=>el.addEventListener("input",updatePreview));updatePreview();
const STORAGE_KEY="mirza_custom_order_v1";let orders=[];try{orders=JSON.parse(localStorage.getItem(STORAGE_KEY)||"[]");if(!Array.isArray(orders))orders=[];}catch{orders=[];}
const orderItems=document.getElementById("orderItems"), orderCount=document.getElementById("orderCount"), sendOrder=document.getElementById("sendOrder");
function save(){try{localStorage.setItem(STORAGE_KEY,JSON.stringify(orders));render();return true;}catch{document.getElementById("customMessage").textContent="Browser storage is unavailable. Please enable site storage and try again.";return false;}}
function render(){orderCount.textContent=orders.length;sendOrder.disabled=!orders.length;if(!orders.length){orderItems.innerHTML='<p class="empty-order">Your order is empty. Add a custom clothing request above.</p>';return;}orderItems.innerHTML=orders.map((o,i)=>`<article class="order-item"><div><span class="order-number">CUSTOM REQUEST ${i+1}</span><h3>${escapeHtml(o.garment)}</h3><p>Size: ${escapeHtml(o.size)} · Color: ${escapeHtml(o.color)}</p><p>Quantity: ${escapeHtml(String(o.quantity))}</p><p>${escapeHtml(o.design||"No extra design details")}</p>${o.reference?`<small>Reference image to attach on WhatsApp: ${escapeHtml(o.reference)}</small>`:""}</div><button type="button" class="remove-order" data-remove="${i}" aria-label="Remove item ${i+1}">Remove</button></article>`).join("");}
function escapeHtml(v){return String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
document.getElementById("customizerForm").addEventListener("submit",e=>{e.preventDefault();const garment=type.value.trim().toLowerCase()==="other"?otherGarment.value.trim():type.value.trim(),file=document.getElementById("designImage").files[0];orders.push({garment,size:size.value,color:color.value.trim(),quantity:document.getElementById("customQuantity").value,design:document.getElementById("customDesign").value.trim(),reference:file?file.name:""});save();document.getElementById("customMessage").textContent="Added to My Order. You can add another custom item or review and send your order below.";document.getElementById("customizerForm").reset();updatePreview();document.getElementById("my-order").scrollIntoView({behavior:"smooth"});});
orderItems.addEventListener("click",e=>{const b=e.target.closest("[data-remove]");if(b){orders.splice(Number(b.dataset.remove),1);save();}});
document.getElementById("clearOrder").addEventListener("click",()=>{if(orders.length&&confirm("Clear all custom requests from this device?")){orders=[];save();}});
sendOrder.addEventListener("click",()=>{if(!orders.length)return;const lines=orders.map((o,i)=>`${i+1}. ${o.garment}\nSize: ${o.size}${o.size==="Custom size"?" (measurements to be confirmed)":""}\nColor: ${o.color}\nQuantity: ${o.quantity}\nDesign: ${o.design||"No extra details"}${o.reference?`\nReference image: ${o.reference} (I will attach it in WhatsApp)`:""}`).join("\n\n");const customer=readProfile();const customerLine=customer?`\nCustomer: ${customer.name}\nWhatsApp: ${customer.phone}${customer.email?`\nEmail: ${customer.email}`:""}`:"";const msg=`Hello Mirza Cloths, I would like to place a custom clothing order.${customerLine}\n\n${lines}\n\nPlease confirm price, measurements, availability and delivery details. I understand I will provide my own cloth.`;
  // Keep a local order-history copy before handing the message to WhatsApp.
  try { const history=safeRead("mirza_order_history_v1",[]); const list=Array.isArray(history)?history:[]; list.unshift({createdAt:new Date().toISOString(),items:orders.map(o=>({...o}))}); safeWrite("mirza_order_history_v1",list.slice(0,30)); renderAccountHistory(); } catch {}
  // Save centrally to Supabase (when configured), then open WhatsApp.
  const sbUrl=(window.MIRZA_SUPABASE_URL||'').replace(/\/$/,'');
  const sbKey=window.MIRZA_SUPABASE_ANON_KEY||'';
  if(sbUrl && sbKey && !sbUrl.includes('YOUR-PROJECT') && !sbKey.includes('YOUR_SUPABASE')){
    fetch(`${sbUrl}/rest/v1/orders`,{method:'POST',headers:{apikey:sbKey,Authorization:`Bearer ${sbKey}`,'Content-Type':'application/json',Prefer:'return=minimal'},body:JSON.stringify({customer_name:customer?.name||'WhatsApp customer',phone:customer?.phone||'Not provided',order_details:msg,status:'New'})})
      .then(r=>{if(!r.ok)throw new Error('Order could not be saved to the central database.');})
      .catch(()=>{const m=document.getElementById('customMessage');if(m)m.textContent='WhatsApp is opening, but the central order save failed. Please contact Mirza Cloths directly.';});
  }
  window.open(`https://wa.me/918976138535?text=${encodeURIComponent(msg)}`,"_blank","noopener");});
render();


// Customer profile: device-local profile (not server authentication).
const PROFILE_KEY="mirza_customer_profile_v1";
const accountForm=document.getElementById("accountForm");
const accountStatus=document.getElementById("accountStatus");
const logoutAccount=document.getElementById("logoutAccount");
function safeRead(key,fallback=null){try{const raw=localStorage.getItem(key);return raw?JSON.parse(raw):fallback;}catch{return fallback;}}
function safeWrite(key,value){try{localStorage.setItem(key,JSON.stringify(value));return true;}catch{return false;}}
function readProfile(){const p=safeRead(PROFILE_KEY,null);return p&&typeof p==="object"?p:null;}
function showProfile(){const p=readProfile();if(!p)return;document.getElementById("accountName").value=p.name||"";document.getElementById("accountPhone").value=p.phone||"";document.getElementById("accountEmail").value=p.email||"";document.getElementById("saveAccount").textContent="Update my account";logoutAccount.hidden=false;accountStatus.textContent="Your details are saved on this device. Update them anytime.";}
function renderAccountHistory(){const host=document.getElementById("accountHistory");if(!host)return;const history=safeRead("mirza_order_history_v1",[]);if(!Array.isArray(history)||!history.length){host.innerHTML="<p>No orders saved yet. Your order history will appear here after you send an order to WhatsApp.</p>";return;}host.innerHTML=history.slice(0,30).map(entry=>{const date=new Date(entry.createdAt);const when=Number.isNaN(date.getTime())?"Recent order":date.toLocaleString();const items=Array.isArray(entry.items)?entry.items:[];const names=items.map(x=>escapeHtml(x.garment||"Custom garment")+" × "+escapeHtml(String(x.quantity||1))).join(", ");return `<article class="history-entry"><strong>${escapeHtml(when)}</strong><p>${names||"Custom clothing request"}</p><p>Order request prepared for WhatsApp. Final price and details are confirmed by Mirza Cloths.</p></article>`;}).join("");}
function setAccountMessage(message,isError=false){accountStatus.textContent=message;accountStatus.classList.toggle("error",isError);}
if(accountForm){
  showProfile();renderAccountHistory();
  accountForm.addEventListener("submit",e=>{
    e.preventDefault();
    const name=document.getElementById("accountName").value.trim().replace(/\s+/g," ");
    const phone=document.getElementById("accountPhone").value.trim();
    const email=document.getElementById("accountEmail").value.trim();
    const digits=phone.replace(/\D/g,"");
    if(name.length<2){setAccountMessage("Please enter your name (at least 2 characters).",true);document.getElementById("accountName").focus();return;}
    if(digits.length<10||digits.length>15){setAccountMessage("Enter a valid WhatsApp number with country code if needed (10–15 digits).",true);document.getElementById("accountPhone").focus();return;}
    if(email&&!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)){setAccountMessage("Enter a valid email address or leave the email field blank.",true);document.getElementById("accountEmail").focus();return;}
    const profile={name,phone,email,updatedAt:new Date().toISOString()};
    if(!safeWrite(PROFILE_KEY,profile)){setAccountMessage("Could not save your account. Check your browser storage settings and try again.",true);return;}
    document.getElementById("accountName").value=name;
    document.getElementById("saveAccount").textContent="Update my account";logoutAccount.hidden=false;
    setAccountMessage("Account details saved successfully on this device.");
  });
  logoutAccount.addEventListener("click",()=>{if(!confirm("Clear your saved account details from this device? Your order history will remain."))return;try{localStorage.removeItem(PROFILE_KEY);}catch{}accountForm.reset();document.getElementById("saveAccount").textContent="Save my account";logoutAccount.hidden=true;setAccountMessage("Your saved account details have been cleared from this device.");});
}

// Navigation menu interaction: animated open/close and active-link feedback.
const navMenuButton=document.getElementById("menuBtn"), navMenu=document.getElementById("mainNav");
if(navMenuButton&&navMenu){
  navMenuButton.addEventListener("click",()=>{const open=navMenu.classList.toggle("mobile-open");navMenuButton.setAttribute("aria-expanded",String(open));navMenuButton.classList.toggle("menu-open",open);navMenuButton.setAttribute("aria-label",open?"Close navigation menu":"Open navigation menu");});
  navMenu.querySelectorAll("a").forEach(link=>link.addEventListener("click",()=>{navMenu.querySelectorAll("a").forEach(a=>a.classList.remove("nav-selected"));link.classList.add("nav-selected");navMenu.classList.remove("mobile-open");navMenuButton.classList.remove("menu-open");navMenuButton.setAttribute("aria-expanded","false");navMenuButton.setAttribute("aria-label","Open navigation menu");}));
}
// Subtle feedback animation on every interactive tap/click, without blocking controls.
document.addEventListener("pointerdown",e=>{const target=e.target.closest("button,a,input,textarea,select,.model-card,.preview-swatch");if(!target)return;target.classList.remove("tap-feedback");void target.offsetWidth;target.classList.add("tap-feedback");});
document.addEventListener("animationend",e=>{if(e.animationName==="tapPulse")e.target.classList.remove("tap-feedback")});
