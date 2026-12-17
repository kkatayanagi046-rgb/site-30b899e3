'use client';
import {useState} from 'react';
import type {UiStrings} from '@/lib/ui-strings';
import {PrimaryAction,Field} from '@/components/Layout';
export default function Message({u}:{u:UiStrings}){
 const [status,set]=useState('');const busy=status===u.sending;
 return <form data-shipsite-contact="" className="feedback flow" onSubmit={async e=>{
 e.preventDefault();if(busy)return;const form=e.currentTarget;
 const data=Object.fromEntries(new FormData(form));set(u.sending);
 try{const res=await fetch('/api/_site/contact',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)});
 if(res.ok&&(await res.json()).id){form.reset();set(u.sent)}else set(res.status===429?u.limited:u.failed)}catch{set(u.failed)}
 }}>
 <Field htmlFor="message" label={u.message}><textarea id="message" name="message" rows={5} maxLength={5000} required readOnly={busy}/></Field>
 <Field htmlFor="email" label={u.email}><input type="email" id="email" name="email" autoComplete="email" maxLength={254} required readOnly={busy}/></Field>
 <PrimaryAction type="submit" disabled={busy}>{busy?u.sending:u.submit}</PrimaryAction>
 <p data-shipsite-status="" role="status" aria-live="polite">{status}</p></form>
}
