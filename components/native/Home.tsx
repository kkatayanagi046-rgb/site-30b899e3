import type {NativeRouteProps} from './registry';
import {HeroTool,Section} from '@/components/Layout';
import {SiteHeader,SiteFooter} from '@/components/site/SiteChrome';
import Payroll from './Payroll';
import {uiStringsFor} from '@/lib/ui-strings';
import {renderCopy} from './Copy';
import {TextBlock} from './Reading';
export default function Home(props:NativeRouteProps){
 const {content,config}=props;const u=uiStringsFor(config.language);
 return <><SiteHeader {...props}/><main id="main" className="ss-lines"><HeroTool title={content.h1}><Payroll u={u}/></HeroTool>
 <Section><p>{renderCopy(content.heroText)}</p></Section>
 {content.sections.map(s=><TextBlock key={s.id} s={s} band={s.id==='worked-example'||s.id==='scope'}>{s.id==='return-to-tool'&&<a className="ss-primary" href="#payroll">{u.back}</a>}</TextBlock>)}
 </main><SiteFooter {...props}/></>
}
