(()=>{
const $=id=>document.getElementById(id), catalog=globalThis.WMFilterCatalog||[], dnr=chrome.declarativeNetRequest;
const keys={enabled:'blockEnabled',ads:'blockAds',trackers:'blockTrackers',third:'blockThird',sites:'blockSites',cosmetic:'blockCosmetic',custom:'blockCustom',allow:'blockAllow'};
const status=t=>$('blockStatus').textContent=t;
const picks=new Map();
for(const group of [...new Set(catalog.map(x=>x.group))]){
 const section=document.createElement('details'),summary=document.createElement('summary');summary.textContent=({default:'Recommended protection',malware:'Security',ads:'Advertising',privacy:'Privacy',annoyances:'Distractions & annoyances',regions:'Regional filters',regional:'Regional filters'})[group]||group;section.append(summary);section.open=group==='default';
 for(const item of catalog.filter(x=>x.group===group)){const l=document.createElement('label'),c=document.createElement('input');c.type='checkbox';picks.set(item.id,c);l.append(c,document.createTextNode(item.name+' ('+item.count.toLocaleString()+' rules)'));section.append(l);c.onchange=count;}
 $('filterLists').append(section);
}
function selected(){return catalog.filter(x=>picks.get(x.id).checked).map(x=>x.id);}
function total(ids){return catalog.filter(x=>ids.includes(x.id)).reduce((n,x)=>n+x.count,0);}
function count(){const ids=selected();$('filterCount').textContent=ids.length+' lists · '+total(ids).toLocaleString()+' rules selected (limit: 30,000 rules / 50 lists).';}
function select(ids){for(const [id,c] of picks)c.checked=ids.includes(id);count();}
$('filterRecommended').onclick=()=>select(catalog.filter(x=>x.recommended).map(x=>x.id));$('filterNone').onclick=()=>select([]);
const read=()=>({...Object.fromEntries(Object.entries(keys).map(([k,id])=>[k,$(id).type==='checkbox'?$(id).checked:$(id).value])),lists:selected()});
async function init(){const {blocking}=await chrome.storage.local.get('blocking');const s={...WMBlocking.defaults,...blocking};for(const [k,id] of Object.entries(keys)){if($(id).type==='checkbox')$(id).checked=s[k];else $(id).value=s[k];}select(Array.isArray(s.lists)?s.lists:catalog.filter(x=>x.recommended).map(x=>x.id));const rules=await dnr.getDynamicRules(),active=await dnr.getEnabledRulesets();status(rules.length+' dynamic + '+total(active).toLocaleString()+' static rules active.');$('blockSave').disabled=false;}
$('blockSave').disabled=true;
$('blockSave').onclick=async()=>{const b=$('blockSave');b.disabled=true;try{const r=await WMBlockService.request(read());status('Saved. '+r.dynamic+' dynamic + '+r.static.toLocaleString()+' static rules active. Reload affected pages.');}catch(e){status('Error: '+e.message);}finally{b.disabled=false;}};
$('blockImport').onchange=async()=>{try{const f=$('blockImport').files[0];if(!f)return;if(f.size>4e6)throw Error('Filter file too large');const r=WMBlocking.parse(await f.text()),existing=WMBlocking.parse($('blockCustom').value);$('blockCustom').value=[...new Set([...existing.domains,...r.domains])].join('\n');status(r.domains.length+' supported domains imported; '+r.invalid.length+' unsupported lines skipped. Apply to activate.');}catch(e){status(e.message);}finally{$('blockImport').value='';}};
$('blockExport').onclick=()=>{const url=URL.createObjectURL(new Blob([JSON.stringify(read(),null,2)],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download='webmorph-blocking.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);};init().catch(e=>status(e.message));})();
