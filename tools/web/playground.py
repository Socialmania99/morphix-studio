from pathlib import Path
import re,json,base64
src=Path(__file__).resolve().parents[2]/"extension/src"
icon=lambda f:'data:image/png;base64,'+base64.b64encode((src.parent/'icons'/f).read_bytes()).decode()
def js(file):return '<script>'+(src/file).read_text().replace('</script','<\\/script')+'</script>'
stub="""<script>
const apiCalls=[],listen={addListener:f=>apiCalls.push(f)},none={addListener(){}};
const route=id=>parent.postMessage({view:id},'*');
const example={id:1,windowId:1,url:'https://studio.example/playground',active:true};
const store={'morphix:prefs':{view:'compact',dockWidth:350}};
const set=async v=>{const ch={};for(const [k,x] of Object.entries(v)){ch[k]={oldValue:store[k],newValue:x};store[k]=structuredClone(x);}apiCalls.forEach(f=>f(ch,'local'))};
const unsupported=()=>{parent.postMessage({notice:true},'*');return {ok:false,error:'Install Morphix to use browser features.'}};
window.chrome=window.chrome||{};
Object.assign(window.chrome,{
runtime:{id:'demo',getManifest:()=>({version:'0.1.0'}),onMessage:none,getURL:k=>k,openOptionsPage:()=>route('Dashboard'),sendMessage:async m=>{
 if(m.mx==='open'){route(m.page.includes('welcome')?'Quick start':'Dashboard');return {ok:true}}
 if(m.mx==='state'||m.mx==='closePanel')return {ok:true};
 if(m.mx==='inject'){route('Editor');return {ok:true}}
 if(m.mx==='blockGet'||m.mx==='siteGet')return {ok:true,theme:'original',enabled:false,lists:[],catalog:[]};
 return unsupported();
}},
storage:{onChanged:listen,local:{get:async k=>k==null?store:Object.fromEntries([].concat(k).map(n=>[n,structuredClone(store[n])])),set,remove:async k=>delete store[k],clear:async()=>Object.keys(store).forEach(k=>delete store[k]),getBytesInUse:async()=>0,QUOTA_BYTES:10485760}},
sidePanel:{open:async()=>route('Editor')},
tabs:{query:async()=>[example],sendMessage:async(id,m)=>m.mx==='state'?null:unsupported(),create:async()=>route('Quick start'),getCurrent:async()=>example,remove:async()=>route('Editor'),reload:()=>route('Editor')},
permissions:{getAll:async()=>({origins:[]}),request:async()=>{unsupported();return false}}
});
window.close=()=>{};
</script>"""
csp="""<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data: blob:; font-src data:">"""
pages={}
for k,n in [('Popup','popup'),('Dashboard','options'),('Quick start','welcome')]:
 s=(src/(n+'.html')).read_text()
 s=re.sub(r'<link rel="stylesheet" href="([^"]+)">',lambda m:'<style>'+(src/m[1]).read_text()+'</style>',s)
 s=re.sub(r'\.\./icons/(icon\d+.png)',lambda m:icon(m[1]),s)
 s=s.replace('<head>','<head>'+csp+stub)
 s=re.sub(r'<script src="([^"]+)"></script>',lambda m:js(m[1]),s)
 pages[k]=s
art="""<!doctype html><html><head><meta charset=utf-8>"""+csp+stub+"""<style>
body{margin:0;color:#15282a;background:#f1f6f5;font:16px/1.5 system-ui,sans-serif;min-height:100vh}
main{max-width:890px;margin:auto;padding:clamp(22px,5vw,75px)}
small{font-weight:700;font-size:11px;letter-spacing:2px;color:#08775c;text-transform:uppercase}
h1{font-size:clamp(28px,4vw,62px);line-height:1.06;letter-spacing:-.055em;margin:15px 0}
p{font-size:clamp(14px,1.3vw,18px);color:#496164;max-width:530px}
section{margin-top:34px;height:max(275px,41vh);position:relative;background-color:#fff;background-image:radial-gradient(#c9d8d6 1px,transparent 1px);background-size:18px 18px;border:1px solid #c8dbd7;border-radius:18px;display:grid;place-items:center}
section span{color:#65827c;background:white;padding:10px 16px;border-radius:12px;border:1px solid #dae7e5}
aside{margin-top:20px;font-size:14px;color:#33504d}
</style></head><body><main><small>Interactive sample page</small><h1>Try an edit.</h1><p>Choose Float, then drag the dotted grip to the left for a single row or to the right to wrap the icons. Select the panel icon to dock again.</p><section><span>Select Vector shapes and drag here</span></section><aside><b>Resize the tools</b> &nbsp; Drag the mint corner to change the width and icon size. In List, try folding a section and switching to Float.</aside></main>"""
art+=''.join(js(name+'.js') for name in ['vectors','workspace','panel','studio','devices','bench','bench-more','lab','bench-lab'])
art+="""<script>
const engine=window.__morphix;
engine.api.S.host='studio.example';engine.api.emit();
addEventListener('message',e=>{if(e.source===parent && e.data==='resume' && !engine.api.S.active)engine.show()});
</script></body></html>"""
pages['Editor']=art
html="""<!doctype html><html lang="en"><head><meta charset=utf-8><meta name=viewport content="width=device-width, initial-scale=1"><title>Morphix Studio · Interactive preview</title>
<style>*{box-sizing:border-box}body{margin:0;background:#0e1418;font:14px system-ui;color:#f2f9f8}header,nav{display:flex;align-items:center;gap:8px;flex-wrap:wrap}header{padding:12px 18px;border-bottom:1px solid #334148}header a{color:inherit;text-decoration:none;font-weight:bold;margin-right:12px}header a:hover{color:#89edcc}header img{width:28px;border-radius:7px}button{font:inherit;border:0;border-radius:8px;padding:8px 13px;background:transparent;color:#bad0d0;cursor:pointer}button:hover{background:#243237}button[aria-pressed=true]{background:#73e7c6;color:#11332d}small{margin-left:auto;color:#a4b8bf}body{height:100dvh;display:flex;flex-direction:column}main{flex:1;min-height:0;display:grid;place-items:center;background:radial-gradient(ellipse at center,#21363d,#10161b)}iframe{height:100%;width:100%;border:0;grid-area:1/1;min-height:0}iframe[hidden]{display:none}iframe[title=Popup]{width:min(100%,380px);height:min(100%,560px);border-radius:16px;box-shadow:0 20px 80px #0005;outline:1px solid #35464d}output{position:absolute;bottom:25px;left:50%;transform:translateX(-50%);border-radius:20px;background:#112629;padding:13px 22px}output:empty{display:none}@media(max-width:650px){header{padding:7px}nav{gap:0;width:100%}header:after{content:"Swipe sideways to see the editor tools";color:#b3c7ce;font-size:11px}main{overflow:auto;place-items:stretch}iframe[title=Editor]{width:max(100%,710px)}iframe{justify-self:start}button{padding:6px;font-size:12px}small{display:none}}</style></head>
<body><header><img src="LOGO" alt=""><a href="index.html" aria-label="Back to Morphix Studio">Morphix Studio ↗</a><nav></nav><small>Sample data · Browser actions require installation</small></header><main></main><output></output>
<script>
const sources=RENDERED,frames={},tabs={};
function show(k){
 if(!Object.hasOwn(sources,k))return;
 for(const id of Object.keys(tabs)){tabs[id].setAttribute('aria-pressed',String(k===id));if(frames[id])frames[id].hidden=id!==k}
 if(!frames[k]){const f=frames[k]=document.createElement('iframe');f.title=k;f.setAttribute('sandbox','allow-scripts');f.srcdoc=sources[k];document.querySelector('main').append(f)}
 else if(k==='Editor')frames[k].contentWindow.postMessage('resume','*')
}
for(const id of ['Editor','Popup','Dashboard','Quick start']){const b=tabs[id]=document.createElement('button');b.textContent=id;b.onclick=()=>show(id);document.querySelector('nav').append(b)}
let timer;addEventListener('message',e=>{if(!Object.values(frames).some(f=>f.contentWindow===e.source))return;
 if(e.data?.notice){const n=document.querySelector('output');n.textContent='Install the extension to use this browser action.';clearTimeout(timer);timer=setTimeout(()=>n.textContent='',2400)}
 if(e.data?.view)show(e.data.view)
});
show('Editor');
</script></body></html>"""
out=src.parents[1]/'docs/playground.html'
out.write_text(html.replace('LOGO',icon('icon48.png')).replace('RENDERED',json.dumps(pages).replace('<','\\u003c')))
