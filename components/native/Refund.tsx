import type {NativeRouteProps} from './registry';
import {Sheet,TextBlock} from './Reading';
export default function Refund(page:NativeRouteProps){
 return <Sheet page={page}>{page.content.sections.map(s=><TextBlock key={s.id} s={s} band={!!s.steps}/>)}</Sheet>
}
