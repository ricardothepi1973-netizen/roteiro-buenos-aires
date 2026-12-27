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
  const DIA = 'Juana Manso 530, Puerto Madero, Buenos Aires, Argentina';
  const BRIDGE = 'Puente de la Mujer, Dique 3, Puerto Madero, Buenos Aires, Argentina';
  const GALILEO = 'Av. Alicia Moreau de Justo 2150, Dique 1, Puerto Madero, Buenos Aires, Argentina';
  const PLAN_REVISION = 2;
  const DATE_LIST = ['2026-12-30','2026-12-31','2027-01-01','2027-01-02','2027-01-03','2027-01-04','2027-01-05','2027-01-06','2027-01-07','2027-01-08'];
  const CATEGORIES = {flight:'✈️',transport:'🚕',home:'🏠',food:'🍽️',shop:'🛒',visit:'📍',rest:'☕',other:'📌'};
  const $ = sel => document.querySelector(sel);
  const $$ = sel => [...document.querySelectorAll(sel)];
  const id = () => 's' + Date.now().toString(36) + Math.random().toString(36).slice(2,9);
  const makeItem = (time,title,description,address,type) => ({id:id(),time,title,description,address:address||'',type:type||'other',done:false});
  const makeDay = (date,title,description,notes='',items=[],fixed=false) => ({date,title,description,notes,items,fixed});
  const initialData=() => ({version:1,planRevision:PLAN_REVISION,updatedAt:new Date().toISOString(),days: {
    '2026-12-30':makeDay('2026-12-30','Chegada a Buenos Aires + Galileo River Dinner','Voo, check-in, almoço tardio e passeio no catamarã Galileo com jantar no Rio da Prata.','GALILEO RIVER DINNER: abertura 18h, navegação 19h–21h; apresentar-se 17h45 com voucher e documento. Embarque no Dique 1, em frente ao Madero Tango (Alicia Moreau de Justo e Brasil). O pacote River Dinner divulgado inclui jantar de 3 etapas, bebidas e show de tango após o desembarque; conferir exatamente os serviços e horários no voucher. Reserva/ingressos do dia 30 não confirmados neste roteiro. Compras no DIA são opcionais; se houver atraso na chegada, priorizar o barco.',[
      makeItem('05:20','GOL G3 1753 — Teresina → Brasília','Partida programada. Conferir portão e informações da companhia aérea.','','flight'),
      makeItem('07:30','Conexão e café reforçado em Brasília','Priorizar os procedimentos internacionais e o embarque. Café se houver tempo.','','food'),
      makeItem('09:20','GOL G3 7708 — Brasília → Buenos Aires','Partida internacional programada; horário local igual ao de Teresina.','','flight'),
      makeItem('13:00','Pouso previsto no Aeroparque','Imigração, retirada de duas malas despachadas e saída do aeroporto. Procedimentos podem levar 45–90 minutos.',AEP,'flight'),
      makeItem('14:30','Transfer até Puerto Madero','Táxi oficial ou transporte por aplicativo; confirmar espaço para duas malas. Tempo de viagem variável.',HOME_PM,'transport'),
      makeItem('15:15','Check-in — Juana Manso 590','Entrada permitida a partir das 15h; chegada estimada. Acomodação rápida para não comprometer o passeio da noite.',HOME_PM,'home'),
      makeItem('15:40','Almoço tardio — Dandy Madero','Refeição sem demora. Caso o voo atrase, fazer lanche rápido ou ir direto ao embarque.',DANDY,'food'),
      makeItem('16:35','Supermercado DIA — compras rápidas (opcional)','Comprar apenas o essencial para 31/12. Se faltar tempo, adiar a compra para não perder o passeio.',DIA,'shop'),
      makeItem('17:05','Retorno ao apartamento e saída para o Dique 1','Guardar compras, levar voucher e documentos e solicitar carro/app para o ponto de embarque. Não contar com uma caminhada longa.',HOME_PM,'transport'),
      makeItem('17:45','Apresentação no embarque — Galileo','Dique 1, em frente ao Madero Tango. O acesso do operador abre às 18h; conferir endereço e instruções do voucher.',GALILEO,'visit'),
      makeItem('19:00','Galileo River Dinner — navegação e jantar','Navegação prevista das 19h às 21h pelo Rio da Prata, jantar de 3 etapas e bebidas conforme pacote contratado. Sujeito ao clima e às condições do rio.',GALILEO,'food'),
      makeItem('21:15','Show de tango após o desembarque (conforme ingresso)','O River Dinner + Tango divulgado inclui apresentação no Madero Tango após a navegação. Horário e participação devem ser verificados no voucher.',GALILEO,'visit'),
      makeItem('23:00','Retorno ao apartamento — horário flexível','Retornar após o término da programação contratada. 23h é apenas referência, não um horário confirmado.',HOME_PM,'home')
    ],true),
    '2026-12-31':makeDay('2026-12-31','Réveillon em Puerto Madero','Dia em elaboração — ceia e comemoração da virada.','Em estudo: jantar no apartamento ou restaurante à la carte; saída perto da meia-noite para os diques e Puente de la Mujer. Ainda não há festa pública oficial confirmada.'),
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
  let selectedDate = (()=>{const saved=localStorage.getItem(SELECTED_KEY),today=new Date().toLocaleDateString('en-CA');return DATE_LIST.includes(saved)?saved:(DATE_LIST.includes(today)?today:DATE_LIST[0]);})();
  let currentTab='agenda';
  let editingId = null;
  let map = null, mapMarkers = null, mapLine = null, mapRequest=0;
  let toastTimer=null;

  function load(){
    try {
      const found = JSON.parse(localStorage.getItem(DATA_KEY));
      if(isValid(found)){
        if((found.planRevision || 1) < PLAN_REVISION) return migratePlan(found);
        return found;
      }
    } catch(e) { console.warn('Não foi possível ler dados anteriores',e); }
    return initialData();
  }
  // Atualiza o roteiro-padrão do dia 30 sem apagar gastos ou outros dias já editados.
  function migratePlan(found){
    const day=found.days['2026-12-30'];
    const legacyTitles=new Set([
      'GOL G3 1753 — Teresina → Brasília',
      'Conexão e café reforçado em Brasília',
      'GOL G3 7708 — Brasília → Buenos Aires',
      'Pouso previsto no Aeroparque',
      'Transfer até Puerto Madero',
      'Check-in — Juana Manso 590',
      'Almoço tardio — Dandy Madero',
      'Supermercado DIA — compras',
      'Voltar ao apartamento e descansar',
      'Passeio — Puente de la Mujer',
      'Retorno ao apartamento'
    ]);
    const isOldPlan=day.items.some(x=>x.title==='Passeio — Puente de la Mujer');
    const alreadyUpdated=day.items.some(x=>x.title.includes('Galileo'));
    if(isOldPlan && !alreadyUpdated){
      const fresh=initialData().days['2026-12-30'];
      const customItems=day.items.filter(x=>!legacyTitles.has(x.title));
      fresh.items=fresh.items.map(item=>{
        const previous=day.items.find(old=>old.title===item.title);
        return previous?{...item,id:previous.id,done:!!previous.done}:item;
      }).concat(customItems).sort((a,b)=>(a.time||'').localeCompare(b.time||''));
      const previousNotes=(day.notes||'').trim();
      const legacyNotes='Compras do dia 30: água, café da manhã, bebidas e ingredientes para a ceia de 31/12. Passeio opcional, conforme cansaço.';
      if(previousNotes && previousNotes!==legacyNotes) fresh.notes += '\n\nObservações anteriores: '+previousNotes;
      found.days['2026-12-30']=fresh;
    }
    found.planRevision=PLAN_REVISION;
    found.updatedAt=new Date().toISOString();
    try { localStorage.setItem(DATA_KEY,JSON.stringify(found)); } catch(e) {console.warn('Não foi possível salvar atualização do roteiro',e);}
    return found;
  }
  function isValid(obj){return !!(obj&&typeof obj==='object'&&obj.version===1&&obj.days&&DATE_LIST.every(d=>obj.days[d]&&Array.isArray(obj.days[d].items))&&Array.isArray(obj.expenses));}
  function save(){data.updatedAt=new Date().toISOString();try{localStorage.setItem(DATA_KEY,JSON.stringify(data));}catch(e){toast('Armazenamento indisponível; exporte seu backup.');}}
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
        <button class="small-action" data-action="edit" data-id="${escapeHTML(s.id)}">✎ Editar</button>
        <span class="tool-spacer"></span>
        <button class="small-action" data-action="moveup" data-id="${escapeHTML(s.id)}" title="Subir na lista" aria-label="Subir na lista" ${i===0?'disabled':''}>↑</button>
        <button class="small-action" data-action="movedown" data-id="${escapeHTML(s.id)}" title="Descer na lista" aria-label="Descer na lista" ${i===data.days[selectedDate].items.length-1?'disabled':''}>↓</button>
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
    if(selectedDate==='2026-12-30')return [
      ['Transfer AEP → apartamento',routeURL([AEP,HOME_PM],'driving')],
      ['Almoço e compras a pé',routeURL([HOME_PM,DANDY,DIA,HOME_PM],'walking')],
      ['Apartamento → embarque Galileo (Dique 1)',routeURL([HOME_PM,GALILEO],'driving')],
      ['Retorno ao apartamento após o passeio',routeURL([GALILEO,HOME_PM],'driving')]
    ];
    const addresses=data.days[selectedDate].items.map(x=>x.address).filter(Boolean);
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
  function editItem(stop=null){
    editingId=stop?.id||null;
    $('#item-dialog-title').textContent=stop?'Editar parada':'Nova parada';
    $('#field-time').value=stop?.time||'12:00';
    $('#field-title').value=stop?.title||'';
    $('#field-description').value=stop?.description||'';
    $('#field-address').value=stop?.address||'';
    $('#field-type').value=stop?.type||'visit';
    $('#item-dialog').showModal();
  }
  function handleItemAction(action,stopId){
    const day=data.days[selectedDate], index=day.items.findIndex(x=>x.id===stopId);if(index<0)return;
    const stop=day.items[index];
    if(action==='navigate'){if(stop.address)window.open(mapURL(stop.address),'_blank','noopener,noreferrer');return;}
    if(action==='edit'){editItem(stop);return;}
    if(action==='done')stop.done=!stop.done;
    if(action==='delete'){
      if(!confirm(`Excluir “${stop.title}” deste dia?`))return;
      day.items.splice(index,1);
    }
    if(action==='moveup'&&index>0){[day.items[index-1],day.items[index]]=[day.items[index],day.items[index-1]];}
    if(action==='movedown'&&index<day.items.length-1){[day.items[index+1],day.items[index]]=[day.items[index],day.items[index+1]];}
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
      if(!isValid(incoming)){toast('Arquivo incompatível com a versão 1.0.');return;}
      if(!confirm('Importar irá SUBSTITUIR os dados atuais deste aparelho. Continuar?'))return;
      data=incoming;save();renderDates();renderAgenda();renderExpenses();renderMapLinks();toast('Backup importado com sucesso.');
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
      if(!values.time||!values.title){toast('Informe horário e título.');return;}
      const day=data.days[selectedDate];
      if(editingId){const stop=day.items.find(x=>x.id===editingId);if(stop)Object.assign(stop,values);}
      else{day.items.push({...values,id:id(),done:false});day.items.sort((a,b)=>a.time.localeCompare(b.time));}
      save();$('#item-dialog').close();renderAgenda();toast('Parada salva.');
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
    $('#btn-export').addEventListener('click',exportBackup);
    $('#input-import').addEventListener('change',e=>importBackup(e.target.files[0]));
    $('#btn-favorites').addEventListener('click',()=>window.open(FAVORITES,'_blank','noopener,noreferrer'));
    $('#btn-reset').addEventListener('click',()=>{if(!confirm('Apagar todas as edições e gastos deste aparelho? Esta ação não pode ser desfeita.'))return;data=initialData();save();changeDate(DATE_LIST[0]);renderExpenses();toast('Roteiro inicial restaurado.');});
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
  function init(){
    renderDates();renderAgenda();renderExpenses();initEvents();
    if('serviceWorker' in navigator && (location.protocol==='https:' || location.hostname==='localhost' || location.hostname==='127.0.0.1')){
      navigator.serviceWorker.addEventListener('controllerchange',()=>window.location.reload());
      window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}));
    }
  }
  init();
})();
