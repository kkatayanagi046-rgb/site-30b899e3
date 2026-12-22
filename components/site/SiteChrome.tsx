'use client';
import {usePathname} from 'next/navigation';
import {Header,Footer} from '@/components/Layout';
import {uiStringsFor} from '@/lib/ui-strings';
import type {SiteConfig, Route} from '@/lib/site-config';

type Props = {config: SiteConfig; route?: Route; currentPath?: string};
export function SiteHeader({config, currentPath}: Props) {
 const pathname = usePathname();
 const active = (currentPath || pathname || '/').replace(/\/?$/, '/');
 const u = uiStringsFor(config.language);
 const links = config.nav.map(n => <a key={n.href} href={n.href} aria-current={active===n.href?'page':undefined}>{n.label}</a>);
 return <><a className="skip" href="#main">{u.skip}</a>
  <Header brand={<a className="brand" href="/">{config.brandLogo&&<img width={36} height={36} src={config.brandLogo} alt=""/>}{u.home}</a>} links={links} menuLabel={u.menu}/>
 </>;
}
export function SiteFooter({config}: Props) {
 const u=uiStringsFor(config.language);
 return <Footer smallprint={<div className="spread"><p>© {new Date().getFullYear()} {u.home}　{config.footerNote}</p><a href="https://shipsite.ai/">{u.credit}</a></div>}>
  {config.footerGroups?.map(g=><div key={g.title} className="links"><strong>{g.title}</strong>{g.links.map(l=><a href={l.href} key={l.href}>{l.label}</a>)}</div>)}
 </Footer>;
}
