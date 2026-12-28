// Run from repository root: node scripts/tests/private-api-ownership.cjs
// Uses only synthetic rows, mocked auth/session/response/AI, and VM service worker.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm')
const req=require('node:module').createRequire(path.join(__dirname,'../../package.json'))
const ts=req('typescript'),React=req('react')
const root=path.resolve(__dirname,'../..'),compiled={},mods={}
const files=['lib/private-response.ts','app/api/moods/route.ts','app/api/journal/route.ts','app/api/journal/[id]/route.ts','app/api/chat/conversations/route.ts','app/api/chat/conversations/[id]/route.ts','app/api/voice-chat/route.ts','app/api/referrals/route.ts','app/api/referrals/convert/route.ts','app/api/reading-progress/route.ts','app/api/waitlist/route.ts','components/referral-dashboard.tsx','components/referral-tracker.tsx','components/wellness-auth-gate.tsx','components/daily-check-in.tsx','components/welcome-back-modal.tsx','app/features/page.tsx']
for(const p of files){const r=ts.transpileModule(fs.readFileSync(path.join(root,p),'utf8'),{fileName:p,reportDiagnostics:true,compilerOptions:{jsx:ts.JsxEmit.ReactJSX,module:ts.ModuleKind.CommonJS,esModuleInterop:true,target:ts.ScriptTarget.ES2022}});assert.deepEqual(r.diagnostics.filter(x=>x.category===ts.DiagnosticCategory.Error),[],p);compiled[p]=r.outputText}
let currentUser=null,calls=[],authFail=false,signOutFail=false,fetchCalls=[],idCounter=0,storage=new Map(),history=[]
const records={waitlist:[{email:'synthetic-existing@example.invalid'}],moods:[{id:'m-b',user_id:'B',mood_value:3,note:'synthetic B'}],journal_entries:[{id:'j-b',user_id:'B',title:'synthetic B',content:'test'}],chat_conversations:[{id:'c-b',user_id:'B',title:'synthetic B',messages:[]}],referrals:[{referrer_id:'A',referral_code:'TESTAAAA',referred_count:0,created_at:'2026-01-01'},{referrer_id:'B',referral_code:'TESTBBBB',referred_count:0,created_at:'2026-01-01'}]}
function table(name){let rows=records[name],filters=[],op='select',input,fields='*',limit=Infinity;assert.ok(rows,'unexpected table '+name);const q={
 select(f='*'){fields=f;return q},eq(k,v){filters.push([k,v]);return q},order(){return q},limit(n){limit=n;return q},insert(v){op='insert';input=v;return q},update(v){op='update';input=v;return q},delete(){op='delete';return q},single(){return run(true)},maybeSingle(){return run(true)},then(resolve,reject){return Promise.resolve(run(false)).then(resolve,reject)}}
 function run(one){calls.push({name,op,filters,input});let matches=rows.filter(x=>filters.every(([k,v])=>x[k]===v)).slice(0,limit);if(op==='insert'){if(name==='waitlist'&&rows.some(r=>r.email===input.email))return {data:null,error:{code:'23505'}};const row={id:'test-'+(++idCounter),...input};rows.push(row);matches=[row]}if(op==='update')for(const r of matches)Object.assign(r,input);if(op==='delete')records[name]=rows.filter(r=>!matches.includes(r));const result=matches.map(r=>fields==='*'?{...r}:Object.fromEntries(fields.split(',').map(k=>[k.trim(),r[k.trim()]])));return {data:one?result[0]||null:result,error:null}}
 return q
}
const supabase={auth:{getUser:async()=>({data:{user:currentUser?{id:currentUser}:null},error:authFail?new Error('fake auth error'):null}),signOut:async opts=>{calls.push({signOut:opts});return {error:signOutFail?new Error('fake sign-out failure'):null}}},from:table}
const NextResponse={json:(body,init={})=>({body,status:init.status??200,headers:new Headers(init.headers)})}
let stateOverride=[],stateChanges=[],stateIndex=0,effects=[]
const mockReact={...React,useState:initial=>{const i=stateIndex++;return [stateOverride[i]??(typeof initial==='function'?initial():initial),v=>stateChanges.push({i,v})]},useEffect:fn=>effects.push(fn),useId:()=> 'test-id',useRef:initial=>({current:initial})}
function load(p,mockHooks=false){let key=p+(mockHooks?':hooks':'');if(mods[key])return mods[key];const m={exports:{}};const fake=id=>{
 if(id==='next/server')return {NextResponse}
 if(id==='@/lib/private-response')return load('lib/private-response.ts')
 if(id==='@/lib/supabase/server'||id==='@/lib/supabase/client')return {createClient: id.endsWith('/server')?async()=>supabase:()=>supabase}
 if(id==='@/lib/site-url')return {SITE_URL:'https://www.hamboimindcare.com'}
 if(id==='react'&&mockHooks)return mockReact
 return req(id)
};vm.runInThisContext('(function(require,module,exports){'+compiled[p]+'\n})',{filename:p})(fake,m,m.exports);return mods[key]=m.exports}
const request=body=>({json:async()=>body,headers:{get:()=> 'SYNTHETIC-IP'}}),ctx=id=>({params:Promise.resolve({id})})
function noStore(res,status){assert.equal(res.status,status);assert.match(res.headers.get('cache-control'),/no-store/);return res.body}
function walk(e){if(Array.isArray(e))return e.flatMap(walk);if(!React.isValidElement(e))return [];return [e,...walk(e.props.children)]}
function text(e){if(typeof e==='string'||typeof e==='number')return String(e);if(Array.isArray(e))return e.map(text).join(' ');if(React.isValidElement(e))return text(e.props.children);return ''}
process.env.NEXT_PUBLIC_SUPABASE_URL='https://mock.invalid';process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY='fake';process.env.GROQ_API_KEY='fake'
global.fetch=async(...args)=>{fetchCalls.push(args);return {ok:true,json:async()=>({choices:[{message:{content:'synthetic reply'}}]})}}
global.localStorage={getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v),removeItem:k=>storage.delete(k)}
global.window={location:{href:'https://www.hamboimindcare.com/?ref=OLD&keep=1#reading'},history:{state:{test:true},replaceState:(...a)=>history.push(a)}}
;(async()=>{
 const mood=load('app/api/moods/route.ts'),journal=load('app/api/journal/route.ts'),jid=load('app/api/journal/[id]/route.ts'),chat=load('app/api/chat/conversations/route.ts'),cid=load('app/api/chat/conversations/[id]/route.ts'),voice=load('app/api/voice-chat/route.ts'),ref=load('app/api/referrals/route.ts'),convert=load('app/api/referrals/convert/route.ts'),read=load('app/api/reading-progress/route.ts'),waitlist=load('app/api/waitlist/route.ts')
 for(const fn of [mood.GET,mood.POST,journal.GET,journal.POST,chat.GET,chat.POST,ref.GET])noStore(await fn(request({})),401)
 noStore(await ref.POST(),410);noStore(await convert.POST(),410);noStore(await read.GET(),410)
 const existingWait=noStore(await waitlist.POST(request({email:'synthetic-existing@example.invalid'})),200);const newWait=noStore(await waitlist.POST(request({email:'synthetic-new@example.invalid'})),200);assert.deepEqual(existingWait,newWait);noStore(await waitlist.POST(request({email:42})),400)
 currentUser='A';authFail=true;noStore(await ref.GET(request({referrer_id:'B'})),401);noStore(await chat.GET(),401);noStore(await voice.POST(request({message:'test',conversationId:'c-b'})),401);authFail=false
 const myRef=noStore(await ref.GET({url:'https://mock.invalid?referrer_id=B'}),200);assert.deepEqual(myRef.referral,{referral_code:'TESTAAAA',referred_count:0,created_at:'2026-01-01'});assert.ok(calls.at(-1).filters.some(([k,v])=>k==='referrer_id'&&v==='A'))
 const mr=noStore(await mood.POST(request({mood_value:4,user_id:'B',note:'synthetic A'})),200);assert.equal(mr.mood.user_id,'A')
 assert.ok(noStore(await mood.GET(request({})),200).moods.every(x=>!x.note?.includes('synthetic B')))
 const jr=noStore(await journal.POST(request({title:'synthetic A',content:'test',user_id:'B'})),200);assert.equal(jr.entry.user_id,'A')
 const cr=noStore(await chat.POST(),201);assert.equal(records.chat_conversations.find(x=>x.id===cr.conversation.id).user_id,'A')
 assert.ok(noStore(await journal.GET(),200).entries.every(x=>x.title!=='synthetic B'))
 assert.ok(noStore(await chat.GET(),200).conversations.every(x=>x.title!=='synthetic B'))
 noStore(await jid.PUT(request({title:'changed',content:'test'}),ctx('j-b')),404);noStore(await jid.DELETE(request({}),ctx('j-b')),404)
 noStore(await cid.GET(request({}),ctx('c-b')),404);noStore(await cid.PATCH(request({title:'changed'}),ctx('c-b')),404);noStore(await cid.DELETE(request({}),ctx('c-b')),404)
 noStore(await voice.POST(request({message:'test',conversationId:'c-b'})),404)
 assert.ok(records.journal_entries.some(x=>x.id==='j-b'&&x.title==='synthetic B'));assert.ok(records.chat_conversations.some(x=>x.id==='c-b'&&x.title==='synthetic B'))
 noStore(await jid.PUT(request({title:'own updated',content:'test'}),ctx(jr.entry.id)),200);noStore(await jid.DELETE(request({}),ctx(jr.entry.id)),200)
 noStore(await cid.PATCH(request({title:'own updated'}),ctx(cr.conversation.id)),200);noStore(await voice.POST(request({message:'synthetic',conversationId:cr.conversation.id})),200);noStore(await cid.DELETE(request({}),ctx(cr.conversation.id)),200)
 currentUser=null;noStore(await mood.GET(request({})),401);noStore(await voice.POST(request({message:'synthetic guest'})),200)
 const recordedCalls=fetchCalls.length
 storage.set('hamboi_user_id','legacy');storage.set('hamboi_tracked_referrals','legacy')
 effects=[];load('components/referral-tracker.tsx',true).ReferralTracker();effects[0]();assert.equal(fetchCalls.length,recordedCalls);assert.equal(history[0][2],'/?keep=1#reading');assert.equal(storage.size,0)
 const gate=load('components/wellness-auth-gate.tsx',true).WellnessAuthGate
 stateOverride=[{id:'A'},false,false];stateIndex=0;stateChanges=[];let g=gate({children:React.createElement('p',null,'SYNTHETIC PRIVATE')});assert.equal(g.key,'A');const b=walk(g).find(e=>e.type==='button'&&text(e)==='Sign out');assert.ok(b);storage.set('hamboi_username','legacy');await b.props.onClick();assert.equal(calls.at(-1).signOut.scope,'local');assert.ok(stateChanges.some(x=>x.i===0&&x.v===null));assert.equal(storage.size,0)
 stateOverride=[{id:'B'},false,false];stateIndex=0;g=gate({children:React.createElement('p',null,'SYNTHETIC PRIVATE')});assert.equal(g.key,'B')
 stateOverride=[null,false,false];stateIndex=0;let anon=gate({children:React.createElement('p',null,'SYNTHETIC PRIVATE')});assert.ok(!text(anon).includes('SYNTHETIC PRIVATE'))
 const handlers={},deleted=[],written=[],cached={open:async()=>({add:async()=>{},match:async()=>null,put:async(req)=>written.push(req.url)}),delete:async name=>deleted.push(name)}
 const fakeSelf={location:{hostname:'www.hamboimindcare.com',origin:'https://www.hamboimindcare.com'},addEventListener:(name,fn)=>handlers[name]=fn,skipWaiting:async()=>{},clients:{claim:async()=>{}}}
 vm.runInNewContext(fs.readFileSync(path.join(root,'public/service-worker.js'),'utf8'),{self:fakeSelf,caches:cached,URL,Request:class{constructor(url){this.url=url}},fetch:async()=>({status:200,redirected:false,headers:{get:()=> 'no-store'},clone(){return this}}),Promise})
 let wait;handlers.activate({waitUntil:p=>wait=p});await wait;assert.deepEqual(deleted,['hamboi-mindcare-v1','hamboi-mindcare-v2'])
 function event(url,opts={}){let response,work;handlers.fetch({request:{url,method:'GET',mode:'cors',headers:new Headers(),...opts},respondWith:p=>response=p,waitUntil:p=>work=p});return {response,work}}
 for(const url of ['/','/features','/api/moods','/api/journal','/api/chat/conversations','/?ref=ABC'])assert.equal(event('https://www.hamboimindcare.com'+url,{mode:url==='/'?'navigate':'cors'}).response,undefined)
 const staticEvent=event('https://www.hamboimindcare.com/_next/static/test.js');await staticEvent.response;await staticEvent.work;assert.equal(written.length,0)
 console.log('PASS: syntax, API auth/ownership and no-store, retired endpoints, guest chat, sign-out remount, no implicit referral tracking, public-static-only worker')
})().catch(e=>{console.error(e);process.exitCode=1})
