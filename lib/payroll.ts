// Amounts are integer fen. Even the intermediate percentage product for
// twelve maximum pay slips stays under Number.MAX_SAFE_INTEGER.
export const fields = ['gross','social','extra','paid','exempt','special','other','relief','adjust','expense'] as const;
export type FieldName = typeof fields[number];
export type Slip = Record<FieldName,string>;
export function blank():Slip {return {gross:'',social:'',extra:'',paid:'',exempt:'',special:'',other:'',relief:'',adjust:'',expense:''}}
export function amount(raw:string) {
  const text=raw.trim();
  if(!text)return null;
  if(!/^[+-]?(?:\d{1,10}|\d{1,3}(?:,\d{3}){1,3})(?:\.\d{1,2})?$/.test(text))return NaN;
  const [whole,fraction='']=text.replaceAll(',','').replace(/^[+-]/,'').split('.');
  if(whole.length>10)return NaN;
  return (text.startsWith('-')?-1:1)*(Number(whole)*100+Number(fraction.padEnd(2,'0')));
}
export function problem(slip:Slip,k:FieldName) {
  const value=amount(slip[k]);
  if(value===null)return ['gross','social','extra'].includes(k)?'required':null;
  if(!Number.isFinite(value))return 'format';
  if(value<0&&k!=='adjust')return 'negative';
  if(k==='exempt'&&value>(amount(slip.gross)??0))return 'excess';
  return null;
}
export const bands=[[36000,3,0],[144000,10,2520],[300000,20,16920],[420000,25,31920],[660000,30,52920],[960000,35,85920],[Infinity,45,181920]];
export function* reconcile(slips:Slip[],start:number,estimate:boolean){
  let gross=0,special=0,extra=0,other=0,exempt=0,relief=0,actual=0,imputed=0;
  const missing:number[]=[];
  for(const [index,slip] of slips.entries()){
    const month=start+index;
    if(fields.some(f=>problem(slip,f))) throw new Error('invalid_slip');
    const v=(k:FieldName)=>amount(slip[k])??0;
    gross+=v('gross'); special+=amount(slip.special)??v('social'); extra+=v('extra');other+=v('other');exempt+=v('exempt');relief+=v('relief');
    const expense=amount(slip.expense)??(index+1)*500000;
    const base=Math.max(0,gross-special-extra-other-exempt-expense);
    const [,rate,quick]=bands.find(([ceiling])=>base<=ceiling*100)!;
    const tax=Math.max(0,Math.floor((base*rate+50)/100)-quick*100-relief);
    const prior=actual+imputed;
    const due=missing.length&&!estimate?null:Math.max(0,tax-prior);
    const estimated=!!missing.length&&estimate;
    const paid=amount(slip.paid);
    const delta=due===null||paid===null?null:paid-due;
    const net=due===null?null:v('gross')-v('social')-due+v('adjust');
    if(paid===null){missing.push(month);if(estimate&&due!==null)imputed+=due;}
    else actual+=paid;
    yield {month,gross,special,extra,other,exempt,expense,relief,base,rate,quick:quick*100,tax,prior,due,estimated,paid,delta,net,actual,missing:[...missing],slip};
  }
}
export type Entry=ReturnType<typeof reconcile> extends Generator<infer T,void,unknown>?T:never;
export const money=(fen:number)=> (fen/100).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2});
