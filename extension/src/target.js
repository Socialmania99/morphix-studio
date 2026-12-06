(()=>{const params=new URLSearchParams(location.search);const id=Number(params.get('tab'));const valid=t=>{try{return !!WM.key(t.url)}catch{return false}};let chosen;
async function get(){if(chosen!==undefined)return chosen;if(id>0){try{const t=await chrome.tabs.get(id);if(valid(t))return chosen=t}catch{}}if(!params.has('tab')){try{const [t]=await chrome.tabs.query({active:true,currentWindow:true});if(valid(t))return chosen=t}catch{}}return chosen=null;}
globalThis.WMTarget={get,valid};})();
