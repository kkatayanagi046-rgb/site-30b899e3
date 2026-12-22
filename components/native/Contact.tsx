import type {NativeRouteProps} from './registry';
import {Sheet,TextBlock} from './Reading';
import {uiStringsFor} from '@/lib/ui-strings';
import Message from './Message';
export default function Contact(page:NativeRouteProps){
 return <Sheet page={page} form={<Message u={uiStringsFor(page.config.language)}/>}>{page.content.sections.map(s=><TextBlock key={s.id} s={s} band={s.id==='account-feedback'}/>)}</Sheet>
}
