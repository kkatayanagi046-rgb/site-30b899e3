import type {NativeRouteProps} from './registry';
import {uiStringsFor} from '@/lib/ui-strings';
import {Sheet,TextBlock} from './Reading';
export default function Privacy(page:NativeRouteProps){
 const u=uiStringsFor(page.config.language);
 return <Sheet page={page} lead={<nav className="topics" aria-label={u.contents}>{page.content.sections.slice(0,4).map(s=><a key={s.id} href={'#'+s.id}>{s.title}</a>)}</nav>}>
 {page.content.sections.map(s=><TextBlock key={s.id} s={s} band={['data-categories','rights-contact'].includes(s.id)}>{s.id==='your-files'&&<a href="/">{u.home}</a>}</TextBlock>)}</Sheet>
}
