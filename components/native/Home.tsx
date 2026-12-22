import type {NativeRouteProps} from './registry';
import {Section,Faq,Points} from '@/components/Layout';
import {SiteHeader,SiteFooter} from '@/components/site/SiteChrome';
import Payroll from './Payroll';
import {uiStringsFor} from '@/lib/ui-strings';
import {renderCopy} from './Copy';
import {TextBlock} from './Reading';
export default function Home(props:NativeRouteProps){
 const {content,config}=props;const u=uiStringsFor(config.language);
 return <><SiteHeader {...props}/><main id="main"><Payroll title={content.h1} u={u}/>
 {content.sections.map(s=>{
   const entries=s.steps||s.items;
   if(s.id==='inputs' && entries) return (
     <Section key={s.id} id={s.id} title={s.title} lead={renderCopy(content.heroText)}>
       <p>{renderCopy(s.body)}</p>
       <Points ordered items={entries.map(v=>({title:v.title,text:renderCopy(v.body)}))}/>
     </Section>
   );
   if(s.id==='scope') return null;
   if(s.id==='reconcile') return (
     <div key={s.id} className="ss-switcher">
       {content.sections.filter(item=>item.id==='reconcile'||item.id==='scope').map(item=>(
         <Section key={item.id} id={item.id} title={item.title}>
           <p>{renderCopy(item.body)}</p>
           <Faq items={(item.steps||item.items||[]).map(v=>({question:v.title,answer:renderCopy(v.body)}))}/>
         </Section>
       ))}
     </div>
   );
   return <TextBlock key={s.id} s={s} band={s.id==='worked-example'}>{s.id==='return-to-tool'&&<a className="ss-primary" href="#payroll">{u.back}</a>}</TextBlock>;
 })}
 </main><SiteFooter {...props}/></>
}
