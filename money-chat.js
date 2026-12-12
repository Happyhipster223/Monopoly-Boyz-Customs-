(() => {
  if (document.getElementById('mbcMoneyChat')) return;
  const style = document.createElement('style');
  style.textContent = `
  #mbcMoneyChat{position:fixed;right:20px;bottom:20px;z-index:9999;font-family:Arial,sans-serif;color:#f8f8f8}
  #mbcMoneyChat *{box-sizing:border-box}
  #mbcMoneyChat .money-launch{display:flex;align-items:center;gap:10px;border:1px solid #ff5365;background:linear-gradient(135deg,#ed1026,#76000e);color:#fff;border-radius:999px;padding:12px 17px;box-shadow:0 8px 28px #0009;font-weight:900;cursor:pointer}
  #mbcMoneyChat .money-icon{width:34px;height:34px;display:grid;place-items:center;border-radius:50%;background:#090909;border:1px solid #ff8793;font-size:17px}
  #mbcMoneyChat .money-launch small{display:block;font-size:10px;font-weight:500;opacity:.85;margin-top:2px}
  #mbcMoneyChat .money-panel{position:absolute;right:0;bottom:65px;width:min(365px,calc(100vw - 28px));height:min(540px,calc(100dvh - 115px));display:flex;flex-direction:column;overflow:hidden;background:#101012;border:1px solid #6e202b;border-radius:16px;box-shadow:0 18px 55px #000b}
  #mbcMoneyChat .money-panel[hidden]{display:none}
  #mbcMoneyChat .money-head{display:flex;align-items:center;gap:11px;padding:15px;background:linear-gradient(120deg,#30070e,#141114);border-bottom:1px solid #57202a}
  #mbcMoneyChat .money-head .money-icon{flex:0 0 38px}
  #mbcMoneyChat .money-head strong{display:block;font-size:14px}
  #mbcMoneyChat .money-head small{display:block;color:#ff9aa5;font-size:11px;margin-top:4px}
  #mbcMoneyChat .money-close{margin-left:auto;background:transparent;border:0;color:#fff;font-size:24px;cursor:pointer}
  #mbcMoneyChat .money-log{flex:1;overflow:auto;padding:14px;display:flex;flex-direction:column;gap:10px}
  #mbcMoneyChat .money-msg{max-width:88%;padding:11px 12px;border-radius:12px;font-size:13px;line-height:1.5;white-space:pre-wrap;overflow-wrap:anywhere}
  #mbcMoneyChat .money-msg.bot{align-self:flex-start;background:#242124;border:1px solid #3d3034}
  #mbcMoneyChat .money-msg.user{align-self:flex-end;background:#7e0c1b;border:1px solid #b32133}
  #mbcMoneyChat .money-quick{display:flex;flex-wrap:wrap;gap:7px;padding:0 13px 12px}
  #mbcMoneyChat .money-quick button{border:1px solid #71303a;background:#1c1417;color:#ffb0b8;border-radius:20px;padding:7px 10px;font-size:11px;cursor:pointer}
  #mbcMoneyChat .money-compose{display:flex;gap:7px;padding:11px;border-top:1px solid #38282c;background:#0b0b0d}
  #mbcMoneyChat .money-compose input{min-width:0;flex:1;padding:12px;border:1px solid #494044;border-radius:9px;background:#181619;color:#fff;font-size:13px}
  #mbcMoneyChat .money-compose button{border:0;border-radius:9px;padding:0 15px;background:#ed1026;color:#fff;font-weight:900;cursor:pointer}
  #mbcMoneyChat .money-note{padding:0 13px 10px;color:#888;font-size:10px}
  @media(max-width:520px){#mbcMoneyChat{right:12px;bottom:12px}#mbcMoneyChat .money-panel{bottom:61px;right:-2px;height:min(560px,calc(100dvh - 95px))}}
  `;
  document.head.append(style);
  const root=document.createElement('div');root.id='mbcMoneyChat';
  root.innerHTML='<section class="money-panel" id="moneyChatPanel" aria-label="Chat with Money" hidden><header class="money-head"><span class="money-icon">M</span><div><strong>Money · MBC Assistant</strong><small>Automated shop helper · Available anytime</small></div><button class="money-close" type="button" aria-label="Close chat">×</button></header><div class="money-log" id="moneyChatLog" aria-live="polite"></div><div class="money-quick"><button type="button" data-question="What services and prices do you offer?">Services & prices</button><button type="button" data-question="How do I place an order?">Place an order</button><button type="button" data-question="What payment methods do you accept?">Payment options</button><button type="button" data-question="How do rewards work?">Rewards</button><button type="button" data-question="How can I check my order?">Check my order</button></div><div class="money-note">Money is an automated assistant. For personal help, email the shop.</div><form class="money-compose" id="moneyChatForm"><input id="moneyChatInput" maxlength="500" autocomplete="off" placeholder="Ask Money a question…" aria-label="Message Money"><button type="submit">Send</button></form></section><button class="money-launch" type="button" aria-expanded="false" aria-controls="moneyChatPanel"><span class="money-icon">M</span><span>Chat with Money<small>Need help? Ask me</small></span></button>';
  document.body.append(root);
  const panel=root.querySelector('.money-panel'), launcher=root.querySelector('.money-launch'), log=root.querySelector('.money-log'), input=root.querySelector('#moneyChatInput');
  const add=(text,who='bot')=>{const p=document.createElement('div');p.className='money-msg '+who;p.textContent=text;log.append(p);log.scrollTop=log.scrollHeight;};
  const answer=q=>{
    const s=q.toLowerCase();
    if(/price|cost|service|logo|cover|album|decal|banner|quote/.test(s)) return 'Here are the current starting prices:\n• Custom logos: from $15\n• Album / cover art: from $20\n• Gaming decals: $7.25\n• Gaming banners and other custom work: ask for a quote\n• Design preview: $5 (refundable if you decide not to continue after reviewing it).\nFinal prices are confirmed by the shop before work begins.';
    if(/order|place|buy|submit|start/.test(s)) return 'To place an order, sign in or create a customer account, then open the Order page. Choose a service, describe your idea, select a payment preference and add your reference pictures. Your request opens an email for you to review and send.';
    if(/payment|pay|cash ?app|paypal|square|card/.test(s)) return 'The shop currently lists Cash App ($MonopolyBoii007) and PayPal. Square card checkout is marked as coming soon. Please wait for the shop to confirm your quote and payment amount, and verify the recipient before paying.';
    if(/reward|spin|wheel|prize|discount/.test(s)) return 'Visit the Rewards page to use the Money Custom Wheel. You need to sign in to spin. New accounts start with 3 free spins, then receive 1 free spin every 24 hours, subject to the shop’s wheel rules.';
    if(/track|status|my order|check.*order|order.*check/.test(s)) return 'To check an order, sign in and open Account Settings → Order History & Tracking. You can also contact the shop at Monopolyboyzgaming@gmail.com and include the email used for your order.';
    if(/account|login|log in|sign in|password|reset/.test(s)) return 'Open the Account page to create an account or log in. If you forgot your password, choose “Forgot password?” on the login form and follow the email link.';
    if(/human|person|owner|contact|email|support|help me/.test(s)) return 'For personal help from the shop, email Monopolyboyzgaming@gmail.com. Include your order details if your question is about an existing order.';
    if(/hello|hi\b|hey\b|good morning|good afternoon/.test(s)) return 'Hey! I’m Money, the Monopoly Boyz Customs shop assistant. I can help with services, prices, orders, payments, accounts and rewards. What do you need help with?';
    return 'I can help with shop services and prices, placing an order, payment options, account access, order tracking and rewards. Try one of the quick questions below, or email Monopolyboyzgaming@gmail.com for personal assistance.';
  };
  const ask=q=>{const v=q.trim();if(!v)return;add(v,'user');add(answer(v));};
  const open=()=>{panel.hidden=false;launcher.hidden=true;launcher.setAttribute('aria-expanded','true');if(!log.children.length)add('Hi! I’m Money, your Monopoly Boyz Customs assistant. Ask me about prices, orders, payments, account help or rewards.');input.focus();};
  const close=()=>{panel.hidden=true;launcher.hidden=false;launcher.setAttribute('aria-expanded','false');launcher.focus();};
  launcher.addEventListener('click',open);root.querySelector('.money-close').addEventListener('click',close);
  root.querySelector('#moneyChatForm').addEventListener('submit',e=>{e.preventDefault();ask(input.value);input.value='';input.focus();});
  root.querySelectorAll('[data-question]').forEach(b=>b.addEventListener('click',()=>ask(b.dataset.question)));
})();