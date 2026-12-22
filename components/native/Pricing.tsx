import type {NativeRouteProps} from './registry';
import {Section,Plans,Faq} from '@/components/Layout';
import {Sheet} from './Reading';
import {uiStringsFor} from '@/lib/ui-strings';
import {renderCopy} from './Copy';
export default function Pricing(page:NativeRouteProps){
 const u=uiStringsFor(page.config.language);
 return <Sheet page={page}>{page.content.sections.map(s=><Section key={s.id} id={s.id} title={s.title} band={!!s.table}>
 <p>{renderCopy(s.body)}</p>
 {s.items&&<Plans periods={{month:u.monthly,year:u.annual}}>{s.items.map((v,i)=>{const [cost,...benefits]=v.body.split(/[。；，]/);return <article key={i} className="ss-plan" data-billing={i===1?'month':i===2?'year':undefined}><h3>{v.title}</h3><strong className="cost">{renderCopy(cost)}</strong><ul>{benefits.filter(Boolean).map(b=><li key={b}>{renderCopy(b)}</li>)}</ul>{i===0?<a className="ss-primary" href="/">{u.free}</a>:<strong>{u.paused}</strong>}</article>})}</Plans>}
 {s.table&&<div className="ss-scroll"><table><caption>{s.table.caption}</caption><thead><tr>{s.table.columns.map(c=><th key={c} scope="col">{c}</th>)}</tr></thead><tbody>{s.table.rows.map((row,i)=><tr key={i}>{row.cells.map((cell,k)=><td key={k}>{renderCopy(cell)}</td>)}</tr>)}</tbody></table></div>}
 </Section>)}<Section title={u.faq}><Faq items={(page.content.faq||[]).map(v=>({question:v.question,answer:renderCopy(v.answer)}))}/></Section></Sheet>
}
