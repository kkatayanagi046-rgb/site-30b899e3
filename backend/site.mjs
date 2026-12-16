const reply=(status,extra={})=>Response.json({ok:status===200,...extra},{status,headers:{'cache-control':'no-store'}});
export async function site(request,env){
 const url=new URL(request.url);
 if(request.method!=='POST')return reply(405);
 const origin=request.headers.get('origin');
 if(origin&&origin!==url.origin)return reply(403);
 if(Number(request.headers.get('content-length'))>32768)return reply(413);
 const data=await request.json().catch(()=>null);
 if(!data||typeof data!=='object')return reply(400);
 const now=new Date();
 if(url.pathname==='/api/_site/events'){
  const {name,path}=data;
  if(typeof name!=='string'||!/^[a-z][a-z0-9_]{1,39}$/.test(name)||['checkout_completed','purchase','refund','checkout_started'].includes(name))return reply(400);
  const bucket=Math.floor(now.getTime()/600000);
  const visitor=request.headers.get('x-shipsite-qa-visit')||request.headers.get('cf-connecting-ip')||'local';
  const key=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(`event:${bucket}:${visitor}`));
  const row=await env.DB.prepare('INSERT INTO contact_limits(bucket,expires,hits) VALUES(?,?,1) ON CONFLICT(bucket) DO UPDATE SET hits=hits+1 RETURNING hits').bind(Array.from(new Uint8Array(key)).join('.'),bucket).first();
  if(row.hits>600)return reply(429);
  const props={};
  for(const [k,v] of Object.entries(data.props||{}))if(/^(probe|retry|tool|operation|capability|error|reason|error_code|code|format|duration|duration_ms|where|source|plan|tier|product|moment|offer|variant|experiment|cta|target|action|funnel|offer_id|plan_id|tool_id|step|status)$/.test(k)&&['string','boolean','number'].includes(typeof v)&&/^[a-z0-9_.:/-]{1,120}$/i.test(String(v)))props[k]=v;
  const id='evt_'+crypto.randomUUID().replaceAll('-','').slice(0,16);
  await env.DB.prepare('INSERT INTO shipsite_events(id,name,path,props,occurred_at,sid) VALUES(?,?,?,?,?,?)').bind(id,name,typeof path==='string'&&/^\/[a-z0-9/-]{0,100}$/.test(path)?path:'/',JSON.stringify(props),now.toISOString(),'').run();
  return reply(200);
 }
 if(url.pathname==='/api/_site/contact'){
  const email=String(data.email??'').trim(),message=String(data.message??'').trim(),name=String(data.name??'').trim();
  if(!message||message.length>5000||name.length>120||email.length>254||!/^\S+@[^\s@]+\.[^\s@]+$/.test(email))return reply(400);
  const bucket=Math.floor(now.getTime()/600000);
  const ip=request.headers.get('cf-connecting-ip')||'local';
  const key=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(`${bucket}:${ip}`));
  await env.DB.prepare('DELETE FROM contact_limits WHERE expires < ?').bind(bucket).run();
  const row=await env.DB.prepare('INSERT INTO contact_limits(bucket,expires,hits) VALUES(?,?,1) ON CONFLICT(bucket) DO UPDATE SET hits=hits+1 RETURNING hits').bind(Array.from(new Uint8Array(key)).join('.'),bucket).first();
  if(row.hits>6)return reply(429);
  const id='msg_'+crypto.randomUUID().replaceAll('-','').slice(0,16);
  await env.DB.prepare('INSERT INTO shipsite_contact_messages(id,path,payload,created_at) VALUES(?,?,?,?)').bind(id,'/contact/',JSON.stringify({name,email,message}),now.toISOString()).run();
  return reply(200,{id});
 }
 return reply(404);
}
