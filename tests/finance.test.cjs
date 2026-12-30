const vm=require('node:vm'), fs=require('node:fs'), assert=require('node:assert/strict');
const src=fs.readFileSync('app.js','utf8'), base=JSON.parse(fs.readFileSync('roteiro.json','utf8'));
const html=fs.readFileSync('index.html','utf8');
const ids=new Set([...html.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]));
assert.equal(ids.size,[...html.matchAll(/\bid="([^"]+)"/g)].length,'duplicate HTML IDs');
for(const m of src.matchAll(/\$\('#([\w-]+)'\)/g))assert(ids.has(m[1]),'JS selector absent in HTML: '+m[1]);
const clone=x=>JSON.parse(JSON.stringify(x));
const initial={version:1,planRevision:3,baseRevision:base.revision,updatedAt:'2026-12-28T14:00:00Z',days:clone(base.days),expenses:[{id:'old',date:'2026-12-30',title:'Despesa antiga',amount:12.34,currency:'BRL'}]};
initial.days['2026-12-30'].notes='nota local preservada';
const moved=initial.days['2026-12-30'].items.shift();initial.days['2026-12-31'].items.push(moved);
const cache=new Map([['buenos-aires-familia-v1',JSON.stringify(initial)],['buenos-aires-selected-day-v1','2026-12-31']]);
let persisted=clone(initial),baseline=clone(base),remote=clone(base); const nodes=new Map();
class Node {
 constructor(){this.value='';this.textContent='';this.checked=false;this.dataset={};this.handlers={};this.classList={toggle(){},add(){},remove(){}};}
 addEventListener(k,fn){this.handlers[k]=fn}
 set innerHTML(v){this._html=v;if(v.startsWith('<option'))this.value=v.match(/value="([^"]*)"/)?.[1]||''}
 get innerHTML(){return this._html||''} setAttribute(){} scrollIntoView(){} focus(){} showModal(){this.open=true} close(){this.open=false} checkValidity(){return true} reportValidity(){} append(){} remove(){}
}
for(const id of ids)nodes.set('#'+id,new Node());
for(const id of ['#expense-filter-date','#expense-filter-currency','#expense-filter-category'])nodes.get(id).value='all';
nodes.set('.tabbar',new Node());
const event={preventDefault(){},target:{closest(){return null}}};
const selector=s=>nodes.get(s)||null;
const document={querySelector:selector,querySelectorAll:()=>[],getElementById:x=>selector('#'+x),addEventListener(){},body:new Node()};
const localStorage={getItem:k=>cache.get(k)||null,setItem:(k,v)=>cache.set(k,v)};
const window={BAStorage:{load:async()=>({state:clone(persisted),baseline:clone(baseline)}),save:async(s,b)=>{persisted=clone(s);baseline=clone(b);return true}},addEventListener(){}};
const context=vm.createContext({document,window,localStorage,fetch:async()=>({ok:true,json:async()=>clone(remote)}),navigator:{},location:{},AbortController,console,Date,Math,JSON,Number,Object,Array,String,Set,Map,Promise,setTimeout,clearTimeout,confirm:()=>true,Blob,URL});
vm.runInContext(src.replace('init().catch(err=>{','globalThis.app={state:()=>data,renderExpenses,openExpense,openBudget,changeDate,mergePublished,refreshPublishedData,importBackup,handleItemAction,save,initPromise:init()};\napp.initPromise.catch(err=>{'),context);
const app=context.app, node=id=>nodes.get('#'+id), set=(id,val)=>node(id).value=String(val), submit=id=>node(id).handlers.submit(event);
const replaceExpense=(id,amount,currency,category,date,payment,title)=>{app.openExpense(id?app.state().expenses.find(e=>e.id===id):null);set('expense-amount',amount);set('expense-currency',currency);set('expense-category',category);set('expense-date',date);set('expense-payment',payment);set('expense-title',title);submit('expense-form')};
(async()=>{
 await app.initPromise;
 assert.equal(app.state().baseRevision,base.revision);assert.equal(app.state().days['2026-12-30'].notes,'nota local preservada');assert(app.state().days['2026-12-31'].items.some(s=>s.id===moved.id));
 assert(node('expenses-list').innerHTML.includes('Sem categoria'));assert(node('total-brl').textContent.includes('12,34'));
 app.openBudget();set('budget-field-brl',100);set('budget-field-ars',2000);set('budget-field-usd',25);submit('budget-form');assert(node('budget-brl').innerHTML.includes('87,66'));
 app.handleItemAction('expense',moved.id);assert.equal(node('expense-dialog').open,true);assert(node('expense-linked').textContent.includes(moved.title));set('expense-title','Almoço teste');set('expense-amount',2500.50);set('expense-currency','ARS');set('expense-category','food');set('expense-payment','wise');submit('expense-form');
 assert(node('total-ars').textContent.includes('2.500,50'));assert(node('budget-ars').innerHTML.includes('Excedido em'));assert(node('budget-ars').innerHTML.includes('500,50'));assert(node('expenses-list').innerHTML.includes('Wise'));
 const linked=app.state().expenses.find(e=>e.stopId===moved.id);assert(linked);assert.equal(linked.date,'2026-12-31');assert.equal(linked.category,'food');
 replaceExpense(null,8.75,'USD','visit','2026-12-28','','USD pré-viagem');assert(node('total-usd').textContent.includes('8,75'));
 replaceExpense('old',12.34,'BRL','transport','2026-12-30','card','Despesa editada');assert(node('expenses-list').innerHTML.includes('Transporte'));
 set('expense-filter-date','day');app.renderExpenses();assert.equal(node('expense-count').textContent,'1 gasto');set('expense-filter-category','food');app.renderExpenses();assert.equal(node('expense-count').textContent,'1 gasto');set('expense-filter-currency','BRL');app.renderExpenses();assert.equal(node('expense-count').textContent,'0 gastos');assert(node('total-usd').textContent.includes('8,75'));
 set('expense-filter-date','all');set('expense-filter-category','all');set('expense-filter-currency','all');app.renderExpenses();assert.equal(node('expense-count').textContent,'3 gastos');
 app.handleItemAction('move',moved.id);set('field-date','2027-01-01');submit('item-form');assert(app.state().days['2027-01-01'].items.some(s=>s.id===moved.id));assert.equal(app.state().expenses.find(e=>e.id===linked.id).date,'2026-12-31');
 remote.revision=base.revision+1;remote.days['2027-01-02'].items.push({id:'test2027',title:'Etapa nova',time:'09:00',type:'visit'});await app.refreshPublishedData(false);
 assert.equal(app.state().baseRevision,base.revision+1);assert(app.state().days['2027-01-01'].items.some(s=>s.id===moved.id));assert.equal(app.state().expenses.length,3);assert.equal(app.state().budgets.ARS,2000);
 const exported=clone(app.state());const target=app.state().expenses.find(e=>e.currency==='USD');
 node('expenses-list').handlers.click({target:{closest:s=>s==='[data-expense-delete]'?{dataset:{expenseDelete:target.id}}:null}});assert.equal(app.state().expenses.length,2);
 await app.importBackup({size:100,text:async()=>JSON.stringify(exported)});assert.equal(app.state().expenses.length,3);assert.equal(app.state().budgets.USD,25);
 await new Promise(r=>setTimeout(r,250));assert.equal(persisted.expenses.length,3);assert.equal(persisted.budgets.USD,25);assert.equal(JSON.parse(localStorage.getItem('buenos-aires-familia-v1')).expenses.length,3);
 console.log('PASS: HTML IDs; legacy 2.0.2 record; existing moved step and notes; three currencies and precision; budget and excess; linked expense; category/payment; edit; filters; move; simulated official revision; delete; import; local + DB persistence.');
 process.exit(0);
})().catch(e=>{console.error(e);process.exit(1)});
