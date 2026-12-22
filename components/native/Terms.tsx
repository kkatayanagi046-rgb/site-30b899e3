import type {NativeRouteProps} from './registry';
import {uiStringsFor} from '@/lib/ui-strings';
import {Sheet} from './Reading';
import {Section} from '@/components/Layout';
import {renderCopy} from './Copy';
export default function Terms(page:NativeRouteProps){
 const u=uiStringsFor(page.config.language);
 return <Sheet page={page}><Section band><div className="clauseGrid ss-stack"><nav className="ss-cluster" aria-label={u.contents}>{page.content.sections.map(s=><a href={'#'+s.id} key={s.id}>{s.title}</a>)}</nav><div>{page.content.sections.map(s=><article id={s.id} key={s.id}><h2>{s.title}</h2><p>{renderCopy(s.body)}</p></article>)}<a href="/">{u.home}</a></div></div></Section></Sheet>
}
