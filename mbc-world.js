
(() => {
  'use strict';
  let db=null, user=null, busy=false;
  const $=(s,r=document)=>r.querySelector(s);
  const tier=p=>p>=3000?'Premium':p>=1500?'Gold':p>=500?'Silver':'Starter';
  const next=p=>p<500?500:p<1500?1500:p<3000?3000:null;
  const date=v=>v?new Date(v).toLocaleDateString():'—';
  function message(t,bad){const el=$('#mbcWorldMessage');if(!el)return;el.textContent=t||'';el.hidden=!t;el.classList.toggle('is-error',!!bad);}
  function copy(t){if(navigator.clipboard&&navigator.clipboard.writeText)return navigator.clipboard.writeText(t);const x=document.createElement('textarea');x.value=t;document.body.append(x);x.select();document.execCommand('copy');x.remove();return Promise.resolve();}
  function installCustomer(){
    let page=$('#mbc-world-page');
    if(!page){
      page=document.createElement('section');page.id='mbc-world-page';page.className='dark';
      const wrap=document.createElement('div');wrap.className='wrap';page.append(wrap);
      const adminSection=$('#admin');if(adminSection&&adminSection.parentNode)adminSection.parentNode.insertBefore(page,adminSection);else document.querySelector('main')?.append(page);
    }
    const mount=$('#mbc-world-page .wrap');
    if(!mount||$('#mbcWorldPanel'))return;
    const p=document.createElement('div');p.id='mbcWorldPanel';p.className='mbc-world-page';
    p.innerHTML=
      '<div class="mbc-world-heading"><div><span class="mbc-world-kicker">MONOPOLY BOYZ CUSTOMS</span><h2>MBC <em>WORLD</em></h2><p>Your points, perks, referrals and member rewards — all in one place.</p></div><span class="mbc-world-stamp">MEMBER CLUB</span></div>'+
      '<div class="mbc-world-packages"><article class="mbc-world-package silver"><span class="mbc-world-kicker">MEMBER TIER 01</span><h3>SILVER</h3><strong>500 POINTS</strong><p>Unlock Silver status after earning 500 lifetime points.</p><small>Earn 1 point per whole dollar on completed orders.</small></article><article class="mbc-world-package gold"><span class="mbc-world-kicker">MEMBER TIER 02</span><h3>GOLD</h3><strong>1,500 POINTS</strong><p>Unlock Gold status after earning 1,500 lifetime points.</p><small>Includes the same MBC WORLD rewards and referral program.</small></article><article class="mbc-world-package premium"><span class="mbc-world-kicker">TOP MEMBER TIER</span><h3>PREMIUM</h3><strong>3,000 POINTS</strong><p>Unlock Premium status after earning 3,000 lifetime points.</p><small>Highest current loyalty tier in MBC WORLD.</small></article></div>'+
      '<div id="mbcWorldMessage" class="mbc-world-message" role="status" hidden></div>'+
      '<div class="mbc-world-stats"><article><small>AVAILABLE POINTS</small><strong id="mbcWorldPoints">—</strong><span>Ready to redeem</span></article><article><small>MEMBERSHIP LEVEL</small><strong id="mbcWorldTier">—</strong><span id="mbcWorldTierHint">Your status</span></article><article><small>LIFETIME POINTS</small><strong id="mbcWorldLifetime">—</strong><span>Earned so far</span></article></div>'+
      '<div class="mbc-world-progress"><div class="mbc-world-progress-top"><b id="mbcWorldProgressTitle">Your next level</b><span id="mbcWorldProgressText">—</span></div><div class="mbc-world-track"><span id="mbcWorldProgressBar"></span></div></div>'+
      '<div class="mbc-world-grid"><article class="mbc-world-card mbc-world-referral"><span class="mbc-world-kicker">GROW THE FAMILY</span><h3>Refer a Friend</h3><p>Share your personal code. When your friend places their first completed order, you both receive <b>250 points</b>.</p><div class="mbc-world-code"><span id="mbcWorldReferralCode">Loading…</span><button type="button" id="mbcWorldCopyCode">COPY CODE</button></div><button type="button" class="mbc-world-outline" id="mbcWorldCopyLink">COPY MY INVITE LINK</button><div class="mbc-world-apply"><label for="mbcWorldApplyCode">Have a friend code?</label><div><input id="mbcWorldApplyCode" maxlength="20" placeholder="MBC-XXXXXXXX"><button type="button" id="mbcWorldApplyBtn">APPLY</button></div><small>Apply before your first completed order. One code per customer.</small></div><div class="mbc-world-referral-count" id="mbcWorldReferralCount">Your referrals: loading…</div></article>'+
      '<article class="mbc-world-card"><span class="mbc-world-kicker">MEMBER PERKS</span><h3>Rewards Shop</h3><p>Trade points for shop rewards. Requests are reviewed before a reward is issued.</p><div class="mbc-world-reward"><div><b>$5 OFF</b><small>500 points</small></div><button type="button" data-mbc-redeem="discount_5">REDEEM</button></div><div class="mbc-world-reward"><div><b>$10 OFF</b><small>950 points</small></div><button type="button" data-mbc-redeem="discount_10">REDEEM</button></div><div class="mbc-world-reward"><div><b>FREE GAMING DECAL</b><small>700 points</small></div><button type="button" data-mbc-redeem="free_decal">REDEEM</button></div></article></div>'+
      '<article class="mbc-world-card mbc-world-flash"><div class="mbc-world-card-head"><div><span class="mbc-world-kicker">LIMITED TIME</span><h3>Flash Sales</h3></div><span class="mbc-world-live">LIVE OFFERS</span></div><div id="mbcWorldFlashSales">Loading current offers…</div></article>'+
      '<div class="mbc-world-grid mbc-world-lower"><article class="mbc-world-card"><h3>My Reward Requests</h3><div id="mbcWorldRedemptions" class="mbc-world-list">Loading…</div></article><article class="mbc-world-card"><h3>My Referrals</h3><div id="mbcWorldReferrals" class="mbc-world-list">Loading…</div></article></div>'+
      '<p class="mbc-world-footnote">Earn 1 point for every whole dollar on completed orders. Levels are Starter, Silver (500), Gold (1,500) and Premium (3,000). Referral bonuses are awarded after the referred customer’s first completed order.</p>';
    mount.append(p);
    const actions=$('#accountSignedIn .authActions');
    if(actions&&!$('#mbcWorldAccountLink')){const a=document.createElement('a');a.id='mbcWorldAccountLink';a.className='btn';a.href='#mbc-world-page';a.textContent='MBC WORLD';actions.prepend(a);}
    const nav=$('.links');if(nav&&!$('#mbcWorldNav')){const a=document.createElement('a');a.id='mbcWorldNav';a.href='#mbc-world-page';a.textContent='MBC WORLD';a.hidden=true;nav.append(a);}
    const ref=new URLSearchParams(location.search).get('ref');if(ref)$('#mbcWorldApplyCode').value=ref.toUpperCase();
  }
  function row(title,sub,status,code){const el=document.createElement('div');el.className='mbc-world-list-row';const left=document.createElement('div');const b=document.createElement('b');b.textContent=title;const small=document.createElement('small');small.textContent=sub;left.append(b,small);if(code){const c=document.createElement('small');c.className='mbc-world-issued-code';c.textContent='CODE: '+code;left.append(c);}const badge=document.createElement('span');badge.className='mbc-world-status '+(status==='Approved'||status==='Used'||status==='rewarded'?'good':status==='Declined'?'bad':'pending');badge.textContent=status;el.append(left,badge);return el;}
  async function loadCustomer(){
    if(!db||!user||busy)return;busy=true;installCustomer();const nav=$('#mbcWorldNav');if(nav)nav.hidden=false;
    try{
      const ensured=await db.rpc('mbc_world_ensure_account');if(ensured.error)throw ensured.error;
      const uid=user.id;
      const results=await Promise.all([
        db.from('mbc_world_accounts').select('referral_code,points_balance,lifetime_points').eq('user_id',uid).single(),
        db.from('mbc_world_referrals').select('id,referrer_id,referred_id,status,created_at').or('referrer_id.eq.'+uid+',referred_id.eq.'+uid).order('created_at',{ascending:false}),
        db.from('mbc_world_redemptions').select('id,reward_name,points_cost,status,redemption_code,created_at').eq('user_id',uid).order('created_at',{ascending:false}).limit(20),
        db.from('mbc_flash_sales').select('id,title,description,discount_percent,starts_at,ends_at').eq('active',true).order('ends_at'),
        db.from('mbc_world_points_ledger').select('points_delta,reason,created_at').eq('user_id',uid).order('created_at',{ascending:false}).limit(8)
      ]);
      for(const r of results)if(r.error)throw r.error;
      const a=results[0].data,refs=results[1].data||[],reds=results[2].data||[],sales=results[3].data||[],ledger=results[4].data||[];
      const bal=Number(a.points_balance||0),life=Number(a.lifetime_points||0),t=tier(life),n=next(life);
      $('#mbcWorldPoints').textContent=bal.toLocaleString();$('#mbcWorldTier').textContent=t;$('#mbcWorldLifetime').textContent=life.toLocaleString();
      $('#mbcWorldTierHint').textContent=n===null?'Top member level unlocked':(n-life)+' points to '+(n===500?'Silver':n===1500?'Gold':'Premium');
      $('#mbcWorldProgressTitle').textContent=n===null?'Premium status unlocked':'Progress to '+(n===500?'Silver':n===1500?'Gold':'Premium');
      $('#mbcWorldProgressText').textContent=n===null?'MAX LEVEL':life.toLocaleString()+' / '+n.toLocaleString()+' pts';
      const floor=n===500?0:n===1500?500:1500,ceil=n===500?500:n===1500?1000:1500;
      $('#mbcWorldProgressBar').style.width=n===null?'100%':Math.max(0,Math.min(100,(life-floor)/ceil*100))+'%';
      $('#mbcWorldReferralCode').textContent=a.referral_code;
      const sent=refs.filter(x=>x.referrer_id===uid);$('#mbcWorldReferralCount').textContent='Friends referred: '+sent.length+' · Successful: '+sent.filter(x=>x.status==='rewarded').length;
      const refBox=$('#mbcWorldReferrals');refBox.replaceChildren();if(!refs.length)refBox.textContent='No referrals yet. Share your code to invite a friend.';
      refs.forEach(x=>refBox.append(row(x.referrer_id===uid?'Friend invited':'You were invited','Added '+date(x.created_at),x.status==='rewarded'?'rewarded':'Pending')));
      const redBox=$('#mbcWorldRedemptions');redBox.replaceChildren();if(!reds.length)redBox.textContent='No reward requests yet.';
      reds.forEach(x=>redBox.append(row(x.reward_name,x.points_cost+' points · '+date(x.created_at),x.status,x.redemption_code)));
      const flash=$('#mbcWorldFlashSales');flash.replaceChildren();const now=Date.now(),live=sales.filter(x=>new Date(x.starts_at).getTime()<=now&&new Date(x.ends_at).getTime()>now);
      if(!live.length)flash.textContent='No active flash sales right now. Check back for the next shop special.';
      live.forEach(x=>{const d=document.createElement('div');d.className='mbc-world-flash-item';const b=document.createElement('b');b.textContent=x.title;const strong=document.createElement('strong');strong.textContent=Number(x.discount_percent)+'% OFF';const p=document.createElement('p');p.textContent=x.description||'Limited-time member offer.';const small=document.createElement('small');small.textContent='Ends '+date(x.ends_at);d.append(b,strong,p,small);flash.append(d);});
      const old=$('.mbc-world-activity');if(old)old.remove();const act=document.createElement('article');act.className='mbc-world-card mbc-world-activity';const h=document.createElement('h3');h.textContent='Recent Points Activity';const list=document.createElement('div');list.className='mbc-world-list';if(!ledger.length)list.textContent='Your points activity will appear here.';
      ledger.forEach(x=>{const d=document.createElement('div');d.className='mbc-world-list-row';const left=document.createElement('div');const b=document.createElement('b');b.textContent=x.reason;const s=document.createElement('small');s.textContent=date(x.created_at);left.append(b,s);const pts=document.createElement('strong');pts.className=x.points_delta>=0?'positive':'negative';pts.textContent=(x.points_delta>0?'+':'')+x.points_delta+' pts';d.append(left,pts);list.append(d);});act.append(h,list);$('#mbcWorldPanel').append(act);
      message('');
    }catch(e){message(e.message||'MBC WORLD could not load. Run MBC_WORLD_SETUP.sql in Supabase SQL Editor.',true);}
    finally{busy=false;}
  }
  async function applyReferral(){const code=$('#mbcWorldApplyCode').value.trim();if(!code)return message('Enter your friend’s referral code.',true);const b=$('#mbcWorldApplyBtn');b.disabled=true;b.textContent='APPLYING…';const r=await db.rpc('mbc_world_apply_referral',{p_referral_code:code});b.disabled=false;b.textContent='APPLY';if(r.error)return message(r.error.message,true);message(r.data?.message||'Referral code applied.');await loadCustomer();}
  async function redeem(key){const labels={discount_5:'$5 off for 500 points',discount_10:'$10 off for 950 points',free_decal:'a free gaming decal for 700 points'};if(!confirm('Redeem '+labels[key]+'? Points will be deducted and your reward will be issued automatically. Physical decal rewards still need shop fulfillment.'))return;const r=await db.rpc('mbc_world_request_redemption',{p_reward_key:key});if(r.error)return message(r.error.message,true);message(r.data?.message||'Reward request sent for approval.');await loadCustomer();}
  function installAdmin(){
    const mount=$('[data-panel="mbc-world-admin"]');if(!mount||$('#mbcWorldAdmin'))return;
    const box=document.createElement('div');box.id='mbcWorldAdmin';box.className='mbc-world-admin';
    box.innerHTML='<div class="mbc-world-admin-head"><div><span class="mbc-world-kicker">MEMBERSHIP CONTROL</span><h3>MBC WORLD ADMIN</h3><p>Manage member rewards, track decal fulfillment and publish flash sales.</p></div><button type="button" id="mbcWorldAdminRefresh" class="btn">REFRESH</button></div>'+
      '<div class="mbc-world-admin-stats"><div><small>MEMBER ACCOUNTS</small><b id="mbcWorldAdminMembers">—</b></div><div><small>REFERRALS</small><b id="mbcWorldAdminReferrals">—</b></div><div><small>PENDING REWARDS</small><b id="mbcWorldAdminPending">—</b></div></div>'+
      '<div class="mbc-world-admin-block"><h4>Reward requests</h4><div id="mbcWorldAdminRedemptions">Loading…</div></div><div class="mbc-world-admin-block"><h4>Referral activity</h4><div id="mbcWorldAdminReferralList">Loading…</div></div><div class="mbc-world-admin-block"><h4>Member points</h4><div id="mbcWorldAdminMembersList">Loading…</div></div>'+
      '<div class="mbc-world-admin-block"><h4>Create a flash sale</h4><form id="mbcWorldFlashForm" class="mbc-world-flash-form"><label>Offer title<input name="title" required maxlength="90" placeholder="Weekend custom-art special"></label><label>Offer details<input name="description" maxlength="220" placeholder="Short description customers will see"></label><div class="mbc-world-admin-row"><label>Discount percent<input name="discount_percent" type="number" min="1" max="100" step="1" required placeholder="20"></label><label>Ends on<input name="ends_at" type="datetime-local" required></label></div><button class="btn" type="submit">PUBLISH FLASH SALE</button><p id="mbcWorldFlashAdminMessage"></p></form></div><div class="mbc-world-admin-block"><h4>Live and scheduled offers</h4><div id="mbcWorldAdminSales">Loading…</div></div>';
    mount.append(box);
    const rewardBlock=box.querySelector('.mbc-world-admin-block');
    if(rewardBlock){
      const note=document.createElement('p');
      note.className='mbc-world-admin-note';
      note.textContent='Digital discount rewards are issued automatically when redeemed. Physical decal rewards are approved automatically; mark them fulfilled after they are shipped or handed over.';
      rewardBlock.insertBefore(note,rewardBlock.querySelector('#mbcWorldAdminRedemptions'));
      const refreshButton=document.createElement('button');
      refreshButton.type='button';refreshButton.id='mbcWorldRedemptionRefresh';
      refreshButton.className='btn secondary-btn';refreshButton.textContent='REFRESH REQUESTS';
      rewardBlock.insertBefore(refreshButton,rewardBlock.querySelector('#mbcWorldAdminRedemptions'));
      refreshButton.addEventListener('click',loadAdmin);
    }
    $('#mbcWorldAdminRefresh').addEventListener('click',loadAdmin);
    $('#mbcWorldFlashForm').addEventListener('submit',async e=>{e.preventDefault();const f=e.currentTarget,d=new FormData(f),end=new Date(d.get('ends_at')),pct=Number(d.get('discount_percent'));if(Number.isNaN(end.getTime())||!Number.isFinite(pct)||pct<1||pct>100){$('#mbcWorldFlashAdminMessage').textContent='Enter a valid end date and discount from 1 to 100.';return;}const r=await db.from('mbc_flash_sales').insert({title:String(d.get('title')).trim(),description:String(d.get('description')).trim(),discount_percent:pct,starts_at:new Date().toISOString(),ends_at:end.toISOString(),active:true});$('#mbcWorldFlashAdminMessage').textContent=r.error?'Could not publish: '+r.error.message:'Flash sale published.';if(!r.error){f.reset();loadAdmin();}});
  }
  async function loadAdmin(){
    if(!db||!$('#mbcWorldAdmin'))return;
    const res=await Promise.all([db.from('mbc_world_accounts').select('user_id,referral_code,points_balance,lifetime_points').order('lifetime_points',{ascending:false}).limit(100),db.from('mbc_world_referrals').select('id,referrer_id,referred_id,status,created_at').order('created_at',{ascending:false}).limit(100),db.from('mbc_world_redemptions').select('id,user_id,reward_name,points_cost,status,redemption_code,created_at').order('created_at',{ascending:false}).limit(100),db.from('mbc_flash_sales').select('id,title,discount_percent,ends_at,active').order('created_at',{ascending:false}).limit(50)]);
    const accounts=res[0].data||[],refs=res[1].data||[],reds=res[2].data||[],sales=res[3].data||[];
    $('#mbcWorldAdminMembers').textContent=res[0].error?'—':accounts.length;
    $('#mbcWorldAdminReferrals').textContent=res[1].error?'—':refs.length;
    $('#mbcWorldAdminPending').textContent=res[2].error?'—':reds.filter(x=>x.status==='Pending').length;
    const red=$('#mbcWorldAdminRedemptions');red.replaceChildren();
    if(res[2].error)red.textContent='Reward requests could not load: '+res[2].error.message;
    else if(!reds.length)red.textContent='No reward requests yet.';
    if(res[0].error)$('#mbcWorldAdminMembersList').textContent='Member accounts could not load: '+res[0].error.message;
    if(res[1].error)$('#mbcWorldAdminReferralList').textContent='Referral activity could not load: '+res[1].error.message;
    if(res[3].error)$('#mbcWorldAdminSales').textContent='Flash sales could not load: '+res[3].error.message;
    if(!res[2].error)reds.forEach(x=>{
      const r=document.createElement('div');r.className='mbc-world-admin-rowline mbc-world-redemption-row';
      const info=document.createElement('div');
      const b=document.createElement('b');b.textContent=x.reward_name;
      const s=document.createElement('small');
      s.textContent='Customer '+String(x.user_id).slice(0,8)+'… · '+x.points_cost+' points · requested '+date(x.created_at)+(x.redemption_code?' · code '+x.redemption_code:'');
      info.append(b,s);
      const actions=document.createElement('div');actions.className='mbc-world-redemption-actions';
      const status=document.createElement('span');status.className='mbc-world-status '+(x.status==='Approved'||x.status==='Used'?'good':x.status==='Declined'?'bad':'pending');status.textContent=x.status;
      async function updateStatus(nextStatus,button){
        const allowed=(x.status==='Pending'&&(nextStatus==='Approved'||nextStatus==='Declined'))||(x.status==='Approved'&&nextStatus==='Used');
        if(!allowed)return;
        if(nextStatus==='Declined'&&!confirm('Decline this reward request? The customer’s points will be returned automatically.'))return;
        button.disabled=true;button.textContent='SAVING…';
        const result=await db.from('mbc_world_redemptions').update({status:nextStatus}).eq('id',x.id).eq('status',x.status).select('id,status').maybeSingle();
        if(result.error){button.disabled=false;button.textContent=nextStatus==='Approved'?'APPROVE REWARD':nextStatus==='Declined'?'DECLINE & REFUND':'MARK FULFILLED';alert('Could not update reward request: '+result.error.message);return;}
        if(!result.data)alert('This request was already updated. The list will refresh.');
        await loadAdmin();
      }
      if(x.status==='Pending'){
        const approve=document.createElement('button');approve.type='button';approve.className='mbc-world-mini-btn is-approve';approve.textContent='APPROVE REWARD';approve.onclick=()=>updateStatus('Approved',approve);
        const decline=document.createElement('button');decline.type='button';decline.className='mbc-world-mini-btn is-decline';decline.textContent='DECLINE & REFUND';decline.onclick=()=>updateStatus('Declined',decline);
        actions.append(approve,decline);
      }else if(x.status==='Approved'){
        const fulfilled=document.createElement('button');fulfilled.type='button';fulfilled.className='mbc-world-mini-btn';fulfilled.textContent='MARK FULFILLED';fulfilled.onclick=()=>updateStatus('Used',fulfilled);
        actions.append(status,fulfilled);
      }else actions.append(status);
      r.append(info,actions);red.append(r);
    });
    const ref=$('#mbcWorldAdminReferralList');ref.replaceChildren();if(!refs.length)ref.textContent='No referrals recorded yet.';
    refs.forEach(x=>{const r=document.createElement('div');r.className='mbc-world-admin-rowline';const i=document.createElement('div');const b=document.createElement('b');b.textContent=x.status==='rewarded'?'Successful referral':'Pending referral';const s=document.createElement('small');s.textContent='From '+x.referrer_id.slice(0,8)+'… to '+x.referred_id.slice(0,8)+'… · '+date(x.created_at);i.append(b,s);const st=document.createElement('span');st.className='mbc-world-status '+(x.status==='rewarded'?'good':'pending');st.textContent=x.status;r.append(i,st);ref.append(r);});
    const mem=$('#mbcWorldAdminMembersList');mem.replaceChildren();if(!accounts.length)mem.textContent='No member accounts yet.';
    accounts.forEach(x=>{const r=document.createElement('div');r.className='mbc-world-admin-rowline';const i=document.createElement('div');const b=document.createElement('b');b.textContent=x.referral_code;const s=document.createElement('small');s.textContent='Customer '+x.user_id.slice(0,8)+'… · '+tier(x.lifetime_points)+' · '+x.lifetime_points+' lifetime points';i.append(b,s);const n=document.createElement('strong');n.textContent=x.points_balance+' pts';r.append(i,n);mem.append(r);});
    const sm=$('#mbcWorldAdminSales');sm.replaceChildren();if(!sales.length)sm.textContent='No flash sales created yet.';
    sales.forEach(x=>{const r=document.createElement('div');r.className='mbc-world-admin-rowline';const i=document.createElement('div');const b=document.createElement('b');b.textContent=x.title;const s=document.createElement('small');s.textContent=Number(x.discount_percent)+'% OFF · ends '+date(x.ends_at);i.append(b,s);const btn=document.createElement('button');btn.type='button';btn.className='mbc-world-mini-btn';btn.textContent=x.active?'DEACTIVATE':'ACTIVATE';btn.onclick=async()=>{const u=await db.from('mbc_flash_sales').update({active:!x.active}).eq('id',x.id);if(u.error)alert(u.error.message);else loadAdmin();};r.append(i,btn);sm.append(r);});
  }
  document.addEventListener('click',e=>{
    const redeem=e.target.closest('[data-mbc-redeem]');if(redeem){e.preventDefault();if(user)redeemReward(redeem.dataset.mbcRedeem);else location.hash='#account';}
    if(e.target.closest('#mbcWorldCopyCode')){const c=$('#mbcWorldReferralCode')?.textContent;if(c)copy(c).then(()=>message('Referral code copied.'));}
    if(e.target.closest('#mbcWorldCopyLink')){const c=$('#mbcWorldReferralCode')?.textContent;if(c)copy(location.origin+location.pathname+'?ref='+encodeURIComponent(c)).then(()=>message('Invite link copied.'));}
    if(e.target.closest('#mbcWorldApplyBtn'))applyReferral();
  });
  async function redeemReward(k){await redeem(k);}
  async function sessionChanged(s){
    user=s?.user||null;
    const page=$('#mbc-world-page'),nav=$('#mbcWorldNav');
    if(!user){
      if(nav)nav.hidden=true;
      if(page)page.hidden=true;
      if(location.hash==='#mbc-world-page')location.hash='#account';
      return;
    }
    const {data:adminProfile,error:adminProfileError}=await db.from('mbc_profiles').select('role').eq('id',user.id).maybeSingle();
    const isAdmin=!adminProfileError&&adminProfile?.role==='admin';
    installCustomer();
    if($('#mbc-world-page'))$('#mbc-world-page').hidden=false;
    if(nav){nav.href='#mbc-world-page';nav.textContent='MBC WORLD';nav.hidden=false;}
    loadCustomer();
    if(isAdmin){installAdmin();loadAdmin();}
  }
  window.addEventListener('mbc-session-change',e=>{db=window.__mbcClient;sessionChanged(e.detail);});
  function boot(){if(!window.__mbcClient||!window.__mbcSession)return false;db=window.__mbcClient;sessionChanged(window.__mbcSession);return true;}
  if(!boot()){let tries=0;const timer=setInterval(()=>{tries++;if(boot()||tries>80)clearInterval(timer);},250);}
})();