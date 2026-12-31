// Mocked source-level password recovery tests. No actual email, secrets or accounts.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm')
const req=require('node:module').createRequire(path.join(__dirname,'../../package.json')),ts=req('typescript'),React=req('react')
const root=path.resolve(__dirname,'../..'),compiled={},modules={}
const files=['lib/password-recovery.ts','lib/private-response.ts','lib/site-url.ts','app/auth/recovery/route.ts','app/api/auth/reset-password/route.ts','app/auth/layout.tsx','app/auth/forgot-password/page.tsx','app/auth/reset-password/page.tsx','components/wellness-auth-gate.tsx']
for(const p of files){const r=ts.transpileModule(fs.readFileSync(path.join(root,p),'utf8'),{fileName:p,reportDiagnostics:true,compilerOptions:{jsx:ts.JsxEmit.ReactJSX,module:ts.ModuleKind.CommonJS,esModuleInterop:true,target:ts.ScriptTarget.ES2022}});assert.deepEqual(r.diagnostics.filter(x=>x.category===ts.DiagnosticCategory.Error),[],p);compiled[p]=r.outputText}
const site='https://www.hamboimindcare.com'
let jarValues=new Map(),cookieWrites=[],calls=[],user={id:'SYNTHETIC-A'},sessionId='SESSION-A',mode='recovery',updateError=false,signOutError=false,changes=[],hooks=[],idx=0
const jar={get:name=>jarValues.has(name)?{value:jarValues.get(name)}:undefined,set:(name,value,options)=>{cookieWrites.push({name,value,options});if(options.maxAge===0)jarValues.delete(name);else jarValues.set(name,value)}}
const auth={
 getUser:async()=>({data:{user},error:null}),
 getClaims:async()=>({data:{claims:user?{sub:user.id,session_id:sessionId}:null},error:null}),
 exchangeCodeForSession:async code=>{calls.push({exchange:code});if(mode==='invalid')return{data:{session:null,user:null},error:new Error('synthetic expired')};user={id:'SYNTHETIC-A'};sessionId='SESSION-A';return{data:{session:{},user,redirectType:mode==='recovery'?'PASSWORD_RECOVERY':'signup'},error:null}},
 verifyOtp:async input=>{calls.push({verify:input});return mode==='invalid'?{data:{session:null,user:null},error:new Error('synthetic expired')}:{data:{session:{},user},error:null}},
 resetPasswordForEmail:async (email,options)=>{calls.push({email,options});return {error:null}},
 updateUser:async data=>{calls.push({update:data});return{error:updateError?new Error('synthetic weak'):null}},
 signOut:async opts=>{calls.push({signOut:opts});return{error:signOutError?new Error('synthetic sign out failure'):null}}
}
const supabase={auth},NextResponse={json:(body,opts={})=>({body,status:opts.status??200,headers:new Headers(opts.headers)}),redirect:(url,status)=>({status,headers:new Headers({location:String(url)})})}
const mockReact={...React,useState:init=>{const n=idx++;return [n===0?true:init,v=>changes.push({n,v})]},useEffect:fn=>hooks.push(fn)}
function load(p){if(modules[p])return modules[p];const m={exports:{}};const fake=id=>{
 if(id==='next/server')return{NextResponse}
 if(id==='next/headers')return{cookies:async()=>jar}
 if(id==='@/lib/supabase/server')return{createClient:async()=>supabase}
 if(id==='@/lib/supabase/client')return{createClient:()=>supabase}
 if(id==='@/lib/password-recovery')return load('lib/password-recovery.ts')
 if(id==='@/lib/private-response')return load('lib/private-response.ts')
 if(id==='@/lib/site-url')return load('lib/site-url.ts')
 if(id==='react')return mockReact
 if(id==='next/link')return ({children,...props})=>React.createElement('a',props,children)
 return req(id)
};vm.runInThisContext('(function(require,module,exports){'+compiled[p]+'\n})',{filename:p})(fake,m,m.exports);return modules[p]=m.exports}
const callback=load('app/auth/recovery/route.ts'),api=load('app/api/auth/reset-password/route.ts'),helper=load('lib/password-recovery.ts')
const reqGet=url=>({url}),post=(body,origin=site)=>({url:site+'/api/auth/reset-password',headers:new Headers({'origin':origin,'content-type':'application/json'}),json:async()=>body})
const good={password:'SyntheticPass!23',confirmation:'SyntheticPass!23'}
const marker=helper.RECOVERY_COOKIE
function redirect(r,invalid=false){assert.equal(r.status,303);assert.equal(r.headers.get('location'),site+'/auth/reset-password'+(invalid?'?status=invalid':''));assert.match(r.headers.get('cache-control'),/no-store/);assert.equal(r.headers.get('referrer-policy'),'no-referrer')}
function walk(e){if(Array.isArray(e))return e.flatMap(walk);if(!React.isValidElement(e))return [];return[e,...walk(e.props.children)]}
;(async()=>{
 assert.ok(fs.readFileSync(path.join(root,'components/wellness-auth-gate.tsx'),'utf8').includes('Forgot password?'))
 assert.ok(helper.passwordError('short','short'));assert.ok(helper.passwordError('validpass','different'));assert.ok(helper.passwordError('🙂'.repeat(30),'🙂'.repeat(30)));assert.equal(helper.passwordError(good.password,good.confirmation),null)
 assert.equal((await api.GET(reqGet(site+'/api/auth/reset-password'))).body.ready,false)
 assert.equal((await api.POST(post(good))).status,401);assert.ok(!calls.some(x=>x.update))
 redirect(await callback.GET(reqGet(site+'/auth/recovery')),true)
 mode='invalid';redirect(await callback.GET(reqGet(site+'/auth/recovery?code=EXPIRED-SYNTHETIC')),true);assert.ok(!jarValues.has(marker))
 mode='signup';redirect(await callback.GET(reqGet(site+'/auth/recovery?code=NOT-RECOVERY')),true);assert.ok(!jarValues.has(marker))
 mode='recovery';redirect(await callback.GET(reqGet(site+'/auth/recovery?code=SYNTHETIC-CODE&next=https://example.invalid')));assert.equal(jarValues.get(marker),'SYNTHETIC-A:SESSION-A')
 const cookie=cookieWrites.at(-1);assert.equal(cookie.options.httpOnly,true);assert.equal(cookie.options.secure,true);assert.equal(cookie.options.maxAge,600)
 assert.equal((await api.GET(reqGet(site+'/api/auth/reset-password'))).body.ready,true)
 sessionId='SESSION-B';assert.equal((await api.POST(post(good))).status,401);sessionId='SESSION-A'
 assert.equal((await api.POST(post(good,'https://evil.invalid'))).status,403)
 assert.equal((await api.POST(post({password:'not-the-same',confirmation:'different'}))).status,400)
 assert.ok(!calls.some(x=>x.update))
 updateError=true;assert.equal((await api.POST(post(good))).status,400);assert.ok(jarValues.has(marker));updateError=false
 let response=await api.POST(post(good));assert.deepEqual(response.body,{success:true,signedOut:true});assert.match(response.headers.get('cache-control'),/no-store/);assert.ok(!jarValues.has(marker));assert.equal((await api.POST(post(good))).status,401);assert.ok(calls.some(x=>x.signOut?.scope==='global'))
 redirect(await callback.GET(reqGet(site+'/auth/recovery?token_hash=SYNTHETIC-HASH&type=signup')),true);assert.ok(!calls.some(x=>x.verify));assert.ok(!jarValues.has(marker));redirect(await callback.GET(reqGet(site+'/auth/recovery?code=SYNTHETIC-CODE&code=EXTRA')),true);assert.ok(!jarValues.has(marker))
 assert.equal((await callback.GET(reqGet('https://preview.invalid/auth/recovery?code=NEVER-EXCHANGE'))).status,403);assert.ok(!calls.some(x=>x.exchange==='NEVER-EXCHANGE'))
 assert.equal((await api.GET(reqGet('https://preview.invalid/api/auth/reset-password'))).status,403)
 // UI email requests are mocked, and preview origin cannot initiate a reset.
 global.FormData=class{constructor(form){this.form=form}get(name){return this.form[name]}}
 global.window={location:{href:site+'/auth/forgot-password'}}
 idx=0;changes=[];let tree=load('app/auth/forgot-password/page.tsx').default()
 const form=walk(tree).find(e=>e.type==='form');assert.ok(form)
 await form.props.onSubmit({preventDefault(){},currentTarget:{email:'synthetic@example.invalid'}})
 assert.ok(calls.some(x=>x.email==='synthetic@example.invalid'&&x.options.redirectTo===site+'/auth/recovery'))
 assert.ok(changes.some(x=>typeof x.v==='string'&&x.v.includes("If there’s an account")))
 global.window.location.href='https://preview.invalid/auth/forgot-password'
 const before=calls.length;await form.props.onSubmit({preventDefault(){},currentTarget:{email:'synthetic@example.invalid'}});assert.equal(calls.length,before)
 console.log('PASS: recovery-only PKCE code, raw token hashes and duplicate codes rejected, origin protection, session binding, expired/mismatched links, password match/strength, one-time marker, global sign-out, generic recovery request, preview email blocked.')
})().catch(e=>{console.error(e);process.exitCode=1})
