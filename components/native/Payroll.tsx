'use client';
import {useRef,useState} from 'react';
import {HeroTool,Section,ToolFrame,PrimaryAction,Fields,Field} from '@/components/Layout';
import type {UiStrings} from '@/lib/ui-strings';
import {blank,fields,amount,problem,reconcile,money,type Entry,type Slip,type FieldName} from '@/lib/payroll';
const months=Array.from({length:12},(_,i)=>i+1);
const fresh=()=>months.map(()=>blank());
const fmt=(n:number|null,u:UiStrings)=>n===null?u.gap:money(n);
function difference(r:Entry,u:UiStrings){ return r.delta===null?u.gap:r.delta===0?u.match:`${r.delta>0?u.over:u.under}${money(Math.abs(r.delta))}` }
function csv(rows:Entry[],u:UiStrings){
 const headings=[u.year,...fields.map(f=>u[f]),u.base,u.tax,u.prior,u.due,u.actual,u.net,u.diff,u.rule];
 const records=rows.map(r=>[`${r.month}${u.month}`,...fields.map(f=>fmt(amount(r.slip[f])??(f==='expense'?r.expense:f==='special'?amount(r.slip.social):f==='paid'?null:0),u)),...[r.base,r.tax,r.due===null?null:r.prior,r.due,r.missing.length?null:r.actual,r.net].map(v=>fmt(v,u)),difference(r,u),`${r.rate}% − ${money(r.quick)}${r.estimated?u.estimated:''}`]);
 return '\ufeff'+[headings,...records].map(row=>row.map(c=>`"${c}"`).join(',')).join('\r\n');
}
function example(over:boolean){
 return fresh().map((s,i)=>i>=3?s:{...s,gross:i===1?'36000':'16000',social:'1000',extra:'0',paid:['300',over?'1200':'1180','1000'][i]});
}
function Comparison({over,u}:{over:boolean;u:UiStrings}){
 const entries=Array.from(reconcile(example(over).slice(0,3),1,false));
 const caption=over?u.priorCaption:u.normalCaption;
 return <div className="ss-scroll" tabIndex={0} role="region" aria-label={caption}><table>
 <caption>{caption}</caption>
 <thead><tr><th scope="col">{u.year}</th>{entries.map(r=><th scope="col" key={r.month}>{r.month}{u.month}</th>)}</tr></thead>
 <tbody>{([['gross',u.gross],['social',u.contribution],['paid',u.paid],['base',u.base],['due',u.due],['delta',u.diff]] as const).map(([key,label])=><tr key={key}><th scope="row">{label}</th>{entries.map(r=>{
 const value=key==='gross'||key==='social'?amount(r.slip[key]):r[key];
 return <td key={r.month}>{key==='delta'&&value!==null&&value>0?'+':''}{value===null?u.gap:value/100}</td>
 })}</tr>)}</tbody></table></div>
}
export default function Payroll({u,title}:{u:UiStrings;title:string}){
 const [start,setStart]=useState(1),[end,setEnd]=useState(1),[slips,setSlips]=useState(fresh),[estimate,setEstimate]=useState(false);
 const [rows,setRows]=useState<Entry[]>([]),[step,setStep]=useState<number|null>(null),[attempt,setAttempt]=useState(false);
 const [carried,setCarried]=useState<number[]>([]);
 const touched=useRef(new Set<number>());
 const [more,setMore]=useState(false);
 const snapshot={start,end,slips,estimate,rows,attempt,carried,more,touched:touched.current};
 const [original,setOriginal]=useState<typeof snapshot|null>(null);
 function trial(over:boolean|null){
  if(busy)return;
  if(over!==null){
   if(!original)setOriginal(snapshot);
   touched.current=new Set();clear();setStart(1);setEnd(3);setSlips(example(over));setCarried([]);setEstimate(false);setMore(false);
  }else if(original){
   setStart(original.start);setEnd(original.end);setSlips(original.slips);setEstimate(original.estimate);setRows(original.rows);setAttempt(original.attempt);setCarried(original.carried);setMore(original.more);touched.current=original.touched;setOriginal(null);
  }
  requestAnimationFrame(()=>{document.getElementById('payroll')?.scrollIntoView()});
 }
 const out=useRef<HTMLDivElement>(null);
 const active=months.filter(m=>m>=start&&m<=end),busy=step!==null;
 const invalid=active.flatMap(m=>fields.map(f=>({m,f,error:problem(slips[m-1],f)}))).find(x=>x.error);
 const result=rows.at(-1);
 const state=busy?'working':result?'success':attempt?'error':'idle';
 function clear(){setRows([]);setAttempt(false)}
 function change(m:number,s:Slip){clear();touched.current.add(m);setSlips(slips.map((old,i)=>i===m-1?s:old))}
 function focus(m:number,k:FieldName){if(fields.indexOf(k)>3)setMore(true);requestAnimationFrame(()=>document.getElementById(`${k}-${m}`)?.focus())}
 async function run(){
  if(busy)return;
  if(invalid){setAttempt(true);focus(invalid.m,invalid.f);return}
  clear();setStep(0);
  const next:Entry[]=[];
  for(const row of reconcile(slips.slice(start-1,end),start,estimate)){
   await new Promise<void>(resolve=>requestAnimationFrame(()=>resolve()));
   next.push(row);setStep(next.length);
  }
  requestAnimationFrame(()=>{setStep(null);setRows(next);requestAnimationFrame(()=>out.current?.scrollIntoView({block:'nearest'}))});
 }
 function updateRange(k:'start'|'end',n:number){
  clear();
  const first=k==='start'?n:start,last=k==='start'?Math.max(end,n):n;
  const source=slips[end-1];
  // Use only recurring amounts, never the prior withholding or one-off adjustments.
  if(!fields.some(f=>problem(source,f))){
   const added=months.filter(m=>m>=first&&m<=last&&!active.includes(m)&&!touched.current.has(m)&&fields.every(f=>!slips[m-1][f]));
   if(added.length){
    const {gross,social,extra}=source;
    setSlips(slips.map((s,i)=>added.includes(i+1)?{...s,gross,social,extra}:s));
    setCarried([...carried,...added]);
   }
  }
  setStart(first);setEnd(last);
 }
 function range(k:'start'|'end',v:number){return <label>{u[k]}<select value={v} data-tool-input={k} onChange={e=>updateRange(k,Number(e.target.value))}>{months.filter(m=>k==='start'||m>=start).map(m=><option key={m} value={m}>{m} {u.month}</option>)}</select></label>}
 function inputs(m:number,keys:readonly FieldName[]){const s=slips[m-1];return <Fields>{keys.map(f=>{
  const error=problem(s,f),show=error&&(attempt||error!=='required');
  const hint=f==='paid'?u.optional:f==='gross'?u.yuan:f==='expense'?u.defaultExpense:f==='special'?u.defaultSpecial:f==='adjust'?u.signed:fields.indexOf(f)>3?u.zero:u.none;
  return <Field htmlFor={`${f}-${m}`} key={f} label={u[f]}><input data-tool-input={m===start?f:`${f}-${m}`} id={`${f}-${m}`} inputMode={f==='adjust'?'text':'decimal'} autoComplete="off" value={s[f]} placeholder={hint} onChange={e=>change(m,{...s,[f]:e.target.value})} aria-invalid={!!show} aria-describedby={show?`err-${m}-${f}`:undefined}/>{show&&error?<span className="warn" id={`err-${m}-${f}`}>{u[error]}</span>:null}</Field>})}</Fields>}
 const hint=invalid?`${invalid.error==='required'?u.missing:u.fix}${active.length>1?invalid.m+u.month:''}${u[invalid.f]}`:u.run;
 return <><HeroTool title={title}><div data-tool="payroll" data-capability="payroll" data-operation="tool-spec" data-state={state} data-error={state==="error"?invalid?.error:undefined}><ToolFrame id="payroll" label={u.home}>
 <form onSubmit={e=>{e.preventDefault();void run()}}>
 <fieldset disabled={busy} className="flow">
 {original&&<div className="spread"><strong>{u.trial}</strong><button type="button" className="quiet" onClick={()=>trial(null)}>{u.restore}</button></div>}
 <div className="period"><strong>{u.year}</strong>{range('start',start)}{range('end',end)}</div>
 {active.some(m=>carried.includes(m))&&<small role="status">{active.filter(m=>carried.includes(m)).map(m=>m+u.month).join("、")}{u.recurring}</small>}
 {active.map(m=><div key={m} className="slip">{active.length>1&&<div className="spread"><strong>{m}{u.month}</strong>{m>start&&<button className="quiet" type="button" onClick={()=>change(m,{...slips[m-2]})}>{u.copyPrior}</button>}</div>}{inputs(m,fields.slice(0,4))}{['social','paid'].some(k=>Number(amount(slips[m-1][k as FieldName]))>Number(amount(slips[m-1].gross)))&&slips[m-1].gross&&<span className="warn">{u.editHint}</span>}</div>)}
 <details open={more} onToggle={e=>setMore(e.currentTarget.open)}><summary>{u.options}</summary><div className="flow">{active.map(m=><div key={m}>{active.length>1&&<strong>{m}{u.month}</strong>}{inputs(m,fields.slice(4))}</div>)}<label>{u.estimate}<select data-tool-input="estimate" value={estimate?'estimate':'keep'} onChange={e=>{clear();setEstimate(e.target.value==='estimate')}}><option value="keep">{u.keep}</option><option value="estimate">{u.byDue}</option></select></label></div></details>
 <div className="spread"><PrimaryAction type="submit" data-jtbd-action="payroll" data-tool-primary="payroll" data-tool-run="payroll" aria-disabled={!!invalid||busy}>{busy?u.working:hint}</PrimaryAction></div>
 </fieldset></form>
 {busy&&<div role="status">{u.progress} {step} / {active.length} {u.monthUnit}<progress value={step??0} max={active.length} aria-label={u.progress}/></div>}
 {result&&<div className="answer" data-tool-output="payroll" ref={out}>
 <div className="spread"><strong>{end}{u.month} {u.compare}{result.estimated?`（${u.estimated}）`:''}</strong><a data-tool-download="csv" download="2026-payroll.csv" href={`data:text/csv;charset=utf-8,${encodeURIComponent(csv(rows,u))}`}>{u.csv}</a></div>
 <dl className="figures" aria-live="polite">{[[u.due,result.due===null?u.pending:money(result.due)],[u.net,result.net===null?u.pending:money(result.net)],[u.actual+(result.missing.length?`（${u.known}）`:''),money(result.actual)],[u.diff,difference(result,u)]].map(([k,v])=><div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
 {result.missing.length>0&&<p>{u.paidMissing}{result.missing.map(m=><button type="button" className="quiet" key={m} onClick={()=>focus(m,'paid')}>{m}{u.month}</button>)}{result.due===null&&u.gapNotice}</p>}
 <details><summary>{u.details}</summary>{rows.map(r=><div className="breakdown" key={r.month}><div className="spread"><strong>{r.month}{u.month} {difference(r,u)} {r.estimated&&u.estimated}</strong><button className="quiet" onClick={()=>focus(r.month,'gross')}>{u.edit} {r.month}{u.month}</button></div>
 <p>{u.base} {money(r.base)} = {money(r.gross)} − {money(r.exempt)} − {money(r.expense)} − {money(r.special)} − {money(r.extra)} − {money(r.other)} {u.floor}</p>
 <p>{u.tax} {money(r.tax)} = {money(r.base)} × {r.rate}% − {money(r.quick)} − {money(r.relief)} {u.floor}</p>
 <p>{r.estimated?u.priorEst:u.prior} {r.due===null?u.gap:money(r.prior)}，{u.expected} {fmt(r.due,u)}，{u.before} {fmt(r.paid,u)}，{u.net} {fmt(r.net,u)}</p></div>)}</details>
 <button className="quiet" onClick={()=>{clear();setStart(1);setEnd(1);setSlips(fresh());setCarried([]);touched.current.clear();setEstimate(false);setMore(false);focus(1,'gross')}}>{u.reset}</button>
 </div>}
 </ToolFrame></div></HeroTool>
 <Section title={u.dropQuestion} aside={<>
 <p>{u.dropAnswer}</p><p>{u.sampleBasis}</p>
 <p>{u.bracket}</p>
 <div className="spread"><button className="quiet" disabled={busy} onClick={()=>trial(false)}>{u.loadNormal}</button><small>{u.trialHint}</small></div>
 </>}>
 <Comparison over={false} u={u}/>
 </Section>
 <Section title={u.priorQuestion} band aside={<>
 <p>{u.priorAnswer}</p><p>{u.checkDelta}</p>
 <div className="spread"><button className="quiet" disabled={busy} onClick={()=>trial(true)}>{u.loadPrior}</button><small>{u.updated} <time dateTime="2026-12-22">2026-12-22</time></small></div>
 </>}>
 <Comparison over u={u}/>
 </Section></>
}
