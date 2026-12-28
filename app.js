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
  }, expenses:[]});

  let data = load();
  let editingSourceDate = null;
  let selectedDate = (()=>{const saved=localStorage.getItem(SELECTED_KEY),today=new Date().toLocaleDateString('en-CA');return DATE_LIST.includes(saved)?saved:(DATE_LIST.includes(today)?today:DATE_LIST[0]);})();
  let currentTab='agenda';
  let editingId = null;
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
  
  function save(){
    sortAllDays();
    data.updatedAt=new Date().toISOString();
    try{localStorage.setItem(DATA_KEY,JSON.stringify(data));}
    catch(e){toast('Armazenamento local indisponível; exporte o backup.');}
    clearTimeout(saveTimer);
    saveTimer=setTimeout(()=>persistDB(),180);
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
      const previousRev=Number(data.baseRevision||3);
      if(remote.revision>previousRev){
        const previous=publishedBaseline&&publishedValid(publishedBaseline)?publishedBaseline:{revision:3,days:initialData().days};
        data=mergePublished(data,previous,remote);
        didReceiveUpdate=true;
        changed=true;
        if(!silent){
          renderDates();renderAgenda();renderExpenses();renderMapLinks();
          if(currentTab==='mapa')renderMap();
          toast('Nova versão do roteiro recebida. Suas edições foram preservadas.');
        }
      }
      publishedBaseline=remote;
      save();
      const stateLabel=$('#baseline-status');if(stateLabel)stateLabel.textContent=`Base publicada: revisão ${remote.revision} · Dados locais em IndexedDB · Sem sincronização entre celulares.`;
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
    save();
  }

  function escapeHTML(v){return String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
  function prettyDate(date,opts){const d=new Date(`${date}T12:00:00`);return d.toLocaleDateString('pt-BR',opts||{weekday:'long',day:'numeric',month:'long'});}
  function currency(n,code){return Number(n).toLocaleString('pt-BR',{style:'currency',currency:code,maximumFractionDigits:code==='ARS'?0:2});}
  function stopHTML(s,i){
    const done=!!s.done;
    return `<article class="timeline-item ${done?'checked':''}">
      <div class="item-top"><div><div class="time-label">${escapeHTML(s.time||'--:--')}</div><h4 class="stop-title">${escapeHTML(s.title)}</h4></div><span class="icon-disc">${CATEGORIES[s.type]||'📌'}</span></div>
      ${s.description?`<p class="item-detail">${escapeHTML(s.description)}</p>`:''}
      ${s.address?`<p class="item-address">⌖ ${escapeHTML(s.address)}</p>`:''}
      <div class="item-tools">
        <button class="small-action ${done?'done':''}" data-action="done" data-id="${escapeHTML(s.id)}" aria-label="${done?'Desmarcar':'Marcar'} concluído">${done?'✓ Feito':'○ Concluído'}</button>
        ${s.address?`<button class="small-action" data-action="navigate" data-id="${escapeHTML(s.id)}">↗ Navegar</button>`:''}
        ${selectedDate==='2026-12-30'&&s.title.includes('Galileo')?`<a class="small-action" href="${escapeHTML(GALILEO_BOOKING)}" target="_blank" rel="noopener noreferrer">↗ Galileo</a>`:''}
        <button class="small-action" data-action="edit" data-id="${escapeHTML(s.id)}">✎ Editar</button>
        <button class="small-action" data-action="move" data-id="${escapeHTML(s.id)}">⇄ Mover data</button>
        <span class="tool-spacer"></span>
        <span class="tiny-muted">Ordem por horário</span>
        <button class="small-action danger" data-action="delete" data-id="${escapeHTML(s.id)}" aria-label="Excluir parada">✕</button>
      </div></article>`;
  }
  function renderDates(){
    $('#date-strip').innerHTML=DATE_LIST.map(date=>{
      const d=new Date(`${date}T12:00:00`), day=data.days[date];
      const week=d.toLocaleDateString('pt-BR',{weekday:'short'}).replace('.','');
      const mon=d.toLocaleDateString('pt-BR',{month:'short'}).replace('.','');
      return `<button class="date-chip ${date===selectedDate?'active':''} ${day.fixed?'done-day':''}" data-date="${date}" aria-pressed="${date===selectedDate}"><span class="weekday">${escapeHTML(week)}</span><span class="daynumber">${d.getDate()}</span><span class="month">${escapeHTML(mon)}</span><span class="indicator"></span></button>`;
    }).join('');
    $('#date-strip .date-chip.active')?.scrollIntoView({block:'nearest',inline:'nearest'});
  }
  function baseForDate(date){return date<'2027-01-01'?HOME_PM:HOME_SOHO;}
  function renderAgenda(){
    const day=data.days[selectedDate];
    sortDayItems(day);
    $('#date-label').textContent=prettyDate(selectedDate,{weekday:'long',day:'numeric',month:'long',year:'numeric'}).toUpperCase();
    $('#day-title').textContent=day.title;
    $('#day-description').textContent=day.description;
    $('#base-address').textContent=baseForDate(selectedDate);
    $('#day-status').className='status '+(day.fixed?'fixed':'');
    $('#day-status').textContent=day.fixed?'Dia consolidado':'Em planejamento';
    $('#item-count').textContent=`${day.items.length} ${day.items.length===1?'etapa':'etapas'}`;
    $('#items-list').innerHTML=day.items.length?day.items.map(stopHTML).join(''):'<div class="empty-block">Ainda não há horários definidos para este dia.<br>Toque em <strong>Adicionar parada</strong> para começar.</div>';
    $('#day-notes').value=day.notes||'';
  }
    function renderExpenses(){
    const sums={BRL:0,ARS:0};
    for(const x of data.expenses){if(sums[x.currency]!==undefined)sums[x.currency]+=Number(x.amount)||0;}
    $('#total-brl').textContent=currency(sums.BRL,'BRL');
    $('#total-ars').textContent=currency(sums.ARS,'ARS');
    const ordered=[...data.expenses].sort((a,b)=>b.date.localeCompare(a.date));
    $('#expenses-list').innerHTML=ordered.length?ordered.map(e=>`<div class="expense"><div><strong>${escapeHTML(e.title)}</strong><small>${escapeHTML(prettyDate(e.date,{day:'numeric',month:'short'}))}</small></div><div class="amount">${escapeHTML(currency(e.amount,e.currency))} <button class="small-action danger" data-expense-delete="${escapeHTML(e.id)}" aria-label="Excluir despesa">✕</button></div></div>`).join(''):'<div class="empty-block">Nenhum gasto registrado ainda.<br>Use “Novo gasto” durante a viagem.</div>';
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
  function routesOfDay(){
    const addresses=data.days[selectedDate].items.map(x=>x.address).filter(Boolean);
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
  function changeDate(date){if(!DATE_LIST.includes(date))return;selectedDate=date;localStorage.setItem(SELECTED_KEY,date);renderDates();renderAgenda();if(currentTab==='mapa')renderMap();}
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
  function handleItemAction(action,stopId){
    const day=data.days[selectedDate],index=day.items.findIndex(x=>x.id===stopId);
    if(index<0)return;
    const stop=day.items[index];
    if(action==='navigate'){if(stop.address)window.open(mapURL(stop.address),'_blank','noopener,noreferrer');return;}
    if(action==='edit'){editItem(stop);return;}
    if(action==='move'){editItem(stop,true);return;}
    if(action==='done')stop.done=!stop.done;
    else if(action==='delete'){
      if(!confirm(`Excluir “${stop.title}” deste dia?`))return;
      day.items.splice(index,1);
    }else return;
    save();renderAgenda();
  }
    function exportBackup(){
    const content=JSON.stringify(data,null,2);
    const url=URL.createObjectURL(new Blob([content],{type:'application/json'}));
    const a=document.createElement('a');a.href=url;a.download=`buenos-aires-roteiro-${new Date().toISOString().slice(0,10)}.json`;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);toast('Backup exportado. Guarde o arquivo!');
  }
  async function importBackup(file){
    if(!file)return;
    if(file.size>2_000_000){toast('Arquivo muito grande.');return;}
    try{
      const content=await file.text();const incoming=JSON.parse(content);
      if(!isValid(incoming)){toast('Arquivo de backup incompatível.');return;}
      if(!confirm('Importar irá SUBSTITUIR os dados atuais deste aparelho. Continuar?'))return;
      data=incoming;sortAllDays();save();renderDates();renderAgenda();renderExpenses();renderMapLinks();toast('Backup importado com sucesso.');
    }catch(e){toast('Falha ao importar. Verifique o arquivo.');}
    $('#input-import').value='';
  }
  function renderExpenseDateOptions(){
    $('#expense-date').innerHTML=DATE_LIST.map(x=>`<option value="${x}" ${x===selectedDate?'selected':''}>${escapeHTML(prettyDate(x,{weekday:'short',day:'numeric',month:'short'}))}</option>`).join('');
  }
  function initEvents(){
    $('#date-strip').addEventListener('click',e=>{const btn=e.target.closest('[data-date]');if(btn)changeDate(btn.dataset.date);});
    $('.tabbar').addEventListener('click',e=>{const btn=e.target.closest('[data-tab]');if(btn)setTab(btn.dataset.tab);});
    $('#btn-add').addEventListener('click',()=>editItem());
    $('#btn-route').addEventListener('click',()=>setTab('mapa'));
    $('#btn-edit-day').addEventListener('click',()=>{
      const day=data.days[selectedDate];$('#field-day-title').value=day.title;$('#field-day-description').value=day.description;$('#field-day-fixed').checked=!!day.fixed;$('#day-dialog').showModal();
    });
    $('#day-form').addEventListener('submit',e=>{e.preventDefault();const day=data.days[selectedDate];day.title=$('#field-day-title').value.trim()||day.title;day.description=$('#field-day-description').value.trim();day.fixed=$('#field-day-fixed').checked;save();$('#day-dialog').close();renderDates();renderAgenda();toast('Resumo do dia atualizado.');});
    $('#items-list').addEventListener('click',e=>{const btn=e.target.closest('[data-action]');if(btn)handleItemAction(btn.dataset.action,btn.dataset.id);});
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
    $('#btn-add-expense').addEventListener('click',()=>{renderExpenseDateOptions();$('#expense-title').value='';$('#expense-amount').value='';$('#expense-dialog').showModal();});
    $('#expense-form').addEventListener('submit',e=>{
      e.preventDefault();const amount=Number($('#expense-amount').value);
      if(!(amount>0)){toast('Informe um valor positivo.');return;}
      data.expenses.push({id:id(),date:$('#expense-date').value,currency:$('#expense-currency').value,amount,title:$('#expense-title').value.trim()});
      save();$('#expense-dialog').close();renderExpenses();toast('Gasto registrado.');
    });
    $('#expenses-list').addEventListener('click',e=>{
      const btn=e.target.closest('[data-expense-delete]');if(!btn)return;
      if(!confirm('Excluir esse gasto?'))return;
      data.expenses=data.expenses.filter(x=>x.id!==btn.dataset.expenseDelete);save();renderExpenses();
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
    $('#btn-reset').addEventListener('click',()=>{if(!confirm('Apagar todas as edições e gastos deste aparelho? Esta ação não pode ser desfeita.'))return;data=publishedBaseline&&publishedValid(publishedBaseline)?{...initialData(),days:cloneValue(publishedBaseline.days),baseRevision:publishedBaseline.revision}:initialData();sortAllDays();save();changeDate(DATE_LIST[0]);renderExpenses();toast('Roteiro publicado restaurado.');});
    window.addEventListener('storage',e=>{if(e.key===DATA_KEY){data=load();renderDates();renderAgenda();renderExpenses();}});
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
      const resp=await fetch(`https://nominatim.openstreetmap.org/search?format=jsonv2&limit=1&countrycodes=ar&q=${encodeURIComponent(address)}`,{headers:{'Accept':'application/json'}});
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
    const located=[];
    for(let i=0;i<uniques.length;i++){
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
    else{map.setView([-34.607964,-58.365307],14);fallback.classList.remove('hidden');}
  }
  async function init(){
    await hydrateData();
    renderDates();renderAgenda();renderExpenses();initEvents();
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
          renderDates();renderAgenda();renderExpenses();if(currentTab==='mapa')renderMap();
          toast('Roteiro atualizado pela internet.');
        }});
        if('serviceWorker' in navigator)navigator.serviceWorker.getRegistration().then(reg=>reg?.update()).catch(()=>{});
      }
    });
    window.addEventListener('online',()=>refreshPublishedData(false));
  }
  init().catch(err=>{
    console.warn('Falha inicial da aplicação:',err);
    renderDates();renderAgenda();renderExpenses();initEvents();
  });
})();
