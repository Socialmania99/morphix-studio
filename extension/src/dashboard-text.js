(()=>{
  const root=document.documentElement, get=id=>document.getElementById(id);
  const minus=get('dashboardTextMinus'),plus=get('dashboardTextPlus'),reset=get('dashboardTextReset'),value=get('dashboardTextValue');
  if(!minus||!plus||!reset||!value)return;
  const normalize=x=>typeof x==='number'&&Number.isFinite(x)?Math.max(80,Math.min(140,Math.round(x/10)*10)):100;
  let size=100, pending=Promise.resolve();
  function render(){root.style.setProperty('--dashboard-text-scale',String(size/100));value.value=size+'%';minus.disabled=size<=80;plus.disabled=size>=140;reset.disabled=size===100;}
  function change(next){size=normalize(next);render();const saved=size;pending=pending.catch(()=>{}).then(()=>chrome.storage.local.set({dashboardTextSize:saved})).catch(()=>{const message=get('message');if(message)message.textContent='Dashboard text size changed, but could not be saved.';});}
  minus.disabled=plus.disabled=reset.disabled=true;
  (async()=>{try{size=normalize((await chrome.storage.local.get('dashboardTextSize')).dashboardTextSize);}catch{}render();})();
  minus.onclick=()=>change(size-10);plus.onclick=()=>change(size+10);reset.onclick=()=>change(100);
  const range=get('size');
  function step(delta){if(!range||range.disabled)return;range.value=String(Math.max(Number(range.min),Math.min(Number(range.max),Number(range.value)+delta)));range.dispatchEvent(new Event('input',{bubbles:true}));range.dispatchEvent(new Event('change',{bubbles:true}));}
  get('websiteTextMinus').onclick=()=>step(-5);get('websiteTextPlus').onclick=()=>step(5);
})();
