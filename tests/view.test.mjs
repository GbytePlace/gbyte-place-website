import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import view from '../api/view.mjs';
const tracker=readFileSync(new URL('../assets/site.js',import.meta.url),'utf8').split('/* Aggregate traffic only.')[1].split('*/')[1];
function visit({referrer='',search='',pathname='/',navigator={},type='navigate'}={}){
  const window={},events=[];
  window.top=window.self=window;
  vm.runInNewContext(tracker,{window,navigator,location:{hostname:'www.gbyteplace.com',pathname,search},
    document:{referrer,visibilityState:'visible',addEventListener(){},removeEventListener(){}},performance:{getEntriesByType:()=>[{type}]},
    URL,URLSearchParams,fetch:async(path,options)=>events.push(options)});
  return events;
}
test('Only listed categories leave the page and opt-outs are respected',()=>{
  const [event]=visit({referrer:'https://www.linkedin.com/feed/?personal=private',pathname:'/technology.html',search:'?personal=private'});
  assert.deepEqual(JSON.parse(event.body),{page:'technology',source:'LinkedIn'});
  assert.equal(event.referrerPolicy,'no-referrer');assert.equal(event.credentials,'omit');
  assert.equal(JSON.parse(visit({type:'reload'})[0].body).source,'Internal');
  assert.equal(JSON.parse(visit({referrer:'https://www.gbyteplace.com/contact.html'})[0].body).source,'Internal');
  for(const navigator of [{globalPrivacyControl:true},{doNotTrack:'1'},{webdriver:true}])assert.equal(visit({navigator}).length,0);
  assert.equal(visit({pathname:'/thank-you.html'}).length,0);
});
test('Forward country only and discard invalid or opted-out traffic',async t=>{
 const mock=t.mock.method(globalThis,'fetch',async()=>new Response(null,{status:204}));
 const res={setHeader(){},status(n){this.code=n;return this},end(){}};
 const headers={origin:'https://www.gbyteplace.com','content-type':'application/json','x-vercel-ip-country':'NG','x-forwarded-for':'192.0.2.1'};
 const req={method:'POST',headers,body:{page:'careers',source:'Google'}};
 await view({...req,headers:{...headers,'sec-gpc':'1'}},res);
 await view({...req,body:{...req.body,other:'test'}},res);
 assert.equal(mock.mock.callCount(),0);
 await view(req,res);assert.equal(res.code,204);
 const options=mock.mock.calls[0].arguments[1];
 assert.deepEqual(JSON.parse(options.body),{page:'careers',source:'Google',country:'NG'});
 assert.ok(!JSON.stringify(options).includes('192.0.2.1'));
});