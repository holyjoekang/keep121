import assert from "node:assert/strict";
const key = "test-only", code = "demo_test_only_1234567890";
const env = {ROSHA_OPENAI_API_KEY:key,ROSHA_ACCESS_CODE:code};
let handle, calls=0, bad=false;
globalThis.Deno={serve:callback=>handle=callback,env:{get:k=>env[k]}};
globalThis.fetch=async(url,opts)=>{
  calls++;
  assert.equal(url,"https://api.openai.com/v1/responses");
  const data=JSON.parse(opts.body);
  assert.equal(data.store,false);
  assert.equal(data.model,"gpt-6.3-astra");
  assert.equal(JSON.parse(data.input).length,10);
  assert(!data.input.includes("secret-extra"));
  const text=JSON.stringify({insights:[{first:1,second:2,theme:"움직임",phrase:bad?"zzz":"날다",contrast:"달리다"}]});
  return Response.json({status:"completed",output:[{type:"message",content:[{type:"output_text",text}]}]});
};
await import("../supabase/functions/rosha/index.ts");
const cards=Array.from({length:10},()=>({first:"날다",detail:"달리다",other:"secret-extra"}));
const request=(body,token=code,origin="https://keep121.co.kr")=>handle(new Request("https://example.org",{
  method:body?"POST":"GET", headers:{origin,"content-type":"application/json","x-rosha-code":token},body:JSON.stringify(body)
}));
const valid={cards,consent:"rosha-v1"};
assert.equal((await request(valid,code,"https://other.example")).status,403);
assert.equal((await request(valid,"wrong")).status,403);
assert.equal((await request({cards})).status,400);
assert.equal((await request({...valid,cards:cards.slice(1)})).status,400);
assert.equal((await request({...valid,extra:"x".repeat(135001)})).status,400);
assert.equal(calls,0);
assert.equal((await (await request(valid)).json()).insights[0].contrast,"달리다");
bad=true;
assert.equal((await request(valid)).status,502);
delete env.ROSHA_OPENAI_API_KEY;
assert.equal((await (await request()).json()).ready,false);
assert.equal((await request(valid)).status,503);
assert.equal(calls,2);
console.log("Rosha server checks passed (mock Responses API)");
