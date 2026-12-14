(() => {
  if (document.getElementById('mbcMoneyChat')) return;
  const style = document.createElement('style');
  style.textContent = `
  #mbcMoneyChat{position:fixed;right:20px;bottom:20px;z-index:9999;font-family:Arial,sans-serif;color:#fff}
  #mbcMoneyChat *{box-sizing:border-box}
  #mbcMoneyChat .money-launch{display:flex;align-items:center;gap:9px;border:2px solid #ff1d2d;background:#080808;color:#fff;border-radius:999px;padding:7px 14px 7px 7px;box-shadow:0 0 9px #ff102b,0 8px 28px #000b;font-weight:900;cursor:pointer}
  #mbcMoneyChat .money-launch .money-icon{width:58px;height:58px;flex:0 0 58px}
  #mbcMoneyChat .money-launch b{display:block;font-size:13px;line-height:1.15;font-style:italic}
  #mbcMoneyChat .money-launch small{display:block;color:#ff3848;font-size:10px;margin-top:3px}
  #mbcMoneyChat .money-icon{display:grid;place-items:center;border-radius:50%;background:radial-gradient(circle at 50% 35%,#282020,#050505 70%);border:2px solid #ff1d2d;box-shadow:0 0 8px #ff1d2d;overflow:hidden}
  #mbcMoneyChat .money-icon svg{width:100%;height:100%}
  #mbcMoneyChat .money-panel{position:absolute;right:0;bottom:78px;width:min(390px,calc(100vw - 24px));height:min(620px,calc(100dvh - 105px));display:flex;flex-direction:column;overflow:hidden;background:#080809;border:2px solid #f21b2b;border-radius:20px;box-shadow:0 0 18px #f21b2b99,0 18px 55px #000c}
  #mbcMoneyChat .money-panel[hidden]{display:none}
  #mbcMoneyChat .money-head{position:relative;display:flex;align-items:center;gap:12px;padding:17px 14px;background:radial-gradient(ellipse at 25% 30%,#4b080e,#100d0f 65%);border-bottom:2px solid #ed1728;min-height:135px}
  #mbcMoneyChat .money-head .money-icon{width:104px;height:104px;flex:0 0 104px;border-width:3px}
  #mbcMoneyChat .money-head strong{display:block;color:#ff1728;font-size:clamp(27px,7vw,37px);font-weight:1000;font-style:italic;letter-spacing:-1px;text-shadow:2px 3px #390006}
  #mbcMoneyChat .money-head small{display:block;color:#fff;font-size:11px;font-weight:800;margin-top:4px}
  #mbcMoneyChat .money-head .money-tagline{display:block;color:#ddd;font-size:11px;font-style:italic;margin-top:7px}
  #mbcMoneyChat .money-close{position:absolute;right:8px;top:7px;background:#171719;border:1px solid #555;color:#fff;border-radius:50%;width:30px;height:30px;font-size:21px;cursor:pointer}
  #mbcMoneyChat .money-log{flex:1;overflow:auto;padding:14px;display:flex;flex-direction:column;gap:10px;background:linear-gradient(#0a090a,#111012)}
  #mbcMoneyChat .money-msg{max-width:88%;padding:12px 13px;border-radius:15px;font-size:13px;line-height:1.5;white-space:pre-wrap;overflow-wrap:anywhere}
  #mbcMoneyChat .money-msg.bot{align-self:flex-start;background:#242326;border:1px solid #484348}
  #mbcMoneyChat .money-msg.typing{opacity:.72;font-style:italic}\n  #mbcMoneyChat .money-compose button:disabled,#mbcMoneyChat .money-quick button:disabled{opacity:.5;cursor:wait}\n  #mbcMoneyChat .money-msg.user{align-self:flex-end;background:linear-gradient(120deg,#f01829,#a90013);border:1px solid #ff3343}
  #mbcMoneyChat .money-quick{display:flex;flex-wrap:wrap;gap:7px;padding:0 13px 12px;background:#101012}
  #mbcMoneyChat .money-quick button{border:1px solid #f21b2b;background:#09090a;color:#fff;border-radius:20px;padding:8px 10px;font-size:11px;cursor:pointer}
  #mbcMoneyChat .money-quick button:active{background:#9d0716}
  #mbcMoneyChat .money-compose{display:flex;gap:7px;padding:11px;border-top:1px solid #5b252b;background:#080809}
  #mbcMoneyChat .money-compose input{min-width:0;flex:1;padding:12px;border:1px solid #777;border-radius:24px;background:#151416;color:#fff;font-size:13px}
  #mbcMoneyChat .money-compose button{border:0;border-radius:50%;width:48px;height:48px;background:#ed1026;color:#fff;font-size:17px;font-weight:900;cursor:pointer}
  #mbcMoneyChat .money-note{padding:0 13px 10px;color:#999;font-size:10px;background:#101012}
  @media(max-width:520px){#framed-artwork-2027{padding-bottom:145px!important}#mbcMoneyChat{right:12px;bottom:12px}#mbcMoneyChat .money-panel{bottom:76px;right:-2px;height:min(620px,calc(100dvh - 90px))}#mbcMoneyChat .money-head{min-height:118px}#mbcMoneyChat .money-head .money-icon{width:84px;height:84px;flex-basis:84px}}
  `;
  document.head.append(style);
  const root=document.createElement('div');root.id='mbcMoneyChat';
  root.innerHTML='<section class="money-panel" id="moneyChatPanel" aria-label="Chat with Money" hidden><header class="money-head"><span class="money-icon" aria-label="Money mascot"><svg viewBox="0 0 100 100" role="img" aria-hidden="true"><path d="M15 35 L22 12 Q50 2 78 12 L85 35Z" fill="#050505" stroke="#eee" stroke-width="3"/><path d="M18 28H82V37H18Z" fill="#d20b20"/><path d="M10 39Q50 28 90 39L86 48H14Z" fill="#050505" stroke="#ddd" stroke-width="2"/><ellipse cx="50" cy="59" rx="30" ry="29" fill="#f4c49b" stroke="#111" stroke-width="3"/><path d="M23 54Q30 42 43 48M57 48Q72 42 78 54" fill="none" stroke="#33231e" stroke-width="3" stroke-linecap="round"/><circle cx="39" cy="57" r="3" fill="#171313"/><circle cx="62" cy="57" r="3" fill="#171313"/><path d="M26 66Q37 58 49 67Q62 58 75 66Q69 83 51 77Q33 84 26 66Z" fill="#fff" stroke="#171313" stroke-width="2"/><path d="M44 83L50 88L56 83L54 94H46Z" fill="#e50920"/><path d="M35 92L50 86L65 92" fill="none" stroke="#eee" stroke-width="3"/></svg></span><div><strong>MONEY</strong><small>MBC LIVE CHAT ASSISTANT</small><span class="money-tagline">Your Monopoly Boyz Customs helper</span></div><button class="money-close" type="button" aria-label="Close chat">×</button></header><div class="money-log" id="moneyChatLog" aria-live="polite"></div><div class="money-quick"><button type="button" data-question="What services and prices do you offer?">Services & prices</button><button type="button" data-question="How do I place an order?">Place an order</button><button type="button" data-question="What payment methods do you accept?">Payment options</button><button type="button" data-question="How do rewards work?">Rewards</button><button type="button" data-question="How can I check my order?">Check my order</button></div><div class="money-note">AI-powered shop assistant. Never share passwords or payment details here.</div><form class="money-compose" id="moneyChatForm"><input id="moneyChatInput" maxlength="500" autocomplete="off" placeholder="Ask Money a question…" aria-label="Message Money"><button type="submit">Send</button></form></section><button class="money-launch" type="button" aria-expanded="false" aria-controls="moneyChatPanel"><span class="money-icon" aria-label="Money mascot"><svg viewBox="0 0 100 100" role="img" aria-hidden="true"><path d="M15 35 L22 12 Q50 2 78 12 L85 35Z" fill="#050505" stroke="#eee" stroke-width="3"/><path d="M18 28H82V37H18Z" fill="#d20b20"/><path d="M10 39Q50 28 90 39L86 48H14Z" fill="#050505" stroke="#ddd" stroke-width="2"/><ellipse cx="50" cy="59" rx="30" ry="29" fill="#f4c49b" stroke="#111" stroke-width="3"/><path d="M23 54Q30 42 43 48M57 48Q72 42 78 54" fill="none" stroke="#33231e" stroke-width="3" stroke-linecap="round"/><circle cx="39" cy="57" r="3" fill="#171313"/><circle cx="62" cy="57" r="3" fill="#171313"/><path d="M26 66Q37 58 49 67Q62 58 75 66Q69 83 51 77Q33 84 26 66Z" fill="#fff" stroke="#171313" stroke-width="2"/><path d="M44 83L50 88L56 83L54 94H46Z" fill="#e50920"/><path d="M35 92L50 86L65 92" fill="none" stroke="#eee" stroke-width="3"/></svg></span><span><b>CHAT WITH MONEY</b><small>MBC SUPPORT</small></span></button>';
  document.body.append(root);
  const panel=root.querySelector('.money-panel'), launcher=root.querySelector('.money-launch'), log=root.querySelector('.money-log'), input=root.querySelector('#moneyChatInput');
  const add=(text,who='bot')=>{const p=document.createElement('div');p.className='money-msg '+who;p.textContent=text;log.append(p);log.scrollTop=log.scrollHeight;return p;};
  const history=[];
  let busy=false;
  const form=root.querySelector('#moneyChatForm');
  const sendButton=form.querySelector('button[type="submit"]');
  const quickButtons=[...root.querySelectorAll('[data-question]')];
  const setBusy=value=>{
    busy=value;
    input.disabled=value;
    sendButton.disabled=value;
    sendButton.textContent=value?'…':'Send';
    quickButtons.forEach(b=>b.disabled=value);
  };
  const ask=async q=>{
    const value=String(q||'').trim();
    if(!value||busy)return;
    add(value,'user');
    history.push({role:'user',content:value});
    const typing=add('Money is thinking…');
    typing.classList.add('typing');
    setBusy(true);
    const startedAt=Date.now();
    try{
      const client=window.__mbcClient;
      if(!client?.functions?.invoke)throw new Error('The secure chat connection is still loading. Please refresh and try again.');
      const {data,error}=await client.functions.invoke('money-ai',{body:{messages:history.slice(-12)}});
      if(error)throw new Error(error.message||'Money could not connect to the AI service.');
      if(data?.error)throw new Error(data.error);
      if(typeof data?.reply!=='string'||!data.reply.trim())throw new Error('Money did not receive a complete answer. Please try again.');
      const remainingPause=Math.max(0,1400-(Date.now()-startedAt));
      if(remainingPause)await new Promise(resolve=>setTimeout(resolve,remainingPause));
      typing.remove();
      add(data.reply);
      history.push({role:'assistant',content:data.reply});
      while(history.length>12)history.shift();
    }catch(error){
      typing.remove();
      history.pop();
      add(error?.message||'Money is temporarily unavailable. Please try again soon.');
    }finally{
      setBusy(false);
      input.focus();
    }
  };
  const open=()=>{panel.hidden=false;launcher.hidden=true;launcher.setAttribute('aria-expanded','true');if(!log.children.length)add('What’s good! I’m Money, the AI assistant for Monopoly Boyz Customs. Ask me about custom artwork, live prices, orders, or rewards.');input.focus();};
  const close=()=>{panel.hidden=true;launcher.hidden=false;launcher.setAttribute('aria-expanded','false');launcher.focus();};
  launcher.addEventListener('click',open);root.querySelector('.money-close').addEventListener('click',close);
  document.querySelectorAll('[data-money-chat-open]').forEach(link=>link.addEventListener('click',event=>{event.preventDefault();open();}));
  document.querySelectorAll('[data-money-chat-topic="framed-artwork"]').forEach(button=>{
    button.addEventListener('click',event=>{
      event.preventDefault();
      open();
      ask("I’m interested in framed artwork orders starting January 2027. Please help me understand the framed-artwork options, answer my questions, explain what information you need from me, and guide me to the correct next step to place an order. Ask me one question at a time and do not claim an order is placed until I complete checkout.");
    });
  });
  root.querySelector('#moneyChatForm').addEventListener('submit',e=>{e.preventDefault();ask(input.value);input.value='';input.focus();});
  root.querySelectorAll('[data-question]').forEach(b=>b.addEventListener('click',()=>ask(b.dataset.question)));
})();