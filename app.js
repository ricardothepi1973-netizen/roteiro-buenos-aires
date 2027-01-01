/* Buenos Aires 2026/27 — PWA familiar. Sem bibliotecas obrigatórias. */
(() => {
  'use strict';
  const DATA_KEY = 'buenos-aires-familia-v1';
  const GEO_KEY = 'buenos-aires-geocache-v1';
  const SELECTED_KEY = 'buenos-aires-selected-day-v1';
  const FAVORITES = 'https://maps.app.goo.gl/CCASy5o77iJ5uunR7?g_st=ac';
  const HOME_PM = 'Juana Manso 590, Puerto Madero, Buenos Aires, Argentina';
  const HOME_SOHO = 'Gorriti 4762, Palermo Soho, Buenos Aires, Argentina';
  const AEP = 'Aeroparque Jorge Newbery, Buenos Aires, Argentina';
  const DANDY = 'Olga Cossettini 711, Puerto Madero, Buenos Aires, Argentina';
  const TOSTADO = 'Olga Cossettini 1152, Puerto Madero, Buenos Aires, Argentina';
  const GALILEO_BOOKING = 'https://experienciagalileo.com/tienda?producto=RDT&fecha=2026-12-30&lang=pt';
  const DIA = 'Juana Manso 530, Puerto Madero, Buenos Aires, Argentina';
  const BRIDGE = 'Puente de la Mujer, Dique 3, Puerto Madero, Buenos Aires, Argentina';
  const GALILEO = 'Av. Alicia Moreau de Justo 2150, Dique 1, Puerto Madero, Buenos Aires, Argentina';
  const PLAN_REVISION = 3;
  const DATE_LIST = ['2026-12-30','2026-12-31','2027-01-01','2027-01-02','2027-01-03','2027-01-04','2027-01-05','2027-01-06','2027-01-07','2027-01-08'];
  const CATEGORIES = {flight:'✈️',transport:'🚕',home:'🏠',food:'🍽️',shop:'🛒',visit:'📍',rest:'☕',other:'📌'};
  const EXPENSE_CURRENCIES=['BRL','ARS','USD'];
  const EXPENSE_CATEGORIES={food:'Alimentação',transport:'Transporte',home:'Hospedagem',shop:'Compras',market:'Supermercado',visit:'Passeios e ingressos',flight:'Passagens e bagagens',other:'Outros',uncategorized:'Sem categoria'};
  const EXPENSE_PAYMENTS={wise:'Wise',card:'Cartão',cash:'Dinheiro',pix:'Pix',other:'Outro'};
  const $ = sel => document.querySelector(sel);
  const $$ = sel => [...document.querySelectorAll(sel)];
  const id = () => 's' + Date.now().toString(36) + Math.random().toString(36).slice(2,9);
  const makeItem = (time,title,description,address,type) => ({id:id(),time,title,description,address:address||'',type:type||'other',done:false});
  const makeDay = (date,title,description,notes='',items=[],fixed=false) => ({date,title,description,notes,items,fixed});
  const initialData=() => ({version:1,planRevision:PLAN_REVISION,updatedAt:new Date().toISOString(),days: {
    '2026-12-30':makeDay('2026-12-30','Chegada a Buenos Aires + Galileo River Dinner','Check-in, lanche leve opcional e passeio de barco Galileo com jantar de três etapas e tango.','GALILEO — Produto RDT de 30/12/2026: https://experienciagalileo.com/tienda?producto=RDT&fecha=2026-12-30&lang=pt. Abertura 18h; navegação divulgada das 19h às 21h. Apresentar-se às 17h45 no Dique 1, em frente ao Madero Tango (Alicia Moreau de Justo e Brasil), com documento e voucher. O jantar é a bordo: por isso o lanche da tarde deve ser leve. Sugestão provisória: Tostado Café Club (Olga Cossettini 1152); alternativa OL’DAYS (Olga Cossettini 1182). Sem supermercado no dia 30. Confirmar contratação e demais detalhes no voucher; o show de tango acontece após o desembarque, horário específico não confirmado.',[
      makeItem('05:20','GOL G3 1753 — Teresina → Brasília','Partida programada. Conferir portão e informações da companhia aérea.','','flight'),
      makeItem('07:30','Conexão e café reforçado em Brasília','Dar prioridade aos procedimentos internacionais e ao embarque. Café se houver tempo.','','food'),
      makeItem('09:20','GOL G3 7708 — Brasília → Buenos Aires','Partida internacional programada; horário local igual ao de Teresina.','','flight'),
      makeItem('13:00','Pouso previsto no Aeroparque','Imigração e retirada das duas malas despachadas. A saída do aeroporto pode demorar 45–90 minutos.',AEP,'flight'),
      makeItem('14:30','Transfer até Puerto Madero','Táxi oficial ou transporte por aplicativo; confirmar espaço para as malas. Tempo de deslocamento variável.',HOME_PM,'transport'),
      makeItem('15:15','Check-in — Juana Manso 590','Entrada permitida desde as 15h; chegada prevista. Acomodação breve antes do lanche.',HOME_PM,'home'),
      makeItem('15:45','Lanche leve — Tostado Café Club (sugestão)','Substitui o almoço no Dandy: sanduíche leve, salada ou tostado, deixando apetite para o jantar no barco. Alternativa: OL’DAYS, Olga Cossettini 1182. Local ainda pode ser alterado.',TOSTADO,'food'),
      makeItem('16:30','Voltar ao apartamento e descansar','Pausa para descanso e preparação; levar voucher e documento ao sair para o embarque.',HOME_PM,'rest'),
      makeItem('17:10','Sair para o embarque no Dique 1','Preferência por carro/app até a região do Madero Tango. Margem para trânsito e orientação até o cais.',GALILEO,'transport'),
      makeItem('17:45','Apresentação para embarque — Galileo','Dique 1, em frente ao Madero Tango, próximo à Alicia Moreau de Justo com Brasil. Abertura do operador 18h; conferir instruções no voucher.',GALILEO,'visit'),
      makeItem('19:00','Galileo River Dinner — navegação e jantar','Navegação divulgada das 19h às 21h. Jantar de três etapas, bebidas e serviços conforme pacote adquirido. Condições do clima e do rio podem afetar horários.',GALILEO,'food'),
      makeItem('21:15','Show de tango após o barco (conforme ingresso)','River Dinner + Tango informa apresentação no Madero Tango depois do desembarque. 21h15 é apenas uma referência para ordenar a agenda, não horário oficial.',GALILEO,'visit'),
      makeItem('23:00','Retorno ao apartamento — horário flexível','Retornar depois do encerramento das atividades previstas no ingresso; 23h é apenas referência.',HOME_PM,'home')
    ],true),
    '2026-12-31':makeDay('2026-12-31','Réveillon em Puerto Madero','Compras pela manhã, se a loja abrir; restante do Réveillon em elaboração.','Supermercado DIA de Juana Manso 530: horário habitual a partir das 8h, mas não foi confirmada a abertura no feriado de 31/12. Programação das 9h30 provisória, verificar na véspera. Em estudo: ceia no apartamento ou jantar à la carte, com passeio pelos diques perto da meia-noite.',[
      makeItem('09:30','Supermercado DIA — compras para a ceia (condicional)','Ir somente se estiver aberto no dia 31. Horário especial de Réveillon ainda não confirmado. Comprar café da manhã, bebidas e ingredientes para a ceia; se fechar, buscar alternativa próxima.',DIA,'shop')
    ]),
    '2027-01-01':makeDay('2027-01-01','Mudança para Palermo Soho','Check-out de Puerto Madero, transfer e instalação na Gorriti 4762.','Confirmar horários de check-out e check-in antes de fixar a programação.'),
    '2027-01-02':makeDay('2027-01-02','Palermo Soho','Bairro, cafés e passeios nas proximidades da segunda hospedagem.','Programação ainda não revisada.'),
    '2027-01-03':makeDay('2027-01-03','San Telmo e Centro Histórico','Sugestão: Feira de San Telmo e arredores.','Programação ainda não revisada.'),
    '2027-01-04':makeDay('2027-01-04','Centro e Teatro Colón','Sugestão: Obelisco, Teatro Colón e Avenida Corrientes.','Programação ainda não revisada.'),
    '2027-01-05':makeDay('2027-01-05','Recoleta','Sugestão: pontos culturais e El Ateneo Grand Splendid.','Programação ainda não revisada.'),
    '2027-01-06':makeDay('2027-01-06','Tigre e Delta','Sugestão inicial de bate-volta, ainda não decidida.','Programação ainda não revisada.'),
    '2027-01-07':makeDay('2027-01-07','La Boca e despedida','Sugestão: Caminito e atividades de encerramento.','Programação ainda não revisada.'),
    '2027-01-08':makeDay('2027-01-08','Volta ao Brasil','Deixar o apartamento e seguir para o Aeroparque com folga.','Chegada a Teresina prevista para 00h45 do dia 09/01/2027.',[
      makeItem('13:35','Voo de retorno — saída do AEP','Partida prevista do Aeroparque; confirmar número, horário e check-in diretamente na GOL.',AEP,'flight')
    ])
  }, expenses:[], budgets:{}});

  let data = load();
  let editingSourceDate = null;
  let selectedDate = (()=>{const saved=localStorage.getItem(SELECTED_KEY),today=new Date().toLocaleDateString('en-CA');return DATE_LIST.includes(saved)?saved:(DATE_LIST.includes(today)?today:DATE_LIST[0]);})();
  let currentTab='agenda';
  let editingId = null;
  let editingExpenseId=null, expenseLink=null;
  let map = null, mapMarkers = null, mapLine = null, mapRequest=0;
  let toastTimer=null;

  function load(fallback=true){
    try {
      const found = JSON.parse(localStorage.getItem(DATA_KEY));
      if(isValid(found)){
        if((found.planRevision || 1) < PLAN_REVISION) return migratePlan(found);
        return found;
      }
    } catch(e) { console.warn('Não foi possível ler dados anteriores',e); }
    return fallback?initialData():null;
  }
  // Atualiza o roteiro-padrão e inclui a compra condicional do dia 31, sem apagar gastos nem outros dias editados.
  function migratePlan(found){
    const previousRevision=found.planRevision || 1;
    const day=found.days['2026-12-30'];
    const legacyTitles=new Set([
      'GOL G3 1753 — Teresina → Brasília','Conexão e café reforçado em Brasília',
      'GOL G3 7708 — Brasília → Buenos Aires','Pouso previsto no Aeroparque',
      'Transfer até Puerto Madero','Check-in — Juana Manso 590',
      'Almoço tardio — Dandy Madero','Supermercado DIA — compras',
      'Voltar ao apartamento e descansar','Passeio — Puente de la Mujer',
      'Retorno ao apartamento','Supermercado DIA — compras rápidas (opcional)',
      'Retorno ao apartamento e saída para o Dique 1',
      'Apresentação no embarque — Galileo','Galileo River Dinner — navegação e jantar',
      'Show de tango após o desembarque (conforme ingresso)',
      'Retorno ao apartamento — horário flexível'
    ]);
    const oldDefaultNotes=[
      'Compras do dia 30: água, café da manhã, bebidas e ingredientes para a ceia de 31/12. Passeio opcional, conforme cansaço.'
    ];
    const looksOld=day.items.some(x=>x.title==='Passeio — Puente de la Mujer'||x.title==='Almoço tardio — Dandy Madero'||x.title==='Supermercado DIA — compras rápidas (opcional)');
    if(previousRevision < PLAN_REVISION && looksOld){
      const fresh=initialData().days['2026-12-30'];
      const customItems=day.items.filter(x=>!legacyTitles.has(x.title));
      fresh.items=fresh.items.map(item=>{
        const previous=day.items.find(old=>old.title===item.title);
        return previous?{...item,id:previous.id,done:!!previous.done}:item;
      }).concat(customItems).sort((a,b)=>(a.time||'').localeCompare(b.time||''));
      const previousNotes=(day.notes||'').trim();
      if(previousNotes&&!oldDefaultNotes.includes(previousNotes)&&!previousNotes.startsWith('GALILEO RIVER DINNER:')) fresh.notes+='\n\nObservações anteriores: '+previousNotes;
      found.days['2026-12-30']=fresh;
    }
    const eve=found.days['2026-12-31'];
    if(!eve.items.some(item=>item.address===DIA||item.title.includes('Supermercado DIA'))){
      eve.items.push(makeItem('09:30','Supermercado DIA — compras para a ceia (condicional)','Ir somente se estiver aberto no dia 31. Horário especial de Réveillon não confirmado.',DIA,'shop'));
      eve.items.sort((a,b)=>(a.time||'').localeCompare(b.time||''));
    }
    if(!eve.notes.includes('Supermercado DIA de Juana Manso 530'))eve.notes+='\nSupermercado DIA de Juana Manso 530: visita provisória 9h30; confirmar abertura no dia 31/12.';
    found.planRevision=PLAN_REVISION;
    found.updatedAt=new Date().toISOString();
    try { localStorage.setItem(DATA_KEY,JSON.stringify(found)); } catch(e) {console.warn('Não foi possível salvar atualização do roteiro',e);}
    return found;
  }

  function isValid(obj){return !!(obj&&typeof obj==='object'&&obj.version===1&&obj.days&&DATE_LIST.every(d=>obj.days[d]&&Array.isArray(obj.days[d].items))&&Array.isArray(obj.expenses));}
  let publishedBaseline=null;
  let saveTimer=null;
  let eventsBound=false;
  let renderedListKey=null;
  let checkInProgress=false;
  let didReceiveUpdate=false;
  function cloneValue(x){return JSON.parse(JSON.stringify(x));}
  
  function sortDayItems(day){
    if(day&&Array.isArray(day.items))day.items.sort((a,b)=>String(a.time||'99:99').localeCompare(String(b.time||'99:99')));
  }
  
  function sortAllDays(){
    Object.values(data.days).forEach(sortDayItems);
  }
  
  function sameFields(a,b){
    return ['title','time','type','address','description'].every(k=>String(a?.[k]??'')===String(b?.[k]??''));
  }
  
  function findPrev(items,needle){
    return (items||[]).find(item=>item.id===needle.id||item.title===needle.title);
  }
  
  function mergePublished(current,oldTemplate,newTemplate){
    const merged=cloneValue(current);
    for(const [date,newDay] of Object.entries(newTemplate.days)){
      const oldDay=oldTemplate?.days?.[date];
      const localDay=current.days[date];
      if(!localDay){merged.days[date]=cloneValue(newDay);continue;}
      if(!oldDay){merged.days[date]=cloneValue(localDay);continue;}
      const oldStops=oldDay.items||[],localStops=localDay.items||[];
      const consumed=new Set(),nextStops=[];
      for(const next of (newDay.items||[])){
        const old=findPrev(oldStops,next);
        if(!old){nextStops.push(cloneValue(next));continue;}
        const edited=localStops.find(item=>!consumed.has(item)&&(item.id===old.id||item.title===old.title));
        if(!edited)continue; // Removido ou transferido pelo usuário.
        consumed.add(edited);
        if(sameFields(edited,old))nextStops.push({...cloneValue(next),done:!!edited.done});
        else nextStops.push({...cloneValue(edited),id:next.id});
      }
      for(const local of localStops){
        if(consumed.has(local))continue;
        const old=findPrev(oldStops,local);
        if(!old||!sameFields(local,old))nextStops.push(cloneValue(local));
      }
      const mergedDay=cloneValue(newDay);
      mergedDay.items=nextStops;
      for(const key of ['title','description','notes','fixed']){
        if(localDay[key]!==undefined && localDay[key]!==oldDay[key])mergedDay[key]=localDay[key];
      }
      sortDayItems(mergedDay);
      merged.days[date]=mergedDay;
    }
    merged.baseRevision=newTemplate.revision;
    merged.updatedAt=new Date().toISOString();
    return merged;
  }
  
  function publishedValid(obj){
    return !!(obj&&Number.isInteger(obj.revision)&&obj.revision>0&&obj.days&&DATE_LIST.every(d=>obj.days[d]&&Array.isArray(obj.days[d].items)));
  }
  
  async function persistDB(){
    if(window.BAStorage){
      try{await window.BAStorage.save(cloneValue(data),publishedBaseline?cloneValue(publishedBaseline):null);}
      catch(err){console.warn('Banco local não salvou:',err);}
    }
  }
  
  function save(notifyCloud=true,immediate=false){
    sortAllDays();
    data.updatedAt=new Date().toISOString();
    try{localStorage.setItem(DATA_KEY,JSON.stringify(data));}
    catch(e){toast('Armazenamento local indisponível; exporte o backup.');}
    clearTimeout(saveTimer);
    if(immediate)persistDB();
    else saveTimer=setTimeout(()=>persistDB(),180);
    if(notifyCloud){
      try{window.BACloud?.changed();}
      catch(err){console.warn('Falha ao avisar a nuvem sobre a edição local:',err);}
    }
  }

  // Outra aba pode ter gravado um toque enquanto esta ainda buscava o roteiro.
  function readNewerLocal(){
    const latest=load(false);
    if(latest&&Date.parse(latest.updatedAt)>(Date.parse(data.updatedAt)||0)){
      data=latest;
      sortAllDays();
    }
    return latest;
  }
  
  async function refreshPublishedData(silent=false){
    if(checkInProgress)return {ok:false,changed:false};
    checkInProgress=true;
    let changed=false;
    const controller=new AbortController();
    const deadline=setTimeout(()=>controller.abort(),5500);
    try{
      const res=await fetch('./roteiro.json',{cache:'no-store',signal:controller.signal});
      if(!res.ok)throw Error('HTTP '+res.status);
      const remote=await res.json();
      if(!publishedValid(remote))throw Error('Estrutura inválida do roteiro publicado');
      if(!eventsBound)readNewerLocal();
      const previousRev=Number(data.baseRevision||3);
      if(remote.revision>previousRev){
        const previous=publishedBaseline&&publishedValid(publishedBaseline)?publishedBaseline:{revision:3,days:initialData().days};
        data=mergePublished(data,previous,remote);
        didReceiveUpdate=true;
        changed=true;
        if(!silent){
          renderDates(false);renderAgenda();renderExpenses();renderMapLinks();
          if(currentTab==='mapa')renderMap();
          toast('Nova versão do roteiro recebida. Suas edições foram preservadas.');
        }
      }
      if(remote.revision>=previousRev)publishedBaseline=remote;
      if(changed)save();
      const stateLabel=$('#baseline-status');if(stateLabel)stateLabel.textContent=`Base publicada: revisão ${remote.revision} · Dados locais em IndexedDB.`;
      if(!silent&&!changed)toast('Roteiro conferido: nenhuma alteração nova.');
      return {ok:true,changed};
    }catch(err){
      console.warn('Não foi possível conferir o roteiro online:',err);
      if(!silent)toast('Sem conexão para conferir. O roteiro salvo permanece disponível.');
      return {ok:false,changed:false};
    }finally{
      clearTimeout(deadline);
      checkInProgress=false;
    }
  }
  
  async function hydrateData(){
    const legacy=load(false);
    try{
      const recovered=window.BAStorage?await window.BAStorage.load():null;
      const saved=recovered?.state;
      if(saved&&isValid(saved)){
        const savedTime=Date.parse(saved.updatedAt||0)||0;
        const legacyTime=Date.parse(legacy?.updatedAt||0)||0;
        data=!legacy||savedTime>=legacyTime?saved:legacy;
      }else data=legacy||initialData();
      publishedBaseline=publishedValid(recovered?.baseline)?recovered.baseline:null;
    }catch(err){console.warn('Falha ao restaurar o banco; usando backup:',err);data=legacy||initialData();}
    sortAllDays();
    await refreshPublishedData(true);
    const latest=readNewerLocal();
    if(!latest||Date.parse(data.updatedAt)>Date.parse(latest.updatedAt))save(false);
    else persistDB();
  }

  function escapeHTML(v){return String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
  function prettyDate(date,opts){const d=new Date(`${date}T12:00:00`);return d.toLocaleDateString('pt-BR',opts||{weekday:'long',day:'numeric',month:'long'});}
  function currency(n,code){return Number(n).toLocaleString('pt-BR',{style:'currency',currency:code,minimumFractionDigits:2,maximumFractionDigits:2});}
  function stopHTML(s,i){
    const done=!!s.done;
    return `<article class="timeline-item ${done?'checked':''}">
      <div class="item-top"><div><div class="time-label">${escapeHTML(s.time||'--:--')}</div><h4 class="stop-title">${escapeHTML(s.title)}</h4></div><span class="icon-disc">${CATEGORIES[s.type]||'📌'}</span></div>
      ${s.description?`<p class="item-detail">${escapeHTML(s.description)}</p>`:''}
      ${s.address?`<p class="item-address">⌖ ${escapeHTML(s.address)}</p>`:''}
      <div class="item-tools">
        <button type="button" class="small-action ${done?'done':''}" data-action="done" data-id="${escapeHTML(s.id)}" data-index="${i}" aria-pressed="${done}" aria-label="${done?'Desmarcar':'Marcar'} concluído">${done?'✓ Feito':'○ Concluído'}</button>
        ${s.address?`<button class="small-action" data-action="navigate" data-id="${escapeHTML(s.id)}">↗ Navegar</button>`:''}
        ${selectedDate==='2026-12-30'&&s.title.includes('Galileo')?`<a class="small-action" href="${escapeHTML(GALILEO_BOOKING)}" target="_blank" rel="noopener noreferrer">↗ Galileo</a>`:''}
        <button class="small-action" data-action="edit" data-id="${escapeHTML(s.id)}">✎ Editar</button>
        <button class="small-action" data-action="move" data-id="${escapeHTML(s.id)}">⇄ Mover data</button>
        <button class="small-action" data-action="expense" data-id="${escapeHTML(s.id)}">＄ Gasto${data.expenses.filter(e=>e.stopId===s.id).length?' ('+data.expenses.filter(e=>e.stopId===s.id).length+')':''}</button>
        <span class="tool-spacer"></span>
        <span class="tiny-muted">Ordem por horário</span>
        <button class="small-action danger" data-action="delete" data-id="${escapeHTML(s.id)}" aria-label="Excluir parada">✕</button>
      </div></article>`;
  }
  function renderDates(reveal=true){
    $('#date-strip').innerHTML=DATE_LIST.map(date=>{
      const d=new Date(`${date}T12:00:00`), day=data.days[date];
      const week=d.toLocaleDateString('pt-BR',{weekday:'short'}).replace('.','');
      const mon=d.toLocaleDateString('pt-BR',{month:'short'}).replace('.','');
      return `<button class="date-chip ${date===selectedDate?'active':''} ${day.fixed?'done-day':''}" data-date="${date}" aria-pressed="${date===selectedDate}"><span class="weekday">${escapeHTML(week)}</span><span class="daynumber">${d.getDate()}</span><span class="month">${escapeHTML(mon)}</span><span class="indicator"></span></button>`;
    }).join('');
    if(reveal)$('#date-strip .date-chip.active')?.scrollIntoView({block:'nearest',inline:'nearest'});
  }
  function baseForDate(date){return date<'2027-01-01'?HOME_PM:HOME_SOHO;}
  function renderProgress(day){
    const total=day.items.length,doneCount=day.items.filter(s=>s.done).length;
    $('#item-count').textContent=total?doneCount+' de '+total+(total===1?' etapa concluída':' etapas concluídas'):'0 etapas';
    for(const button of $$('#items-list [data-action="done"]')){
      const step=day.items[Number(button.dataset.index)];
      if(!step||String(step.id??'')!==button.dataset.id)continue;
      const done=!!step.done;
      if(button.getAttribute('aria-pressed')===String(done))continue;
      button.closest('.timeline-item').classList.toggle('checked',done);
      button.classList.toggle('done',done);
      button.setAttribute('aria-pressed',String(done));
      button.setAttribute('aria-label',done?'Desmarcar concluído':'Marcar concluído');
      button.textContent=done?'✓ Feito':'○ Concluído';
    }
  }
  function renderAgenda(){
    const day=data.days[selectedDate];
    sortDayItems(day);
    $('#date-label').textContent=prettyDate(selectedDate,{weekday:'long',day:'numeric',month:'long',year:'numeric'}).toUpperCase();
    $('#day-title').textContent=day.title;
    $('#day-description').textContent=day.description;
    $('#base-address').textContent=baseForDate(selectedDate);
    $('#day-status').className='status '+(day.fixed?'fixed':'');
    $('#day-status').textContent=day.fixed?'Dia consolidado':'Em planejamento';
    // Manter o alvo do toque e o foco quando só mudam marcações ou a confirmação da nuvem.
    const listKey=JSON.stringify([selectedDate,day.items.map(({done,...rest})=>rest),
      data.expenses.map(e=>e.stopId).filter(Boolean).sort()]);
    if(listKey!==renderedListKey){
      $('#items-list').innerHTML=day.items.length?day.items.map(stopHTML).join(''):'<div class="empty-block">Ainda não há horários definidos para este dia.<br>Toque em <strong>Adicionar parada</strong> para começar.</div>';
      renderedListKey=listKey;
    }
    renderProgress(day);
    $('#day-notes').value=day.notes||'';
  }
  function expenseCategory(e){return Object.hasOwn(EXPENSE_CATEGORIES,e.category)?e.category:'uncategorized';}
  function amountCents(n){const value=Number(n);return Number.isFinite(value)&&value>0&&value<=999999999.99?Math.round(value*100):0;}
  function moneySums(entries){
    const sums={BRL:0,ARS:0,USD:0};
    for(const e of entries)if(EXPENSE_CURRENCIES.includes(e.currency))sums[e.currency]+=amountCents(e.amount);
    return sums;
  }
  function formatSums(sums){return EXPENSE_CURRENCIES.filter(c=>sums[c]>0).map(c=>currency(sums[c]/100,c)).join(' · ')||'Nenhum gasto';}
  function getBudget(code){return amountCents(data.budgets?.[code]);}
  function renderBudget(code,spent){
    const el=$('#budget-'+code.toLowerCase()),limit=getBudget(code);
    if(!limit){el.innerHTML='<span class="muted">Sem limite definido</span>';return;}
    const remaining=limit-spent, percent=Math.round(spent/limit*100);
    el.innerHTML=`<div class="budget-limit">Limite: ${escapeHTML(currency(limit/100,code))}</div>
      <progress aria-label="Orçamento utilizado em ${code}" max="${limit}" value="${Math.min(spent,limit)}" class="${remaining<0?'over-budget':''}"></progress>
      <div class="budget-balance ${remaining<0?'over-budget':''}">${remaining<0?'Excedido em':'Disponível:'} ${escapeHTML(currency(Math.abs(remaining)/100,code))} · ${percent}% usado</div>`;
  }
  function categoryOptions(){return Object.entries(EXPENSE_CATEGORIES).map(([key,label])=>`<option value="${key}">${escapeHTML(label)}</option>`).join('');}
  function stopForExpense(e){
    if(e.stopId)for(const day of Object.values(data.days)){
      const stop=day.items.find(s=>s.id===e.stopId);
      if(stop)return stop;
    }
    return null;
  }
  function renderExpenses(){
    const sums=moneySums(data.expenses);
    for(const c of EXPENSE_CURRENCIES){$('#total-'+c.toLowerCase()).textContent=currency(sums[c]/100,c);renderBudget(c,sums[c]);}
    const dateFilter=$('#expense-filter-date').value,categoryFilter=$('#expense-filter-category').value||'all',currencyFilter=$('#expense-filter-currency').value;
    const filtered=data.expenses.filter(e=>(dateFilter!=='day'||e.date===selectedDate)&&(categoryFilter==='all'||expenseCategory(e)===categoryFilter)&&(currencyFilter==='all'||e.currency===currencyFilter));
    $('#expense-filter-summary').textContent=(dateFilter==='day'?prettyDate(selectedDate,{day:'numeric',month:'long'})+' · ':'Toda a viagem · ')+formatSums(moneySums(filtered));
    const groups=Object.entries(EXPENSE_CATEGORIES).map(([category,label])=>({label,entries:filtered.filter(e=>expenseCategory(e)===category)})).filter(g=>g.entries.length);
    $('#expense-categories').innerHTML=groups.length?groups.map(g=>`<div class="category-row"><span>${escapeHTML(g.label)}</span><strong>${escapeHTML(formatSums(moneySums(g.entries)))}</strong></div>`).join(''):'<p class="muted sm">Nenhum gasto para resumir.</p>';
    const ordered=[...filtered].sort((a,b)=>String(b.date).localeCompare(String(a.date)));
    $('#expense-count').textContent=`${ordered.length} ${ordered.length===1?'gasto':'gastos'}`;
    $('#expenses-list').innerHTML=ordered.length?ordered.map(e=>{
      const stop=stopForExpense(e),linkLabel=stop?.title||e.stopTitle,details=[prettyDate(e.date,{day:'numeric',month:'short',year:'2-digit'}),EXPENSE_CATEGORIES[expenseCategory(e)],Object.hasOwn(EXPENSE_PAYMENTS,e.payment)?EXPENSE_PAYMENTS[e.payment]:null].filter(Boolean);
      return `<article class="expense"><div class="expense-main"><strong>${escapeHTML(e.title)}</strong><small>${escapeHTML(details.join(' · '))}</small>${linkLabel?`<small class="expense-stop">↳ ${escapeHTML(linkLabel)}${stop?'':' (etapa removida)'}</small>`:''}</div>
        <div class="expense-side"><span class="amount">${escapeHTML(EXPENSE_CURRENCIES.includes(e.currency)?currency(Number(e.amount),e.currency):String(e.amount)+' '+e.currency)}</span><div><button class="small-action" data-expense-edit="${escapeHTML(e.id)}">✎ Editar</button><button class="small-action danger" data-expense-delete="${escapeHTML(e.id)}" aria-label="Excluir despesa">✕</button></div></div></article>`;
    }).join(''):'<div class="empty-block">'+(data.expenses.length?'Nenhum gasto corresponde aos filtros.':'Nenhum gasto registrado ainda.<br>Use “Novo gasto” durante a viagem.')+'</div>';
  }
  function openExpense(existing=null,stop=null){
    editingExpenseId=existing?.id||null;
    expenseLink=existing?.stopId?{stopId:existing.stopId,stopTitle:existing.stopTitle||stopForExpense(existing)?.title||''}:stop?{stopId:stop.id,stopTitle:stop.title}:null;
    $('#expense-dialog-title').textContent=existing?'Editar gasto':'Novo gasto';
    $('#expense-title').value=existing?.title||stop?.title.slice(0,120)||'';
    $('#expense-amount').value=existing?.amount??'';
    $('#expense-currency').value=EXPENSE_CURRENCIES.includes(existing?.currency)?existing.currency:'ARS';
    $('#expense-date').value=existing?.date||selectedDate;
    $('#expense-category').value=existing?expenseCategory(existing):(stop&&Object.hasOwn(EXPENSE_CATEGORIES,stop.type)?stop.type:'uncategorized');
    $('#expense-payment').value=Object.hasOwn(EXPENSE_PAYMENTS,existing?.payment)?existing.payment:'';
    const linked=$('#expense-linked');linked.classList.toggle('hidden',!expenseLink);
    linked.textContent=expenseLink?'Vinculado à etapa: '+(stop?.title||stopForExpense(existing||{})?.title||expenseLink.stopTitle):'';
    $('#expense-dialog').showModal();
  }
  function openBudget(){
    for(const c of EXPENSE_CURRENCIES)$('#budget-field-'+c.toLowerCase()).value=getBudget(c)?getBudget(c)/100:'';
    $('#budget-dialog').showModal();
  }
  function mapURL(address){return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(address)}&dir_action=navigate`;}
  function routeURL(addresses,mode='walking'){
    const uniq = addresses.filter(Boolean);
    if(uniq.length<2)return uniq.length?mapURL(uniq[0]):'https://maps.google.com';
    // Maps URLs em navegadores móveis aceitam no máximo três pontos intermediários.
    const trimmed = uniq.length>5?[uniq[0],...uniq.slice(1,4),uniq[uniq.length-1]]:uniq;
    const origin=trimmed[0],destination=trimmed[trimmed.length-1], middle=trimmed.slice(1,-1);
    return `https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(origin)}&destination=${encodeURIComponent(destination)}${middle.length?`&waypoints=${middle.map(encodeURIComponent).join('%7C')}`:''}&travelmode=${encodeURIComponent(mode)}`;
  }
  // O passeio de Colônia começa e termina no porto uruguaio.
  const inUruguay=address=>/\bUruguay\s*$/i.test(address||'');
  function coloniaWalk(){
    if(selectedDate!=='2027-01-02')return [];
    return data.days[selectedDate].items.filter(s=>inUruguay(s.address))
      .filter((s,i,stops)=>!i||s.address!==stops[i-1].address);
  }
  function routesOfDay(){
    const addresses=data.days[selectedDate].items.map(x=>x.address).filter(Boolean);
    const walk=coloniaWalk();
    if(walk.length){
      // Até três pontos intermediários por link. Cada trecho retoma o ponto anterior.
      if(walk.length===1)return [['Colônia a pé',mapURL(walk[0].address)]];
      const links=[];
      const label=s=>s.address.startsWith('Terminal Fluviomarítima')?'Terminal':s.address.split(',')[0];
      for(let i=0;i<walk.length-1;i+=4){
        const leg=walk.slice(i,i+5);
        const title=(links.length+1)+' · A pé · '+label(leg[0])+' → '+label(leg[leg.length-1]);
        links.push([title,routeURL(leg.map(s=>s.address))]);
      }
      return links;
    }
    const has=address=>addresses.includes(address);
    if(selectedDate==='2026-12-30'){
      const links=[];
      if(has(AEP)&&has(HOME_PM))links.push(['Aeroparque → apartamento',routeURL([AEP,HOME_PM],'driving')]);
      if(has(TOSTADO))links.push(['Lanche no Tostado',routeURL([HOME_PM,TOSTADO,HOME_PM],'walking')]);
      if(has(GALILEO)){
        links.push(['Apartamento → Galileo (Dique 1)',routeURL([HOME_PM,GALILEO],'driving')]);
        links.push(['Galileo → apartamento',routeURL([GALILEO,HOME_PM],'driving')]);
      }
      return links;
    }
    return addresses.length>=2?[['Paradas do dia (a pé)',routeURL(addresses,'walking')]]:addresses.length===1?[['Local do dia',mapURL(addresses[0])]]:[];
  }
  function renderMapLinks(){
    const stops=data.days[selectedDate].items.filter(s=>s.address);
    const uniques=[];
    for(const s of stops){if(!uniques.some(k=>k.address===s.address))uniques.push(s);}
    $('#map-stops').innerHTML=uniques.length?uniques.map((s,i)=>`<div class="map-stop"><div class="round-num">${i+1}</div><div><strong>${escapeHTML(s.title)}</strong><p>${escapeHTML(s.address)}</p></div><a href="${escapeHTML(mapURL(s.address))}" target="_blank" rel="noopener noreferrer" class="mini-link">Navegar ↗</a></div>`).join(''):'<div class="empty-block">Adicione paradas com endereço para visualizá-las aqui.</div>';
    const routes=routesOfDay();
    $('#route-links').innerHTML=routes.length?routes.map(([title,url])=>`<a class="route-link" target="_blank" rel="noopener noreferrer" href="${escapeHTML(url)}">${escapeHTML(title)} <span>↗</span></a>`).join(''):'<p class="muted">Ainda não há trajetos definidos.</p>';
  }
  function toast(message){
    const el=$('#toast');el.textContent=message;el.classList.add('visible');clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove('visible'),3200);
  }
  function changeDate(date){if(!DATE_LIST.includes(date))return;selectedDate=date;localStorage.setItem(SELECTED_KEY,date);renderDates();renderAgenda();if(currentTab==='mapa')renderMap();if(currentTab==='gastos')renderExpenses();}
  function setTab(tab){
    if(!['agenda','mapa','gastos','ajustes'].includes(tab))return;
    currentTab=tab;$$('.tab').forEach(el=>{el.classList.toggle('active',el.dataset.tab===tab);el.setAttribute('aria-selected',String(el.dataset.tab===tab));});
    $$('.page').forEach(el=>el.classList.toggle('active',el.id===`page-${tab}`));
    if(tab==='mapa')renderMap();if(tab==='gastos')renderExpenses();
  }
  function editItem(stop=null,moveOnly=false){
    editingId=stop?.id||null;
    editingSourceDate=selectedDate;
    $('#item-dialog-title').textContent=stop?(moveOnly?'Mover etapa para outra data':'Editar etapa'):'Nova etapa';
    $('#field-date').innerHTML=DATE_LIST.map(x=>`<option value="${x}">${escapeHTML(prettyDate(x,{weekday:'short',day:'numeric',month:'short'}))}</option>`).join('');
    $('#field-date').value=selectedDate;
    $('#field-time').value=stop?.time||'12:00';
    $('#field-title').value=stop?.title||'';
    $('#field-description').value=stop?.description||'';
    $('#field-address').value=stop?.address||'';
    $('#field-type').value=stop?.type||'visit';
    $('#item-dialog').showModal();
    if(moveOnly)$('#field-date').focus();
  }
  function handleItemAction(action,stopId,rowIndex){
    const day=data.days[selectedDate];
    const index=action==='done'&&day.items[rowIndex]&&String(day.items[rowIndex].id??'')===stopId
      ?rowIndex:day.items.findIndex(x=>String(x.id)===String(stopId));
    if(index<0)return;
    const stop=day.items[index];
    if(action==='navigate'){if(stop.address)window.open(mapURL(stop.address),'_blank','noopener,noreferrer');return;}
    if(action==='edit'){editItem(stop);return;}
    if(action==='move'){editItem(stop,true);return;}
    if(action==='expense'){openExpense(null,stop);return;}
    if(action==='done'){
      stop.done=!stop.done;
      renderProgress(day);
      save(true,true);
      return;
    }
    if(action==='delete'){
      if(!confirm(`Excluir “${stop.title}” deste dia?`))return;
      day.items.splice(index,1);
    }else return;
    save();renderAgenda();
  }
    function exportBackup(){
    const backup=cloneValue(data);delete backup.cloudSync;
    const content=JSON.stringify(backup,null,2);
    const url=URL.createObjectURL(new Blob([content],{type:'application/json'}));
    const a=document.createElement('a');a.href=url;a.download=`buenos-aires-roteiro-${new Date().toISOString().slice(0,10)}.json`;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);toast('Backup exportado. Guarde o arquivo!');
  }
  async function importBackup(file){
    if(!file)return;
    if(window.BACloud?.attached()){toast('Desvincule a nuvem antes de importar um backup completo.');$('#input-import').value='';return;}
    if(file.size>2_000_000){toast('Arquivo muito grande.');return;}
    try{
      const content=await file.text();const incoming=JSON.parse(content);
      if(!isValid(incoming)){toast('Arquivo de backup incompatível.');return;}
      if(!confirm('Importar irá SUBSTITUIR os dados atuais deste aparelho. Continuar?'))return;
      delete incoming.cloudSync;data=incoming;sortAllDays();save();renderDates();renderAgenda();renderExpenses();renderMapLinks();toast('Backup importado com sucesso.');
    }catch(e){toast('Falha ao importar. Verifique o arquivo.');}
    $('#input-import').value='';
  }
  function initEvents(){
    if(eventsBound)return;
    eventsBound=true;
    $('#date-strip').addEventListener('click',e=>{const btn=e.target.closest('[data-date]');if(btn)changeDate(btn.dataset.date);});
    $('.tabbar').addEventListener('click',e=>{const btn=e.target.closest('[data-tab]');if(btn)setTab(btn.dataset.tab);});
    $('#btn-add').addEventListener('click',()=>editItem());
    $('#btn-route').addEventListener('click',()=>setTab('mapa'));
    $('#btn-edit-day').addEventListener('click',()=>{
      const day=data.days[selectedDate];$('#field-day-title').value=day.title;$('#field-day-description').value=day.description;$('#field-day-fixed').checked=!!day.fixed;$('#day-dialog').showModal();
    });
    $('#day-form').addEventListener('submit',e=>{e.preventDefault();const day=data.days[selectedDate];day.title=$('#field-day-title').value.trim()||day.title;day.description=$('#field-day-description').value.trim();day.fixed=$('#field-day-fixed').checked;save();$('#day-dialog').close();renderDates();renderAgenda();toast('Resumo do dia atualizado.');});
    $('#items-list').addEventListener('click',e=>{
      const btn=e.target.closest('[data-action]');
      if(btn)handleItemAction(btn.dataset.action,btn.dataset.id,Number(btn.dataset.index));
    });
    $('#day-notes').addEventListener('input',e=>{data.days[selectedDate].notes=e.target.value;save();});
    $('#item-form').addEventListener('submit',e=>{
      e.preventDefault();
      const values={time:$('#field-time').value,title:$('#field-title').value.trim(),type:$('#field-type').value,address:$('#field-address').value.trim(),description:$('#field-description').value.trim()};
      const targetDate=$('#field-date').value;
      if(!values.time||!values.title||!DATE_LIST.includes(targetDate)){
        toast('Preencha a data, o horário e o título.');return;
      }
      const destination=data.days[targetDate];
      let moved=false;
      if(editingId){
        const source=data.days[editingSourceDate||selectedDate];
        const idx=source.items.findIndex(x=>x.id===editingId);
        if(idx<0){toast('Etapa não encontrada para edição.');return;}
        const original=source.items.splice(idx,1)[0];
        destination.items.push({...original,...values});
        sortDayItems(source);
        moved=targetDate!==(editingSourceDate||selectedDate);
      }else destination.items.push({...values,id:id(),done:false});
      sortDayItems(destination);
      save();$('#item-dialog').close();
      if(moved)changeDate(targetDate);else renderAgenda();
      if(currentTab==='mapa')renderMapLinks();
      toast(moved?'Etapa transferida e ordenada pelo horário.':'Etapa salva em ordem cronológica.');
    });
    $('#expense-category').innerHTML=categoryOptions();
    $('#expense-filter-category').innerHTML='<option value="all">Todas</option>'+categoryOptions();
    $('#btn-add-expense').addEventListener('click',()=>openExpense());
    $('#btn-budget').addEventListener('click',openBudget);
    ['#expense-filter-date','#expense-filter-category','#expense-filter-currency'].forEach(sel=>$(sel).addEventListener('change',renderExpenses));
    $('#budget-form').addEventListener('submit',e=>{
      e.preventDefault();const budgets={};
      for(const c of EXPENSE_CURRENCIES){const field=$('#budget-field-'+c.toLowerCase());if(!field.checkValidity()){field.reportValidity();return;}const cents=amountCents(field.value);if(cents)budgets[c]=cents/100;}
      data.budgets=budgets;save();$('#budget-dialog').close();renderExpenses();toast('Orçamento salvo.');
    });
    $('#expense-form').addEventListener('submit',e=>{
      e.preventDefault();
      const title=$('#expense-title').value.trim(),date=$('#expense-date').value,currencyCode=$('#expense-currency').value,amount=amountCents($('#expense-amount').value)/100;
      const category=$('#expense-category').value,payment=$('#expense-payment').value;
      if(!title||!date||!EXPENSE_CURRENCIES.includes(currencyCode)||!amount||!Object.hasOwn(EXPENSE_CATEGORIES,category)){toast('Preencha descrição, data, moeda, categoria e valor positivo.');return;}
      const values={title,date,currency:currencyCode,amount,category,payment,...(expenseLink||{})};
      const editing=!!editingExpenseId;
      if(editing){
        const idx=data.expenses.findIndex(x=>x.id===editingExpenseId);
        if(idx<0){toast('Gasto não encontrado.');return;}
        data.expenses[idx]={...data.expenses[idx],...values};
      }else data.expenses.push({id:id(),...values});
      save();$('#expense-dialog').close();renderExpenses();renderAgenda();toast(editing?'Gasto atualizado.':'Gasto registrado.');
    });
    $('#expenses-list').addEventListener('click',e=>{
      const edit=e.target.closest('[data-expense-edit]');
      if(edit){const existing=data.expenses.find(x=>x.id===edit.dataset.expenseEdit);if(existing)openExpense(existing);return;}
      const btn=e.target.closest('[data-expense-delete]');if(!btn)return;
      if(!confirm('Excluir esse gasto?'))return;
      data.expenses=data.expenses.filter(x=>x.id!==btn.dataset.expenseDelete);save();renderExpenses();renderAgenda();toast('Gasto excluído.');
    });
    $$('[data-close]').forEach(btn=>btn.addEventListener('click',()=>document.getElementById(btn.dataset.close).close()));
    $('#btn-check-update').addEventListener('click',async()=>{
      const btn=$('#btn-check-update');
      btn.disabled=true;btn.textContent='Conferindo...';
      try{await refreshPublishedData(false);}
      finally{btn.disabled=false;btn.textContent='↻ Verificar atualizações agora';}
    });
    $('#btn-export').addEventListener('click',exportBackup);
    $('#input-import').addEventListener('change',e=>importBackup(e.target.files[0]));
    $('#btn-favorites').addEventListener('click',()=>window.open(FAVORITES,'_blank','noopener,noreferrer'));
    $('#btn-reset').addEventListener('click',()=>{if(window.BACloud?.attached()){toast('Desvincule a nuvem antes de restaurar.');return;}if(!confirm('Apagar todas as edições, gastos e orçamento deste aparelho? Esta ação não pode ser desfeita.'))return;data=publishedBaseline&&publishedValid(publishedBaseline)?{...initialData(),days:cloneValue(publishedBaseline.days),baseRevision:publishedBaseline.revision}:initialData();sortAllDays();save();changeDate(DATE_LIST[0]);renderExpenses();toast('Roteiro publicado restaurado.');});
    window.addEventListener('storage',e=>{if(e.key===DATA_KEY){data=load();renderDates(false);renderAgenda();renderExpenses();}});
  }

  // Mapa de visualização baseado em OpenStreetMap; navegação real pelo Google Maps.
  function getGeoCache(){try{return JSON.parse(localStorage.getItem(GEO_KEY))||{};}catch(e){return {};}}
  function cacheGeo(address,coords){const old=getGeoCache();old[address]=coords;try{localStorage.setItem(GEO_KEY,JSON.stringify(old));}catch(e){}}
  // Duas coordenadas públicas verificadas (Aeroparque e Puente de la Mujer).
  const KNOWN_COORDS={
    [AEP]:[-34.55889,-58.41639],
    [BRIDGE]:[-34.607964,-58.365307]
  };
  let lastGeocode=0;
  async function coordsFor(address){
    if(KNOWN_COORDS[address])return KNOWN_COORDS[address];
    const cached=getGeoCache()[address];if(cached)return cached;
    const elapsed=Date.now()-lastGeocode;if(elapsed<1200)await new Promise(res=>setTimeout(res,1200-elapsed));
    lastGeocode=Date.now();
    // Nominatim: sem autocomplete, baixa frequência, cache local obrigatório.
    try {
      const country=inUruguay(address)?'uy':'ar';
      const resp=await fetch(`https://nominatim.openstreetmap.org/search?format=jsonv2&limit=1&countrycodes=${country}&q=${encodeURIComponent(address)}`,{headers:{'Accept':'application/json'}});
      if(!resp.ok)return null;const found=await resp.json();if(!found?.length)return null;
      const coords=[parseFloat(found[0].lat),parseFloat(found[0].lon)];
      if(coords.every(Number.isFinite)){cacheGeo(address,coords);return coords;}
    }catch(e){console.warn('Não foi possível localizar',address);}
    return null;
  }
  async function renderMap(){
    renderMapLinks();const request=++mapRequest;
    const fallback=$('#map-fallback');fallback.classList.add('hidden');
    if(typeof window.L==='undefined'){
      fallback.classList.remove('hidden');return;
    }
    if(!map){
      map=L.map('leaflet-map',{scrollWheelZoom:false,zoomControl:true}).setView([-34.607964,-58.365307],14);
      L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:'&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank">OpenStreetMap</a> contributors'}).addTo(map);
      mapMarkers=L.layerGroup().addTo(map);
    }
    setTimeout(()=>map.invalidateSize(),50);
    mapMarkers.clearLayers();if(mapLine){map.removeLayer(mapLine);mapLine=null;}
    const all=data.days[selectedDate].items.filter(x=>x.address), uniques=[];
    for(const s of all){if(!uniques.some(p=>p.address===s.address))uniques.push(s);}
    const located=[],showColonia=coloniaWalk().length>0;
    for(let i=0;i<uniques.length;i++){
      // Endereços de Buenos Aires continuam na lista, sem afastar o zoom do passeio.
      if(showColonia&&!inUruguay(uniques[i].address))continue;
      if(request!==mapRequest)return;
      const s=uniques[i],coords=await coordsFor(s.address);
      if(request!==mapRequest)return;
      if(!coords)continue;
      const icon=L.divIcon({className:'',html:`<div class="map-pin-number">${i+1}</div>`,iconSize:[30,30],iconAnchor:[15,15]});
      const marker=L.marker(coords,{icon}).addTo(mapMarkers);
      const popup=document.createElement('div');const strong=document.createElement('strong');strong.textContent=s.title;popup.append(strong);
      const p=document.createElement('p');p.textContent=s.address;p.style.fontSize='11px';popup.append(p);
      const link=document.createElement('a');link.textContent='Navegar no Google Maps ↗';link.href=mapURL(s.address);link.target='_blank';link.rel='noopener noreferrer';popup.append(link);
      marker.bindPopup(popup);located.push(coords);
    }
    if(request!==mapRequest)return;
    if(located.length>1){mapLine=L.polyline(located,{color:'#137b80',weight:2,dashArray:'5 7',opacity:.65}).addTo(map);map.fitBounds(L.latLngBounds(located).pad(.25));}
    else if(located.length===1)map.setView(located[0],15);
    else{map.setView(showColonia?[-34.472,-57.847]:[-34.607964,-58.365307],14);fallback.classList.remove('hidden');}
  }
  async function init(){
    await hydrateData();
    renderDates();renderAgenda();renderExpenses();initEvents();
    const adapter={
      get:()=>cloneValue(data),
      apply:(next,metadata)=>{
        data={...cloneValue(next),cloudSync:cloneValue(metadata)};
        save(false);renderDates(false);renderAgenda();renderExpenses();renderMapLinks();
        if(currentTab==='mapa')renderMap();
      },
      detach:()=>{delete data.cloudSync;save(false);},
      editing:()=>!!document.querySelector('dialog[open]')||document.activeElement===$('#day-notes'),
      notify:toast
    };
    try{window.BACloud?.start(adapter);}
    catch(err){console.warn('Sincronização indisponível. Agenda local ativa.',err);}
    const status=$('#baseline-status');if(status)status.textContent=`Base publicada: revisão ${data.baseRevision||3} · Edições locais preservadas no IndexedDB.`;
    if(didReceiveUpdate)toast('Roteiro atualizado. Alterações locais preservadas.');
    if('serviceWorker' in navigator && (location.protocol==='https:' || location.hostname==='localhost' || location.hostname==='127.0.0.1')){
      let didReload=false;
      navigator.serviceWorker.addEventListener('controllerchange',()=>{
        if(!didReload){didReload=true;window.location.reload();}
      });
      navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'})
        .then(reg=>reg.update().catch(()=>{})).catch(err=>console.warn('Atualização offline:',err));
    }
    document.addEventListener('visibilitychange',()=>{
      if(document.hidden)persistDB();
      else{
        refreshPublishedData(true).then(result=>{if(result?.changed){
          renderDates(false);renderAgenda();renderExpenses();if(currentTab==='mapa')renderMap();
          toast('Roteiro atualizado pela internet.');
        }});
        if('serviceWorker' in navigator)navigator.serviceWorker.getRegistration().then(reg=>reg?.update()).catch(()=>{});
      }
    });
    window.addEventListener('online',()=>refreshPublishedData(false));
  }
  init().catch(err=>{
    console.warn('Falha inicial da aplicação:',err);
    if(!eventsBound){renderDates();renderAgenda();renderExpenses();initEvents();}
  });
})();
