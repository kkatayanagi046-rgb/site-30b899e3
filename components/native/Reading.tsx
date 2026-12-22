import type {ReactNode} from 'react';
import type {NativeRouteProps} from './registry';
import type {PageSection} from '@/lib/content';
import {Section,Points} from '@/components/Layout';
import {SiteHeader,SiteFooter} from '@/components/site/SiteChrome';
import {renderCopy} from './Copy';
export function Sheet({page,children,lead,form}:{page:NativeRouteProps,children:ReactNode,lead?:ReactNode,form?:ReactNode}){
 const {content}=page;
 return <><SiteHeader {...page}/><main id="main" className="paper"><article>
 <Section title={content.h1} level={1} aside={lead}><p>{renderCopy(content.heroText)}</p>{form}</Section>
 {children}</article></main><SiteFooter {...page}/></>
}
export function TextBlock({s,band,children}:{s:PageSection,band?:boolean,children?:ReactNode}){
 const entries=s.steps||s.items;
 return <Section id={s.id} title={s.title} band={band}><p>{renderCopy(s.body)}</p>
 {entries&&<Points ordered={!!s.steps} items={entries.map(v=>({title:v.title,text:renderCopy(v.body)}))}/>}{children}</Section>
}
