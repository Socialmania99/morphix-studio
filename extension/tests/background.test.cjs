const {test}=require('node:test');const assert=require('node:assert/strict');const vm=require('node:vm');const fs=require('node:fs');const WM=require('../src/core.js');
test('user-origin injection, replacement, pause and stale document isolation',async()=>{
 let handler, state={global:{theme:'dark',strength:'force'}},session={},calls=[];
 const chrome={runtime:{id:'test',onInstalled:{addListener(){}},onMessage:{addListener(f){handler=f}}},storage:{local:{get:async()=>({state})},session:{get:async k=>({[k]:session[k]}),set:async d=>Object.assign(session,d),remove:async k=>delete session[k]}},scripting:{insertCSS:async d=>calls.push(['insert',d]),removeCSS:async d=>calls.push(['remove',d])},tabs:{onRemoved:{addListener(){}}}};
 vm.runInNewContext(fs.readFileSync(require.resolve('../src/background.js'),'utf8'),{chrome,WM,URL,importScripts(){}});
 const apply=(documentId='doc1',force=false)=>new Promise(resolve=>handler({type:'wm-apply-user-css',force},{id:'test',tab:{id:1},documentId,frameId:0,url:'https://example.com'},resolve));
 assert.equal((await apply()).ok,true);assert.equal(calls[0][1].origin,'USER');assert.equal(calls[0][1].target.documentIds[0],'doc1');
 await apply();assert.equal(calls.length,1);
 state.global.theme='light';await apply();assert.equal(calls[1][0],'remove');assert.equal(calls[1][1].css,calls[0][1].css);assert.equal(calls[2][0],'insert');
 state.paused=true;await apply();assert.equal(calls[3][0],'remove');assert.equal(Object.keys(session).length,0);
 state.paused=false;await apply('doc2');await apply('doc3');assert.equal(calls[5][0],'insert');assert.equal(calls[5][1].target.documentIds[0],'doc3');
 const start=calls.length; await apply('doc3',true);assert.deepEqual(calls.slice(start).map(x=>x[0]),['remove','insert']);
 for(const theme of ['dark','light','original','dark']){state.global.theme=theme;assert.equal((await apply('doc3',true)).ok,true);const expected=WM.css(WM.resolve(state,'example.com'));assert.equal(session['wm-css-1-doc3']?.profile?WM.css(session['wm-css-1-doc3'].profile):'',expected);}
 await Promise.all([apply('doc3',true),apply('doc3',true)]);assert.equal(WM.css(session['wm-css-1-doc3'].profile),WM.css(WM.resolve(state,'example.com')));
});
test('per-document cache, permitted same-origin frames, denied cross-origin frame, and failed insert rollback',async()=>{
 let handler,state={global:{theme:'dark'}},session={},calls=[],failNext=false;
 const chrome={runtime:{id:'test',onInstalled:{addListener(){}},onMessage:{addListener(f){handler=f}}},storage:{local:{get:async()=>({state})},session:{get:async k=>({[k]:session[k]}),set:async d=>Object.assign(session,d),remove:async k=>delete session[k]}},scripting:{insertCSS:async d=>{calls.push(['insert',d]);if(failNext){failNext=false;throw Error('injected failure');}},removeCSS:async d=>calls.push(['remove',d])},tabs:{onRemoved:{addListener(){}}}};
 vm.runInNewContext(fs.readFileSync(require.resolve('../src/background.js'),'utf8'),{chrome,WM,URL,importScripts(){}});
 const apply=(doc,frameId=0,url='https://example.com')=>new Promise(resolve=>handler({type:'wm-apply-user-css',force:true},{id:'test',tab:{id:1,url:'https://example.com'},documentId:doc,frameId,url},resolve));
 assert.equal((await apply('a')).ok,true);assert.equal((await apply('b')).ok,true);assert.equal((await apply('frame',1)).ok,true);assert.equal((await apply('bad',2,'https://other.example')).ok,false);
 assert.equal(calls.length,3);state.global.theme='light';failNext=true;assert.equal((await apply('a')).ok,false);assert.equal(WM.css(session['wm-css-1-a'].profile),WM.css({theme:'dark'}));assert.equal(calls.at(-1)[1].css,WM.css({theme:'dark'}));
 assert.equal((await apply('a')).ok,true);assert.equal(WM.css(session['wm-css-1-a'].profile),WM.css({theme:'light'}));assert.equal(WM.css(session['wm-css-1-b'].profile),WM.css({theme:'dark'}));
});
