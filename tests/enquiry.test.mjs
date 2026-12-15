import {test} from 'node:test';
import assert from 'node:assert/strict';
import enquiry from '../api/enquiry.mjs';

test('Readiness only makes read-only requests and reports partial outages',async t=>{
 const mock=t.mock.method(globalThis,'fetch',async(url,opts)=>{
   assert.equal(opts.method,undefined);
   assert.equal(opts.redirect,'error');
   return Response.json(url.endsWith('healthz')?{status:'ok'}:{accepting:true});
 });
 const res={setHeader(){},status(n){this.code=n;return this},json(data){this.data=data}};
 const req={method:'GET'};
 await enquiry(req,res);
 assert.equal(res.code,200);
 assert.deepEqual(res.data,{ready:true});
 assert.equal(mock.mock.callCount(),2);
 for(const respond of [()=>Response.json({accepting:false}),()=>new Response(null,{status:503}),()=>{throw Error('offline')}]){
   mock.mock.mockImplementation(async url=>url.endsWith('healthz')?Response.json({status:'ok'}):respond());
   await enquiry(req,res);
   assert.equal(res.code,503);
   assert.deepEqual(res.data,{ready:false});
 }
});
test('A valid enquiry is forwarded once. Invalid form values stay local.',async t=>{
 const mock=t.mock.method(globalThis,'fetch',async()=>Response.json({ok:true}));
 const res={setHeader(){},status(n){this.code=n;return this},json(){}};
 const req={method:'POST',headers:{origin:'https://www.gbyteplace.com','content-type':'application/x-www-form-urlencoded; charset=UTF-8',accept:'application/json'}};
 for(const body of [{_honey:'filled'}, {Company:['one','two']} , {Message:'x'.repeat(33000)}]){
   await enquiry({...req,body},res);assert.equal(res.code,400);
 }
 assert.equal(mock.mock.callCount(),0);
 await enquiry({...req,body:'Company=Example&Message=Test'},res);
 assert.equal(res.code,200);
 assert.equal(mock.mock.callCount(),1);
});