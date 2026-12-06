importScripts('core.js','blocking.js','filter-catalog.js','blocking-service.js');
let blockingQueue=Promise.resolve();
chrome.runtime.onInstalled.addListener(async()=>{const {state}=await chrome.storage.local.get('state');if(!state)await chrome.storage.local.set({state:{version:1,global:{},sites:{},paused:false}});});
const queues=new Map();
chrome.runtime.onMessage.addListener((m,s,reply)=>{
 if(m?.type==='wm-blocking-update'||m?.type==='wm-blocking-toggle'){
  if(s.id!==chrome.runtime.id||!s.url||!['src/popup.html','src/options.html'].some(p=>s.url.startsWith(chrome.runtime.getURL(p))&&(s.url===chrome.runtime.getURL(p)||['?','#'].includes(s.url.charAt(chrome.runtime.getURL(p).length)))))return;
  const work=blockingQueue.catch(()=>{}).then(async()=>WMBlockService.apply(m.type==='wm-blocking-toggle'?{...await WMBlockService.get(),enabled:m.enabled===true}:m.settings));blockingQueue=work;work.then(result=>reply({ok:true,result}),e=>reply({ok:false,error:e.message}));return true;
 }
 if(m?.type!=='wm-apply-user-css'||s.id!==chrome.runtime.id||!s.tab||!s.documentId||!Number.isInteger(s.frameId))return;
 const doc=s.documentId, tabId=s.tab.id, key='wm-css-'+tabId+'-'+doc;
 try{if(s.frameId!==0&&new URL(s.url).origin!==new URL(s.tab.url).origin)return reply({ok:false,error:'Embedded site not authorized for this profile'});}catch{return reply({ok:false,error:'Unsupported embedded page'});}
 const work=(queues.get(tabId)||Promise.resolve()).catch(()=>{}).then(async()=>{
  const host=WM.key(s.url), {state={}}=await chrome.storage.local.get('state');
  const profile=WM.resolve(state,host),css=state.paused||m.suspend===true?'':WM.css(profile);
  const prior=(await chrome.storage.session.get(key))[key];
  const priorCSS=prior?.css??(prior?.profile?WM.css(prior.profile):'');
  if(prior?.doc===doc&&priorCSS===css&&m.force!==true)return {ok:true};
  const target={tabId,documentIds:[doc]};
  if(prior?.doc===doc&&priorCSS){await chrome.scripting.removeCSS({target,css:priorCSS,origin:'USER'});await chrome.storage.session.remove(key);}
  if(css){
   try{await chrome.scripting.insertCSS({target,css,origin:'USER'});}catch(e){if(priorCSS){try{await chrome.scripting.insertCSS({target,css:priorCSS,origin:'USER'});await chrome.storage.session.set({[key]:prior});}catch{}}throw e;}
   try{await chrome.storage.session.set({[key]:{doc,profile}});}catch(e){await chrome.scripting.removeCSS({target,css,origin:'USER'});throw e;}
  }else await chrome.storage.session.remove(key);
  return {ok:true};
 });
 queues.set(tabId,work);work.then(reply,e=>reply({ok:false,error:e.message})).finally(()=>{if(queues.get(tabId)===work)queues.delete(tabId);});return true;
});
chrome.tabs.onRemoved.addListener(async tabId=>{const prefix='wm-css-'+tabId;const all=await chrome.storage.session.get(null);const keys=Object.keys(all).filter(k=>k===prefix||k.startsWith(prefix+'-'));if(keys.length)await chrome.storage.session.remove(keys);});
