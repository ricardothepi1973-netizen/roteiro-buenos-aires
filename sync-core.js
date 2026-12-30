/* Mesclagem determinística por entidade, com detecção explícita de conflito.
 * Não depende do Firebase, da rede ou do relógio. */
(function(root,factory){
  const api=factory();
  if(typeof module==='object'&&module.exports)module.exports=api;
  else root.BACloudCore=api;
})(typeof window!=='undefined'?window:globalThis,function(){
  'use strict';
  const clone=x=>x===undefined?undefined:JSON.parse(JSON.stringify(x));
  const canonical=x=>Array.isArray(x)?x.map(canonical):x!==null&&typeof x==='object'?Object.fromEntries(Object.keys(x).sort().map(k=>[k,canonical(x[k])])):x;
  const equal=(a,b)=>JSON.stringify(canonical(a))===JSON.stringify(canonical(b));
  const dates=['2026-12-30','2026-12-31','2027-01-01','2027-01-02','2027-01-03','2027-01-04','2027-01-05','2027-01-06','2027-01-07','2027-01-08'];
  const dayFields=['title','description','notes','fixed'];
  function clean(s){const result=clone(s);delete result.cloudSync;delete result.updatedAt;return result;}
  function valid(s){
    if(!s||s.version!==1||!s.days||!Array.isArray(s.expenses))return false;
    const ids=new Set(),expenseIds=new Set();
    for(const date of dates){
      const day=s.days[date];
      if(!day||!Array.isArray(day.items))return false;
      for(const item of day.items){if(!item||typeof item.id!=='string'||!item.id||ids.has(item.id)||typeof item.title!=='string')return false;ids.add(item.id);}
    }
    for(const e of s.expenses){
      if(!e||typeof e.id!=='string'||!e.id||expenseIds.has(e.id)||typeof e.title!=='string'||typeof e.date!=='string'||!Number.isFinite(Number(e.amount))||!['BRL','ARS','USD'].includes(e.currency))return false;
      expenseIds.add(e.id);
    }
    return !s.budgets||(typeof s.budgets==='object'&&!Array.isArray(s.budgets)&&s.budgets!==null);
  }
  function flatten(s){
    const map=new Map();
    for(const d of dates){
      const day=s.days[d];
      for(const field of dayFields)map.set(JSON.stringify(['day',d,field]),day[field]);
      for(const i of day.items)map.set(JSON.stringify(['stop',i.id]),{date:d,item:i});
    }
    for(const e of s.expenses)map.set(JSON.stringify(['expense',e.id]),e);
    for(const currency of ['BRL','ARS','USD'])if(s.budgets?.[currency]!==undefined)map.set(JSON.stringify(['budget',currency]),s.budgets[currency]);
    return map;
  }
  function merge(base,local,remote,preference=null){
    if(![base,local,remote].every(valid))throw Error('Dados de sincronização incompatíveis.');
    const b=flatten(base),l=flatten(local),r=flatten(remote);
    const out=clean(remote),conflicts=[];
    for(const d of dates)out.days[d].items=[];
    out.expenses=[];out.budgets={};
    for(const k of new Set([...b.keys(),...l.keys(),...r.keys()])){
      const [kind,key,field]=JSON.parse(k);
      let before=b.get(k),here=l.get(k),there=r.get(k);
      // Marcar/desmarcar é independente de editar ou mover a mesma etapa.
      // Se houve exclusão, continue tratando a edição concorrente como conflito.
      if(kind==='stop'&&before&&here&&there&&
          (!!here.item.done!==!!before.item.done||!!there.item.done!==!!before.item.done)){
        const done=!before.item.done;
        const withDone=entry=>({...entry,item:{...entry.item,done}});
        before=withDone(before);here=withDone(here);there=withDone(there);
      }
      let chosen;
      if(equal(here,there)||equal(there,before))chosen=here;
      else if(equal(here,before))chosen=there;
      else{
        conflicts.push({kind,key,field:field||null,label:kind==='expense'?(here?.title||there?.title||key):kind==='stop'?(here?.item?.title||there?.item?.title||key):kind==='day'?(key+' · '+field):'Orçamento '+key});
        chosen=preference==='local'?here:there;
      }
      if(chosen===undefined)continue;
      if(kind==='expense')out.expenses.push(clone(chosen));
      else if(kind==='stop')out.days[chosen.date].items.push(clone(chosen.item));
      else if(kind==='budget')out.budgets[key]=chosen;
      else if(kind==='day')out.days[key][field]=clone(chosen);
    }
    out.baseRevision=Math.max(Number(local.baseRevision)||3,Number(remote.baseRevision)||3);
    out.planRevision=Math.max(Number(local.planRevision)||3,Number(remote.planRevision)||3);
    for(const d of dates)out.days[d].items.sort((a,b)=>String(a.time||'99:99').localeCompare(String(b.time||'99:99'))||a.id.localeCompare(b.id));
    out.expenses.sort((a,b)=>String(b.date).localeCompare(String(a.date))||a.id.localeCompare(b.id));
    return {state:out,conflicts};
  }
  /* Primeiro dispositivo cria a base; outros explicitamente adotam a nuvem,
     preservando novas despesas locais por ID e fazendo backup antes. */
  function firstJoin(local,remote){
    if(!valid(local)||!valid(remote))throw Error('Dados inválidos na primeira sincronização.');
    const out=clean(remote);
    const existing=new Set(out.expenses.map(x=>x.id));
    for(const expense of local.expenses)if(!existing.has(expense.id)){out.expenses.push(clone(expense));existing.add(expense.id);}
    return out;
  }
  function pack(s){
    if(!valid(s))throw Error('Dados incompatíveis.');
    const json=JSON.stringify(clean(s));
    if(new TextEncoder().encode(json).length>600000||json.length>150000)throw Error('Dados grandes demais; exporte seu backup.');
    return json;
  }
  function unpack(doc){
    if(!doc||doc.schema!==1||!Number.isInteger(doc.revision)||doc.revision<1||typeof doc.payload!=='string')throw Error('Base na nuvem incompatível.');
    const s=JSON.parse(doc.payload);if(!valid(s))throw Error('Dados na nuvem inválidos.');
    return clean(s);
  }
  return {clean,valid,equal,merge,firstJoin,pack,unpack};
});
