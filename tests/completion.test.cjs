// Exercita os cliques reais delegados da agenda sem conta ou dados da família.
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm');
const core=require('../sync-core.js'),plan=require('../roteiro.json');
const source=fs.readFileSync(require.resolve('../app.js'),'utf8');
const html=fs.readFileSync(require.resolve('../index.html'),'utf8');
const date='2026-12-30',key='buenos-aires-familia-v1';
function state(){
  const days=structuredClone(plan.days);
  for(const item of days[date].items.slice(0,6))item.done=true;
  return {version:1,baseRevision:plan.revision,planRevision:3,days,budgets:{ARS:40000},
    expenses:[{id:'test',date,amount:2300,currency:'ARS',title:'Teste',stopId:days[date].items[6].id}]};
}
class Element{
  constructor(){
    this.handlers={};this.value='';this.dataset={};this.attrs={};this.replaced=0;this.scrolled=0;
    this.classList={add(){},remove(){},toggle:(k,v)=>{this[k]=v}};
  }
  set innerHTML(value){this.html=value;this.replaced++}
  get innerHTML(){return this.html}
  setAttribute(k,v){this.attrs[k]=String(v)}
  getAttribute(k){return this.attrs[k]??null}
  addEventListener(k,fn){(this.handlers[k]??=[]).push(fn)}
  fire(k,event){for(const fn of this.handlers[k]||[])fn(event)}
  scrollIntoView(){this.scrolled++}
}
async function open(initial=state(),failure='',shared=new Map(),fetchPlan=async()=>plan){
  const elements=new Map([...html.matchAll(/\bid="([^"]+)"/g)].map(m=>['#'+m[1],new Element()]));
  const q=s=>elements.get(s)||null;
  for(const name of ['.tabbar','#date-strip .date-chip.active'])elements.set(name,new Element());
  const list=q('#items-list'),chip=q('#date-strip .date-chip.active');
  const buttons=initial.days[date].items.map((step,i)=>{
    const btn=new Element(),card=new Element();
    btn.dataset={action:'done',id:String(step.id),index:String(i)};
    btn.closest=s=>s==='[data-action]'?btn:card;
    btn.setAttribute('aria-pressed',!!step.done);
    return btn;
  });
  const all=s=>s.includes('data-action')&&s.includes('done')?buttons:[];
  list.querySelectorAll=all;
  const document=Object.assign(new Element(),{querySelector:q,querySelectorAll:all,getElementById:id=>q('#'+id)});
  shared.set('buenos-aires-selected-day-v1',date);
  if(!shared.has(key))shared.set(key,JSON.stringify(initial));
  const localStorage={getItem:k=>shared.get(k)||null,setItem:(k,v)=>shared.set(k,v)};
  let saved=structuredClone(initial),adapter,notified=0;
  const window=Object.assign(new Element(),{
    BAStorage:{load:async()=>({state:saved,baseline:plan}),save:async s=>{saved=s;return true}},
    BACloudCore:core,
    BACloud:{start(a){adapter=a;if(failure==='start')throw Error('início')},
      changed(){notified++;if(failure==='changed')throw Error('sem conexão')}}
  });
  const runtime={window,localStorage,document,console:{warn(){}},location:{},navigator:{},
    setTimeout,clearTimeout,AbortController,fetch:async()=>({ok:true,json:fetchPlan})};
  vm.runInNewContext(source,runtime);
  await new Promise(r=>setImmediate(r));
  return {tap(i){list.fire('click',{target:buttons[i]})},current:()=>JSON.parse(shared.get(key)),
    get notified(){return notified},get cloud(){return adapter},list,chip,buttons,window,
    get stored(){return saved},count:q('#item-count')};
}
test('um toque marca uma única vez mesmo se a inicialização da nuvem falhar',async()=>{
  const app=await open(state(),'start');
  app.tap(6);
  assert.equal(app.current().days[date].items[6].done,true);
  assert.equal(app.notified,1);
  assert.equal(app.buttons[6].getAttribute('aria-pressed'),'true');
  app.tap(6);
  assert.equal(app.current().days[date].items[6].done,false);
});
test('sem rede, várias marcações, desmarcação, recarga, despesas e orçamento',async()=>{
  const start=state(),app=await open(start,'changed');
  for(const i of [6,7,8,7])app.tap(i);
  const local=app.current();
  assert.deepEqual(local.days[date].items.slice(5,9).map(s=>s.done),[true,true,false,true]);
  assert.deepEqual(local.expenses,start.expenses);
  assert.deepEqual(local.budgets,start.budgets);
  assert.match(app.count.textContent,/8 de 13/);
  await new Promise(r=>setTimeout(r,220));
  assert.deepEqual(JSON.parse(JSON.stringify(app.stored)),local);
  const next=await open(local);
  assert.deepEqual(next.current().days,local.days);
});
test('a confirmação da nuvem não troca os botões nem desloca a tela',async()=>{
  const app=await open();
  const draws=app.list.replaced,scrolls=app.chip.scrolled;
  app.tap(6);
  const snapshot=core.clean(app.current());
  app.cloud.apply(snapshot,{base:snapshot,revision:2});
  assert.equal(app.chip.scrolled,scrolls);
  assert.equal(app.list.replaced,draws);
  snapshot.days[date].items[7].done=true;
  app.cloud.apply(snapshot,{base:snapshot,revision:3});
  assert.equal(app.buttons[7].getAttribute('aria-pressed'),'true');
  assert.equal(app.list.replaced,draws);
  assert.equal(app.chip.scrolled,scrolls);
});
test('conclusão e mudança de horário ou de dia em aparelhos distintos são compatíveis',()=>{
  for(const done of [true,false]){
    const base=state(),idx=done?6:1;
    const phone=structuredClone(base),pc=structuredClone(base);
    phone.days[date].items[idx].done=done;
    const moved=pc.days[date].items.splice(idx,1)[0];
    moved.time='18:27';pc.days['2027-01-05'].items.push(moved);
    for(const [a,b] of [[phone,pc],[pc,phone]]){
      const {state:joined,conflicts}=core.merge(base,a,b);
      assert.equal(conflicts.length,0);
      assert.equal(joined.days['2027-01-05'].items.find(s=>s.id===moved.id).done,done);
      assert.deepEqual(joined.expenses,base.expenses);
      assert.deepEqual(joined.budgets,base.budgets);
    }
    phone.days[date].items[idx].time='19:15';
    assert.equal(core.merge(base,phone,pc).conflicts.length,1);
  }
});
test('outra aba que abre devagar não desfaz o toque ao terminar de carregar',async()=>{
  const initial=state(),shared=new Map();
  const app=await open(initial,'',shared);
  let resume;
  const slow=await open(initial,'',shared,()=>new Promise(resolve=>{resume=resolve}));
  app.tap(6);
  resume(plan);
  await new Promise(r=>setImmediate(r));
  assert.equal(slow.current().days[date].items[6].done,true);
  assert.equal(slow.cloud.get().days[date].items[6].done,true);
});
test('um identificador repetido no aparelho não alterna outra linha',async()=>{
  const local=state();
  local.days[date].items[7].id=local.days[date].items[6].id;
  const app=await open(local);
  app.tap(7);
  assert.deepEqual(app.current().days[date].items.slice(6,8).map(s=>s.done),[false,true]);
  assert.equal(app.buttons[7].getAttribute('aria-pressed'),'true');
});
test('ambos marcam, um edita a descrição, e uma exclusão concorrente ainda requer escolha',()=>{
  const base=state(),a=structuredClone(base),b=structuredClone(base);
  a.days[date].items[6].done=b.days[date].items[6].done=true;
  b.days[date].items[6].description='novo texto';
  const result=core.merge(base,a,b);
  assert.equal(result.conflicts.length,0);
  assert.equal(result.state.days[date].items[6].done,true);
  assert.equal(result.state.days[date].items[6].description,'novo texto');
  b.days[date].items.splice(6,1);
  assert.equal(core.merge(base,a,b).conflicts.length,1);
});
