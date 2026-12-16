import type {NativeRouteProps} from './registry';
import {uiStringsFor} from '@/lib/ui-strings';
import {Sheet,TextBlock} from './Reading';
export default function Cookies(page:NativeRouteProps){
 const u=uiStringsFor(page.config.language);
 return <Sheet page={page}>{page.content.sections.map(s=><TextBlock key={s.id} s={s} band={s.id==='cookies'}>{s.id==='cookies'&&<a href="/">{u.home}</a>}</TextBlock>)}</Sheet>
}
