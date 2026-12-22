import {readFileSync} from 'node:fs';
import ts from 'typescript';
const src=readFileSync('lib/payroll.ts','utf8');
const code=ts.transpileModule(src,{compilerOptions:{module:ts.ModuleKind.ESNext,target:ts.ScriptTarget.ES2022}}).outputText;
const {reconcile,blank}=await import('data:text/javascript;base64,'+Buffer.from(code).toString('base64'));
// Independent marginal slices in fen (no quick deductions); round once.
function tax(base){
 let left=base,n=0;
 for(const [width,rate] of [[36000,3],[108000,10],[156000,20],[120000,25],[240000,30],[300000,35],[Infinity,45]]){
  n+=Math.min(left,width*100)*rate; left=Math.max(0,left-width*100);
 }
 return Math.round(n/100);
}
function check(name,value,expected){
 const ok=value===expected;
 console.log('MEASURE '+JSON.stringify({name,ok,value,unit:'fen',detail:`expected ${expected}`}));
 if(!ok)process.exitCode=1;
}
for(const base of [0,3600000,3600005,14400012,30000050,42000000,66000051,96000000,102000000]){
 const slip={...blank(),gross:((base+910000)/100).toFixed(2),social:'1600',extra:'2000',other:'500'};
 check('marginal tax at '+base,[...reconcile([slip],5,false)][0].due,tax(base));
}
let taxable=0,paid=0;
const year=Array.from({length:12},(_,i)=>({ ...blank(),gross:String(24000+i*110),special:'2500',social:'2400',extra:'1500',paid:String((i+1)*265),adjust:'-32.20',relief:'10',exempt:'300'}));
for(const [i,row] of [...reconcile(year,1,false)].entries()){
 const gross=(24000+i*110)*100;
 taxable+=gross-930000;
 const due=Math.max(0,tax(taxable)-1000*(i+1)-paid);
 check(`month ${i+1} due`,row.due,due);
 check(`month ${i+1} net`,row.net,gross-240000-due-3220);
 paid+=(i+1)*26500;
}
