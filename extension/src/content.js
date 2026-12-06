/* Reversible, bounded document and web-component customization controller. */
(()=>{
 if(globalThis.__wmInstalled)return;
 try{if(window.top!==window&&window.top.location.origin!==location.origin)return;}catch{return;}
 // Ignore browser-protected documents even if an extension registration matches.
 if(location.hostname==='chromewebstore.google.com'||location.hostname==='chrome.google.com'&&location.pathname.startsWith('/webstore'))return;
 globalThis.__wmInstalled=true;
 let manuallyConnected=false;
 let queue=Promise.resolve(),active=false,timer=0,generation=0,observer=null,scanning=false,dirty=false,profile=null,guard=false,customLinks=false,scale=100,shadowText='',shadowSheet=null;
 const surface='data-webmorph-surface',ink='data-webmorph-contrast',fontSize='data-wm-font-size',textMark='data-wm-text';
 const markers=`[${surface}],[${ink}],[${fontSize}],[${textMark}]`;
 const excluded='img,video,canvas,svg,svg *,picture,iframe,object,embed,input[type=color],input[type=range],input[type=checkbox],input[type=radio],script,style,link,meta,template,noscript';
 const media=matchMedia('(prefers-color-scheme: dark)');
 const roots=new Map();
 const knownHosts=new Set();let shadowTimer=0; // only roots reached through the authorized document
 const inlinePatches=new Map();
 const ownStyles=new WeakMap();
 const getParent=node=>node.parentElement||node.getRootNode()?.host||null;
 function rootOf(el){
  if(el.shadowRoot)return el.shadowRoot;
  // Chrome's extension-only DOM API is supported on permitted pages. Restrict
  // closed-root discovery to custom elements, not built-in browser controls.
  if(!el.localName.includes('-'))return null;
  try{return chrome.dom?.openOrClosedShadowRoot?.(el)||null;}catch{return null;}
 }
 function restoreInline(el,props){
  for(const [name,record] of props){
   if(el.style.getPropertyValue(name)===record.applied&&el.style.getPropertyPriority(name)==='important'){
    if(record.value)el.style.setProperty(name,record.value,record.priority);else el.style.removeProperty(name);
   }
  }
  ownStyles.set(el,el.getAttribute('style'));
 }
 function patchInline(el,name,value){
  const normalized=String(value);
  let props=inlinePatches.get(el);
  const prior=props?.get(name);
  const current=el.style.getPropertyValue(name),priority=el.style.getPropertyPriority(name);
  if(prior&&current===prior.applied&&priority==='important')return;
  // Only repair an explicit inline !important conflict in a shadow root.
  // Never overwrite ordinary inline styles or modify normal document inline CSS.
  if(priority!=='important'){if(prior)props.delete(name);return;}
  if(!props){props=new Map();inlinePatches.set(el,props);}
  props.set(name,{value:current,priority,applied:normalized});
  el.style.setProperty(name,normalized,'important');
  props.get(name).applied=el.style.getPropertyValue(name);
  ownStyles.set(el,el.getAttribute('style'));
 }
 function removeRoot(root,entry){
  try{if(entry.sheet)root.adoptedStyleSheets=root.adoptedStyleSheets.filter(s=>s!==entry.sheet);entry.node?.remove();root.querySelectorAll(markers).forEach(removeMarkers);}catch{}
 }
 function removeMarkers(el){el.removeAttribute(surface);el.removeAttribute(ink);el.removeAttribute(fontSize);el.removeAttribute(textMark);}
 function clear(){
  generation++;clearTimeout(timer);clearInterval(shadowTimer);shadowTimer=0;timer=0;knownHosts.clear();observer?.disconnect();observer=null;scanning=false;dirty=false;
  document.querySelectorAll(markers).forEach(removeMarkers);
  for(const [root,entry] of roots)removeRoot(root,entry);roots.clear();
  for(const [el,props] of inlinePatches)restoreInline(el,props);inlinePatches.clear();shadowSheet=null;
 }
 // Shadow roots have their own author cascade. Add equal specificity to generated
 // selectors so existing WebMorph rule order remains intact. Native USER-origin
 // priority is still used for the main document and same-origin frames.
 function boostShadowRules(rules){
  for(const rule of rules){
   if(rule.selectorText){
    const groups=[];let start=0,depth=0;const value=rule.selectorText;
    for(let i=0;i<value.length;i++){if(value[i]==='('||value[i]==='[')depth++;else if(value[i]===')'||value[i]===']')depth--;else if(value[i]===','&&!depth){groups.push(value.slice(start,i));start=i+1;}}groups.push(value.slice(start));
    try{rule.selectorText=groups.map(x=>{x=x.trim();if(x.includes(':host'))return x;const i=x.indexOf('::');const specificity=':not(#wm-a#wm-b#wm-c#wm-d)';return i<0?x+specificity:x.slice(0,i)+specificity+x.slice(i);}).join(', ');}catch{}
   }else if(rule.cssRules)boostShadowRules(rule.cssRules);
  }
 }
 function installRoot(root){
  if(!roots.has(root)){
   const entry={sheet:null,node:null};roots.set(root,entry);
   observer?.observe(root,observeOptions);
  }
  const entry=roots.get(root);
  if(!shadowText)return;
  // Constructed sheets are local to the component; no remote assets or scripts.
  // Reattach our sheet if a component replaces its adoptedStyleSheets.
  try{
   if(!shadowSheet){shadowSheet=new CSSStyleSheet();shadowSheet.replaceSync(shadowText);if(profile.strength==='force')boostShadowRules(shadowSheet.cssRules);}
   if(!root.adoptedStyleSheets.includes(shadowSheet))root.adoptedStyleSheets=[...root.adoptedStyleSheets,shadowSheet];
   entry.sheet=shadowSheet;
  }catch{
   if(!entry.node){entry.node=document.createElement('style');entry.node.textContent=shadowText;}
   if(!entry.node.isConnected)root.append(entry.node);
  }
 }
 const observeOptions={subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['class','style','hidden','open','aria-hidden']};
 function isText(node){return node.matches('input:not([type=hidden]),textarea,select,button,summary')||Array.from(node.childNodes).some(n=>n.nodeType===3&&n.textContent.trim());}
 function isIcon(node){return !!node.closest('[aria-hidden="true"],.material-icons,.material-symbols-outlined,.material-symbols-rounded,[class~="fa"],[class~="fas"],[class~="far"],[class~="fab"]');}
 function scan(){
  if(!active||scanning)return;const body=document.body;if(!body)return;
  scanning=true;dirty=false;const run=++generation;
  for(const [root,entry] of roots){if(!root.host?.isConnected){removeRoot(root,entry);roots.delete(root);}}
  for(const [el,props] of inlinePatches){if(!el.isConnected){restoreInline(el,props);inlinePatches.delete(el);}}
  // Clear measured font markers before measuring to avoid cumulative scaling.
  // Keep previous surface markers until each element is examined.
  for(const root of [document,...roots.keys()]){
   if(scale!==100)root.querySelectorAll(`[${fontSize}]`).forEach(n=>n.removeAttribute(fontSize));
   if(guard)root.querySelectorAll(`[${ink}]`).forEach(n=>n.removeAttribute(ink));
  }
  const walkers=[{walker:document.createTreeWalker(body,NodeFilter.SHOW_ELEMENT),node:body}];
  const candidates=[],sizes=[],backgrounds=new WeakMap();
  const dark=profile.theme==='dark'||profile.theme==='system'&&media.matches||profile.theme==='original'&&profile.customPalette&&WM.luminance([1,3,5].map(i=>parseInt(profile.paper.slice(i,i+2),16)))<.32;
  const themed=profile.theme!=='original'||profile.customPalette;
  const fg=profile.customPalette?profile.ink:dark?'#e5e7eb':'#20242a',bg=profile.customPalette?profile.paper:dark?'#17191d':'#ffffff',link=profile.customPalette?profile.accent:dark?'#a5c9ff':'#174ea6';
  const wantsText=profile.font!=='original'||profile.line>=1||profile.spacing||profile.wordGap;
  function finish(){if(run!==generation)return;scanning=false;if(dirty)schedule();}
  function pass(){
   if(!active||run!==generation)return;
   let count=0;
   while(walkers.length&&count++<350){
    const entry=walkers[0],node=entry.node;
    if(!node){walkers.shift();continue;}
    entry.node=entry.walker.nextNode();
    if(node.matches(excluded))continue;
    if(node.localName.includes('-'))knownHosts.add(node);
    const root=rootOf(node);
    if(root){installRoot(root);const walker=document.createTreeWalker(root,NodeFilter.SHOW_ELEMENT);walkers.push({walker,node:walker.nextNode()});}
    const inShadow=node.getRootNode()!==document;
    const style=getComputedStyle(node);if(style.display==='none')continue;
    // When a shadow component uses inline !important declarations, a local
    // stylesheet cannot beat them. Repair only conflicting visual declarations.
    const textual=isText(node),icon=isIcon(node);
    if(inShadow&&profile.strength==='force'&&themed&&!icon){
     if(textual||node.matches('a:any-link,[role="link"],span,strong,em,small'))patchInline(node,'color',node.closest('a:any-link,[role="link"]')?link:fg);
     const actual=WM.rgb(style.backgroundColor);
     if(actual&&actual[3]>.2&&WM.luminance(actual)>.32&&dark)patchInline(node,'background-color',bg);
     if(!dark&&actual&&actual[3]>.2&&WM.luminance(actual)<.32)patchInline(node,'background-color',bg);
    }
    if(guard){node.removeAttribute(surface);const own=WM.rgb(getComputedStyle(node).backgroundColor);if(own&&own[3]>.2&&WM.luminance(own)>.32)node.setAttribute(surface,'dark');}
    if(textual&&!icon){
     if(wantsText)node.setAttribute(textMark,'');
     candidates.push(node);
     if(scale!==100){const n=Math.round(parseFloat(getComputedStyle(node).fontSize)*4);if(n>=1&&n<=512)sizes.push([node,n]);}
    }
   }
   if(walkers.length){setTimeout(pass,0);return;}
   for(const [node,n] of sizes)if(node.isConnected)node.setAttribute(fontSize,String(n));
   if(!guard){finish();return;}
   let i=0;
   function effective(node){
    if(!node)return [23,25,29,1];if(backgrounds.has(node))return backgrounds.get(node);
    // Iterate ancestors rather than recursing on deeply nested pages.
    const chain=[];let current=node;
    while(current&&!backgrounds.has(current)){const own=WM.rgb(getComputedStyle(current).backgroundColor);chain.push([current,own]);if(own&&own[3]>=1)break;current=getParent(current);}
    let result=backgrounds.get(current)||[23,25,29,1];
    for(let j=chain.length-1;j>=0;j--){const [el,own]=chain[j];if(own)result=own[3]>=1?own:WM.composite(own,result);backgrounds.set(el,result);}return result;
   }
   function check(){
    if(!active||run!==generation)return;
    const end=Math.min(i+350,candidates.length);
    for(;i<end;i++){
     const node=candidates[i];if(!node.isConnected)continue;
     if(customLinks&&node.closest('a:any-link,[role="link"]'))continue;
     const fg=WM.rgb(getComputedStyle(node).color),bg=effective(node);if(!fg)continue;
     if(WM.contrast(WM.composite(fg,bg),bg)<4.5){const white=WM.contrast([255,255,255],bg),black=WM.contrast([17,17,17],bg);node.setAttribute(ink,white>=black?'light':'dark');}
    }
    if(i<candidates.length)setTimeout(check,0);else finish();
   }
   check();
  }
  pass();
 }
 function schedule(){if(!active)return;if(scanning){dirty=true;return;}if(timer)return;timer=setTimeout(()=>{timer=0;scan();},350);}
 async function applyGuard(){
  clear();const {state={}}=await chrome.storage.local.get('state');const p=WM.resolve(state,location.hostname);profile=p;customLinks=p.customPalette;scale=p.size;
  guard=p.contrastBoost&&(p.theme==='dark'||p.theme==='system'&&media.matches||p.theme==='original'&&p.customPalette&&WM.luminance([1,3,5].map(i=>parseInt(p.paper.slice(i,i+2),16)))<.32);
  active=!state.paused&&p.enabled&&!!WM.css(p);if(!active)return;
  shadowText=WM.shadowCSS(p);
  observer=new MutationObserver(records=>{if(records.some(r=>r.type!=='attributes'||r.attributeName!=='style'||ownStyles.get(r.target)!==r.target.getAttribute('style')))schedule();});
  observer.observe(document,observeOptions);schedule();
  shadowTimer=setInterval(()=>{if(!active||document.hidden)return;let changed=false;for(const el of knownHosts){if(!el.isConnected){knownHosts.delete(el);continue;}const root=rootOf(el);if(root&&(!roots.has(root)||roots.get(root).sheet&&!root.adoptedStyleSheets.includes(roots.get(root).sheet)||roots.get(root).node&&!roots.get(root).node.isConnected)){changed=true;break;}}if(changed)schedule();},2000);
 }
 function apply(force=false){if(force)manuallyConnected=true;const task=queue.catch(()=>{}).then(async()=>{const {autoOptOuts={}}=await chrome.storage.local.get('autoOptOuts');const originPattern=location.protocol+'//'+location.hostname+'/*';if(!manuallyConnected&&autoOptOuts[originPattern]===true){active=false;clear();const result=await chrome.runtime.sendMessage({type:'wm-apply-user-css',suspend:true});if(!result?.ok)throw Error(result?.error||'Unable to clear opted-out styling');return {ok:true,skipped:true};}active=false;clear();const result=await chrome.runtime.sendMessage({type:'wm-apply-user-css',force});if(!result?.ok)throw Error(result?.error||'Theme injection failed');await applyGuard();return result;});queue=task;return task;}
 chrome.storage.onChanged.addListener((changes,area)=>{if(area==='local'&&changes.state)apply().catch(console.warn);});
 chrome.runtime.onMessage.addListener((m,s,reply)=>{if(m?.type==='wm-refresh'&&s.id===chrome.runtime.id){apply(m.force===true).then(reply,e=>reply({ok:false,error:e.message}));return true;}});
 media.addEventListener('change',()=>apply().catch(console.warn));window.addEventListener('resize',schedule,{passive:true});
 document.addEventListener('DOMContentLoaded',schedule,{once:true});window.addEventListener('pageshow',e=>{if(e.persisted)apply(false).catch(console.warn);});
 apply().catch(console.warn);
})();
