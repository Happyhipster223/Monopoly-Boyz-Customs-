(() => {
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const db=window.__mbcClient;
// Routing is independent of Supabase so public tabs still work if account services are delayed.
const nav=$('.links');
// Keep the storefront navigation authored in index.html; do not replace or reorder it here.
const pages={'home':()=>$('#home > .hero'),'services':()=>$('#services'),'work':()=>$('#work'),'order':()=>$('#order'),'account':()=>$('#account'),'money-wheel':()=>$('#money-wheel'),'customer-settings-page':()=>$('#customer-settings-page'),'admin':()=>$('#admin'),'admin-settings':()=>$('#admin-settings')};
function showPage(){
 const key=(location.hash||'#home').slice(1);
 const hashTarget=document.getElementById(key);
 let target=pages[key]?.() || hashTarget;
 if(hashTarget?.closest('#customer-settings-page'))target=pages['customer-settings-page']();
 else if(hashTarget?.closest('#admin-settings'))target=pages['admin-settings']();
 else if(hashTarget && !pages[key])target=hashTarget.closest('main > section') || hashTarget;
 if(!target){if(key.startsWith('customer-'))target=pages['customer-settings-page']();else if(key.startsWith('admin-'))target=pages['admin-settings']();else return;}
 if(key==='admin'&&$('#adminNav')?.hidden){location.hash='#account';return;}
 if(key==='admin-settings'&&$('#adminSettingsNav')?.hidden){location.hash='#account';return;}
 if(key==='customer-settings-page'&&$('#customerSettingsNav')?.hidden){location.hash='#account';return;}
 document.body.classList.add('route-mode');
 $$('main > section').forEach(s=>s.classList.toggle('route-active',s===target));
 document.body.classList.toggle('settings-view',target.id==='customer-settings-page'||target.id==='admin-settings');
 const customerSettings=target.id==='customer-settings-page',adminSettings=target.id==='admin-settings';
 if(customerSettings){
  const overview=key==='customer-settings-page'||key==='customer-overview';
  const selectedId=overview?'':key;
  const page=document.getElementById('customer-settings-page');
  page.querySelectorAll('.settings-content>.panel').forEach(p=>p.hidden=p.id!==selectedId);
  ['.customer-hub-hero','.customer-hub-section-head','.customer-hub-actions','.customer-hub-bottom'].forEach(sel=>{const el=page.querySelector(sel);if(el)el.hidden=!overview;});
  const settingsHead=page.querySelector('.customer-hub-settings-head'),layout=page.querySelector('.settings-layout');
  if(settingsHead)settingsHead.hidden=overview;
  if(layout)layout.hidden=overview;
 }
 if(adminSettings){
  const selectedId=key==='admin-settings'?'admin-account-security':key;
  target.querySelectorAll('.settings-content>.panel').forEach(p=>p.hidden=p.id!==selectedId);
 }
 window.scrollTo(0,0);
 if(hashTarget&&hashTarget!==target&&hashTarget.closest('.settings-page'))requestAnimationFrame(()=>hashTarget.scrollIntoView({behavior:'smooth',block:'start'}));
}
window.addEventListener('hashchange',showPage);
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',showPage,{once:true});else showPage();
if(!db)return;

const work=$('#work'), gallery=work?.querySelector('.gallery');
if(gallery&&!work.querySelector('.mbc-slider')){
 const names=['monopoly-boyz-feature.png','portfolio-01.jpeg','portfolio-02.jpeg','portfolio-03.jpeg','portfolio-04.webp','portfolio-05.webp','portfolio-06.jpeg','portfolio-07.webp','portfolio-08.jpeg','portfolio-09.jpeg','portfolio-10.jpeg','portfolio-11.webp','portfolio-12.jpeg','portfolio-13.jpeg','portfolio-14.webp','portfolio-15.webp','portfolio-16.jpeg','portfolio-17.webp','portfolio-18.webp'];
 const slider=document.createElement('div');slider.className='mbc-slider';
 slider.innerHTML='<div class="mbc-slider-head"><div><span class="eyebrow">Featured collection</span><h3>Artwork spotlight</h3><p>Explore the Monopoly Boyz custom artwork collection.</p></div><div><button type="button" data-prev aria-label="Previous">‹</button><button type="button" data-next aria-label="Next">›</button></div></div><div class="mbc-slide"><img alt="Featured custom artwork"><span>MONOPOLY BOYZ CUSTOMS</span></div><div class="mbc-dots"></div>';
 gallery.before(slider);let i=0,timer;const img=slider.querySelector('img'),dots=slider.querySelector('.mbc-dots');
 names.forEach((n,j)=>{const b=document.createElement('button');b.type='button';b.setAttribute('aria-label','Artwork '+(j+1));b.onclick=()=>{paint(j);restart();};dots.append(b);});
 function paint(n){i=(n+names.length)%names.length;img.src=names[i];img.alt='Monopoly Boyz artwork '+(i+1);[...dots.children].forEach((b,j)=>b.classList.toggle('active',i===j));}
 function restart(){clearInterval(timer);timer=setInterval(()=>paint(i+1),4500);}
 slider.querySelector('[data-prev]').onclick=()=>{paint(i-1);restart();};slider.querySelector('[data-next]').onclick=()=>{paint(i+1);restart();};
 slider.onmouseenter=()=>clearInterval(timer);slider.onmouseleave=restart;paint(0);restart();
}

// The newest image uploaded in Admin > Artwork Library is featured in the portfolio and shop listing.
async function loadMbcMembership(userId,scope){
 const prefix=scope==='admin'?'admin':'customer';
 const tierEl=$('#'+prefix+'MemberTier');if(!tierEl)return;
 const {data,error}=await db.from('mbc_world_accounts').select('points_balance,lifetime_points').eq('user_id',userId).maybeSingle();
 if(error||!data){tierEl.textContent='Not available';const msg=$('#'+prefix+'MemberMessage');if(msg)msg.textContent=error?.message||'Your MBC WORLD account has not been created yet.';return;}
 const balance=Number(data.points_balance||0),life=Number(data.lifetime_points||0);
 const tier=life>=3000?'Premium':life>=1500?'Gold':life>=500?'Silver':'Starter';
 const thresholds=[{n:500,t:'Silver'},{n:1500,t:'Gold'},{n:3000,t:'Premium'}];
 const next=thresholds.find(x=>life<x.n)||null;
 const currentFloor=tier==='Premium'?3000:tier==='Gold'?1500:tier==='Silver'?500:0;
 const target=next?.n||3000,pct=tier==='Premium'?100:Math.max(0,Math.min(100,((life-currentFloor)/(target-currentFloor))*100));
 $('#'+prefix+'MemberTier').textContent=tier;
 $('#'+prefix+'MemberHint').textContent=tier==='Premium'?'Top membership level unlocked':next?(next.n-life)+' more lifetime points to '+next.t:'Gold membership active';
 $('#'+prefix+'MemberPoints').textContent=balance.toLocaleString();
 $('#'+prefix+'LifetimePoints').textContent=life.toLocaleString();
 $('#'+prefix+'NextTier').textContent=next?next.t+' · '+next.n.toLocaleString()+' points':'Premium unlocked';
 $('#'+prefix+'MemberProgress').style.width=pct+'%';
 $('#'+prefix+'MemberProgressText').textContent=next?(life-currentFloor).toLocaleString()+' of '+(target-currentFloor).toLocaleString()+' points toward '+next.t+'.':'You have reached the highest MBC WORLD membership level.';
 if(scope!=='admin'){const hubTier=$('#customerHubTier'),hubPoints=$('#customerHubPoints');if(hubTier)hubTier.textContent=tier;if(hubPoints)hubPoints.textContent=balance.toLocaleString();}
}

async function loadCustomerHub(user){
 const name=user?.user_metadata?.full_name||user?.user_metadata?.name||user?.email?.split('@')[0]||'MBC member';
 const nameEl=$('#customerHubName');if(nameEl)nameEl.textContent=name;
 const ordersEl=$('#customerHubOrders'),unreadEl=$('#customerHubUnread');
 if(!ordersEl||!unreadEl||!user?.id)return;
 const [orders,notifications]=await Promise.all([
  db.from('mbc_orders').select('id,status').eq('customer_id',user.id),
  db.from('mbc_notifications').select('id,read_at').eq('customer_id',user.id)
 ]);
 if(orders.error)ordersEl.textContent='—';else ordersEl.textContent=(orders.data||[]).filter(o=>!['Completed','Declined','Cancelled'].includes(o.status||'New')).length.toLocaleString();
 if(notifications.error)unreadEl.textContent='—';else unreadEl.textContent=(notifications.data||[]).filter(n=>!n.read_at).length.toLocaleString();
}

async function loadFeaturedArtwork(){
 const listingImage=$('#leatherfaceListingImage'),gallery=$('#work .gallery');
 if(!listingImage&&!gallery)return;
 const result=await db.storage.from('mbc-artwork').list('portfolio',{limit:100,sortBy:{column:'created_at',order:'desc'}});
 if(result.error||!result.data?.length)return;
 const newest=result.data.filter(file=>file.name&&!file.name.endsWith('.emptyFolderPlaceholder'))[0];
 if(!newest)return;
 const path='portfolio/'+newest.name;
 const url=db.storage.from('mbc-artwork').getPublicUrl(path).data.publicUrl;
 if(listingImage)listingImage.src=url;
 if(gallery&&!$('#leatherfacePortfolioCard')){
  const figure=document.createElement('figure');figure.id='leatherfacePortfolioCard';
  const img=document.createElement('img');img.src=url;img.alt='Leatherface and his family horror fan artwork';img.loading='lazy';
  const caption=document.createElement('figcaption');caption.textContent='LEATHERFACE & HIS FAMILY · HORROR FAN ARTWORK';
  const price=document.createElement('span');price.className='work-price';price.textContent='Featured shop listing · from $20';caption.append(price);figure.append(img,caption);gallery.append(figure);
 }
}
loadFeaturedArtwork();
$('#buyLeatherfaceListing')?.addEventListener('click',()=>{const select=$('#service');if(select){select.value='Leatherface Horror Collection Artwork';select.dispatchEvent(new Event('change',{bubbles:true}));}});

const admin=$('#admin');
if(admin){
 const orderPanel=$('#admin-order-manager'),servicePanel=$('#admin-service-manager');
 admin.innerHTML='<div class="mbc-admin"><aside class="mbc-side"><div class="mbc-logo"><b>MBC</b><span>MONOPOLY BOYZ<small>SHOP CONTROL CENTER</small></span></div><div class="mbc-admin-id"><b>Administrator</b><small id="mbcAdminEmail">Checking access…</small></div><nav><button class="active" data-tab="overview">Overview</button><button data-tab="orders">Orders <i id="mbcNewCount">—</i></button><button data-tab="services">Services & pricing</button><button data-tab="artwork">Artwork library</button><button data-tab="discounts">Discount codes</button><button data-tab="mbc-world-admin">MBC WORLD</button><button data-tab="reward-approvals">Reward approvals <i id="mbcRewardPendingNav">—</i></button><button data-tab="rewards">Rewards & wheel</button><a href="#admin-settings">Account settings</a><a href="#home">View storefront</a></nav></aside><div class="mbc-main"><header><div><small>BUSINESS OVERVIEW</small><h2>Admin dashboard</h2><p>Manage your shop from one professional workspace.</p></div><button id="mbcRefresh" class="btn" type="button">Refresh data</button></header><section class="mbc-panel active" data-panel="overview"><div class="mbc-stats"><article><small>TOTAL ORDERS</small><strong id="mbcTotal">—</strong></article><article><small>NEW ORDERS</small><strong id="mbcNew">—</strong></article><article><small>IN PROGRESS</small><strong id="mbcProgress">—</strong></article><article><small>COMPLETED</small><strong id="mbcDone">—</strong></article></div><div class="mbc-welcome"><div><small>YOUR BUSINESS AT A GLANCE</small><h3>Welcome to your command center.</h3><p>Review incoming orders, update your service catalog, upload artwork and manage discount codes.</p></div><b>MBC</b></div><div class="mbc-two"><div class="mbc-card"><h3>Recent orders</h3><div id="mbcRecent">Loading…</div><button class="btn secondary-btn" data-go="orders">View all orders</button></div><div class="mbc-card"><h3>Quick actions</h3><button data-go="orders">Review customer orders →</button><button data-go="artwork">Upload new artwork →</button><button data-go="discounts">Create a discount code →</button><button data-go="services">Update shop pricing →</button><button data-go="reward-approvals">Review reward requests →</button></div></div></section><section class="mbc-panel" data-panel="orders"><div class="mbc-card"><h3>Customer orders</h3><p>Search, filter and update customer orders.</p><div id="mbcOrderMount"></div></div></section><section class="mbc-panel" data-panel="services"><div class="mbc-card"><h3>Services & pricing</h3><p>Manage the services and starting prices customers see.</p><div id="mbcServiceMount"></div></div></section><section class="mbc-panel" data-panel="artwork"><div class="mbc-card"><h3>Artwork library</h3><p>Upload portfolio artwork to your public shop library. The newest upload automatically appears in the portfolio and featured Leatherface listing.</p><input id="mbcArtFile" type="file" accept="image/png,image/jpeg,image/webp"><button class="btn" id="mbcArtUpload" type="button">Upload artwork</button><p id="mbcArtMsg"></p><div id="mbcArtList" class="mbc-art-grid"></div></div></section><section class="mbc-panel" data-panel="discounts"><div class="mbc-card"><h3>Discount codes</h3><p>Create and activate customer discount codes.</p><form id="mbcDiscountForm"><input id="mbcCode" required placeholder="DISCOUNT CODE"><select id="mbcType"><option value="percent">Percentage off</option><option value="amount">Dollar amount off</option></select><input id="mbcValue" type="number" min="1" step=".01" required placeholder="Value"><input id="mbcExpiry" type="date"><button class="btn">Create discount</button></form><p id="mbcDiscountMsg"></p><div id="mbcDiscountList"></div></div></section><section class="mbc-panel" data-panel="mbc-world-admin"><div class="mbc-card"><h3>MBC WORLD MEMBERSHIP</h3><p>Manage member rewards, referrals, points and live flash deals.</p></div></section><section class="mbc-panel" data-panel="reward-approvals"><div class="mbc-card mbc-approval-intro"><span class="mbc-world-kicker">CUSTOMER REWARDS</span><h3>Reward request approvals</h3><p>Review point redemptions. Approving issues the reward; declining automatically returns spent points and notifies the customer.</p><div id="mbcRewardApprovalStats" class="mbc-approval-stats"></div><div id="mbcRewardApprovalMount">Loading reward requests…</div></div></section><section class="mbc-panel" data-panel="rewards"><div class="mbc-card"><h3>Money Custom Wheel</h3><p>Your existing secure wheel system remains in place. Spins and reward outcomes are controlled by Supabase functions.</p><a class="btn" href="#money-wheel">Preview customer wheel</a></div></section></div></div>';
 $('#mbcOrderMount').append(orderPanel);$('#mbcServiceMount').append(servicePanel);
 function tab(name){$('.mbc-side [data-tab]').forEach(b=>b.classList.toggle('active',b.dataset.tab===name));$('.mbc-panel').forEach(p=>p.classList.toggle('active',p.dataset.panel===name));if(name==='reward-approvals')loadRewardApprovals();}
 $$('.mbc-side [data-tab]').forEach(b=>b.onclick=()=>tab(b.dataset.tab));$$('[data-go]').forEach(b=>b.onclick=()=>tab(b.dataset.go));
 async function refresh(){
  const {data,error}=await db.from('mbc_orders').select('id,status,customer_name,service,created_at').order('created_at',{ascending:false});
  if(error){$('#mbcRecent').textContent=error.message;return;}
  const rows=data||[],num=s=>rows.filter(o=>(o.status||'New')===s).length;
  $('#mbcTotal').textContent=rows.length;$('#mbcNew').textContent=num('New');$('#mbcProgress').textContent=num('In progress');$('#mbcDone').textContent=num('Completed');$('#mbcNewCount').textContent=num('New');
  const box=$('#mbcRecent');box.replaceChildren();if(!rows.length)box.textContent='No orders yet.';
  rows.slice(0,5).forEach(o=>{const p=document.createElement('p');p.className='mbc-recent';p.textContent=(o.customer_name||'Customer')+' · '+(o.service||'Custom order')+' · '+(o.status||'New');box.append(p);});
 }
 async function loadRewardApprovals(){
  const mount=$('#mbcRewardApprovalMount');if(!mount)return;
  mount.textContent='Loading reward requests…';
  const {data,error}=await db.from('mbc_world_redemptions').select('redemption_uid,user_id,reward_name,points_cost,status,redemption_code,created_at').order('created_at',{ascending:false}).limit(100);
  if(error){mount.textContent='Could not load reward requests: '+error.message;$('#mbcRewardApprovalStats').textContent='Check administrator access and database connection.';return;}
  const rows=data||[],pending=rows.filter(x=>x.status==='Pending').length,approved=rows.filter(x=>x.status==='Approved').length;
  $('#mbcRewardPendingNav').textContent=String(pending);
  const stats=$('#mbcRewardApprovalStats');stats.replaceChildren();
  [['PENDING',pending],['APPROVED',approved],['TOTAL REQUESTS',rows.length]].forEach(([label,value])=>{const card=document.createElement('div');const small=document.createElement('small');small.textContent=label;const strong=document.createElement('b');strong.textContent=String(value);card.append(small,strong);stats.append(card);});
  mount.replaceChildren();
  if(!rows.length){mount.textContent='No reward requests yet. New customer redemptions will appear here.';return;}
  rows.forEach(item=>{
   const row=document.createElement('article');row.className='mbc-approval-row';
   const info=document.createElement('div');info.className='mbc-approval-info';
   const title=document.createElement('b');title.textContent=item.reward_name||'MBC reward';
   const detail=document.createElement('small');detail.textContent='Customer '+String(item.user_id).slice(0,8)+'… · '+item.points_cost+' points · '+new Date(item.created_at).toLocaleString()+(item.redemption_code?' · Code '+item.redemption_code:'');
   info.append(title,detail);
   const status=document.createElement('span');status.className='mbc-world-status '+(item.status==='Approved'||item.status==='Used'?'good':item.status==='Declined'?'bad':'pending');status.textContent=item.status||'Pending';
   const actions=document.createElement('div');actions.className='mbc-approval-actions';
   const choices=item.status==='Pending'?[['APPROVE','Approved'],['DECLINE','Declined']]:item.status==='Approved'?[['MARK USED','Used']]:[];
   choices.forEach(([label,nextStatus])=>{const btn=document.createElement('button');btn.type='button';btn.className='mbc-world-mini-btn';btn.textContent=label;btn.addEventListener('click',async()=>{
    btn.disabled=true;btn.textContent='SAVING…';
    const result=await db.rpc('mbc_world_admin_update_redemption',{p_redemption_uid:item.redemption_uid,p_status:nextStatus});
    if(result.error){btn.disabled=false;btn.textContent=label;const note=document.createElement('p');note.className='mbc-approval-error';note.textContent=result.error.message;row.append(note);return;}
    await loadRewardApprovals();
   });actions.append(btn);});
   row.append(info,status,actions);mount.append(row);
  });
 }
 $('#mbcRefresh').onclick=refresh;$('#refreshAdminOrders')?.addEventListener('click',refresh);
 $('#mbcArtUpload').onclick=async()=>{
  const f=$('#mbcArtFile').files[0],out=$('#mbcArtMsg'),btn=$('#mbcArtUpload');
  if(!f){out.textContent='Choose an image first.';return;}
  if(!/^image\\/(png|jpeg|webp)$/i.test(f.type)){out.textContent='Please choose a PNG, JPG, or WebP image.';return;}
  if(f.size>25*1024*1024){out.textContent='Image must be under 25 MB.';return;}
  btn.disabled=true;btn.textContent='PREPARING IMAGE…';
  try{
   let uploadBlob=f,contentType=f.type,extension=(f.name.split('.').pop()||'jpg').toLowerCase();
   if('createImageBitmap' in window){
    out.textContent='Optimizing image for a faster upload…';
    const bitmap=await createImageBitmap(f);
    const scale=Math.min(1,1800/Math.max(bitmap.width,bitmap.height));
    const canvas=document.createElement('canvas');
    canvas.width=Math.max(1,Math.round(bitmap.width*scale));canvas.height=Math.max(1,Math.round(bitmap.height*scale));
    const ctx=canvas.getContext('2d');ctx.drawImage(bitmap,0,0,canvas.width,canvas.height);bitmap.close?.();
    const optimized=await new Promise((resolve,reject)=>canvas.toBlob(b=>b?resolve(b):reject(new Error('Could not optimize this image.')),'image/webp',0.82));
    if(optimized.size<f.size){uploadBlob=optimized;contentType='image/webp';extension='webp';}
   }
   const safeName=f.name.replace(/\\.[^.]+$/,'').replace(/[^a-z0-9._-]/gi,'-').slice(0,70);
   const path='portfolio/'+Date.now()+'-'+safeName+'.'+extension;
   btn.textContent='UPLOADING…';out.textContent='Uploading '+(uploadBlob.size/1024/1024).toFixed(1)+' MB… Keep this page open.';
   const result=await db.storage.from('mbc-artwork').upload(path,uploadBlob,{contentType,cacheControl:'3600',upsert:false});
   if(result.error)throw result.error;
   out.textContent='Artwork uploaded successfully. Refreshing your gallery…';
   $('#mbcArtFile').value='';await loadArt();await loadFeaturedArtwork();
   out.textContent='Artwork uploaded and featured in the portfolio/shop listing.';
  }catch(err){out.textContent='Upload failed: '+(err?.message||'Please try again.');}
  finally{btn.disabled=false;btn.textContent='UPLOAD ARTWORK';}
 };
 async function loadArt(){const box=$('#mbcArtList'),r=await db.storage.from('mbc-artwork').list('portfolio',{limit:100});if(r.error){box.textContent=r.error.message;return;}box.replaceChildren();(r.data||[]).forEach(x=>{const u=db.storage.from('mbc-artwork').getPublicUrl('portfolio/'+x.name).data.publicUrl;const im=document.createElement('img');im.src=u;im.alt=x.name;box.append(im);});if(!box.children.length)box.textContent='No uploaded artwork yet.';}
 $('#mbcDiscountForm').onsubmit=async e=>{e.preventDefault();const r=await db.from('mbc_discounts').insert({code:$('#mbcCode').value.trim().toUpperCase(),discount_type:$('#mbcType').value,discount_value:Number($('#mbcValue').value),expires_at:$('#mbcExpiry').value||null,active:true});$('#mbcDiscountMsg').textContent=r.error?r.error.message:'Discount created.';if(!r.error){e.target.reset();loadDiscounts();}};
 async function loadDiscounts(){const box=$('#mbcDiscountList'),r=await db.from('mbc_discounts').select('*').order('created_at',{ascending:false});if(r.error){box.textContent='Run MBC_DASHBOARD_SETUP.sql in Supabase to enable this feature. '+r.error.message;return;}box.replaceChildren();(r.data||[]).forEach(d=>{const row=document.createElement('p');row.className='mbc-recent';row.textContent=d.code+' · '+(d.discount_type==='percent'?d.discount_value+'%':'$'+d.discount_value)+' · '+(d.active?'Active':'Inactive');const b=document.createElement('button');b.className='btn secondary-btn';b.textContent=d.active?'Deactivate':'Activate';b.onclick=async()=>{const x=await db.from('mbc_discounts').update({active:!d.active}).eq('id',d.id);if(x.error)$('#mbcDiscountMsg').textContent=x.error.message;else loadDiscounts();};row.append(b);box.append(row);});}
 async function check(session){const u=session?.user;if(!u){document.body.classList.remove('mbc-admin-mode');$('#adminNav').hidden=true;$('#adminSettingsNav').hidden=true;return;}const r=await db.from('mbc_profiles').select('role').eq('id',u.id).maybeSingle();const ok=!r.error&&r.data?.role==='admin';document.body.classList.toggle('mbc-admin-mode',ok);$('#adminNav').hidden=!ok;$('#adminSettingsNav').hidden=!ok;$('#customerSettingsNav').hidden=ok;$('#mbcAdminEmail').textContent=ok?(u.email||'Admin'): 'Not verified';if(ok){$('#admin').hidden=false;$('#admin-settings').hidden=false;refresh();loadRewardApprovals();loadArt();loadDiscounts();loadWheelHistory();loadMbcMembership(u.id,'admin');}else{loadMbcMembership(u.id,'customer');loadCustomerHub(u);}}
 db.auth.getSession().then(({data,error})=>{if(error){const el=$('#mbcAdminEmail');if(el)el.textContent='Session check failed: '+error.message;return;}check(data?.session);});db.auth.onAuthStateChange((_e,s)=>{setTimeout(()=>check(s),0);});
}

  const profileForm=$('#customerProfileForm');
  if(profileForm&&!$('#mbcAvatarFile')){
    const block=document.createElement('div');block.className='mbc-avatar-box';
    block.innerHTML='<img id="mbcAvatarPreview" alt="Profile picture"><div><label for="mbcAvatarFile">Profile picture</label><input id="mbcAvatarFile" type="file" accept="image/png,image/jpeg,image/webp"><button id="mbcAvatarUpload" class="btn secondary-btn" type="button">Upload picture</button><p id="mbcAvatarMsg" class="settings-message"></p></div>';
    profileForm.prepend(block);
  }
  $('#mbcAvatarUpload')?.addEventListener('click',async()=>{
    const file=$('#mbcAvatarFile').files[0],out=$('#mbcAvatarMsg');
    if(!file){out.textContent='Choose an image first.';return;}
    if(file.size>5242880){out.textContent='Choose an image under 5 MB.';return;}
    const {data:{user}}=await db.auth.getUser();if(!user){out.textContent='Sign in first.';return;}
    out.textContent='Uploading…';const ext=(file.name.split('.').pop()||'jpg').toLowerCase(),path=user.id+'/profile-'+Date.now()+'.'+ext;
    const up=await db.storage.from('mbc-avatars').upload(path,file,{upsert:false,contentType:file.type});
    if(up.error){out.textContent=up.error.message;return;}
    const url=db.storage.from('mbc-avatars').getPublicUrl(path).data.publicUrl;
    const save=await db.auth.updateUser({data:{...(user.user_metadata||{}),avatar_url:url}});
    if(save.error){out.textContent=save.error.message;return;}
    $('#mbcAvatarPreview').src=url;out.textContent='Profile picture updated.';
  });
  db.auth.getUser().then(({data})=>{const u=data?.user;const url=u?.user_metadata?.avatar_url;if(url&&$('#mbcAvatarPreview'))$('#mbcAvatarPreview').src=url;if(u)loadMbcMembership(u.id,'customer');});
  const rewardsPanel=$('[data-panel="rewards"]');
  if(rewardsPanel&&!$('#mbcWheelHistory')){
    const box=document.createElement('div');box.className='mbc-card';box.innerHTML='<h3>Customer prize history</h3><p>Recent prizes returned by the secure Money Custom Wheel.</p><div id="mbcWheelHistory">Loading prize history…</div>';
    rewardsPanel.append(box);
  }
  async function loadWheelHistory(){
    const box=$('#mbcWheelHistory');if(!box)return;
    const {data,error}=await db.from('mbc_wheel_history').select('customer_email,prize,spin_source,created_at').order('created_at',{ascending:false}).limit(100);
    if(error){box.textContent='Run MBC_DASHBOARD_SETUP.sql to enable prize history. '+error.message;return;}
    box.replaceChildren();if(!data?.length){box.textContent='No recorded prizes yet.';return;}
    data.forEach(item=>{const p=document.createElement('p');p.className='mbc-recent';p.textContent=(item.customer_email||'Customer')+' · '+item.prize+' · '+item.spin_source+' · '+new Date(item.created_at).toLocaleString();box.append(p);});
  }

})();