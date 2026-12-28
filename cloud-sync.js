/* Sincronização opcional: Firebase Auth + Firestore, com IndexedDB local como
   fonte de trabalho offline. A página e os dados locais não dependem do SDK. */
(() => {
  'use strict';
  const core=window.BACloudCore;
  const config=window.BAFirebaseConfig;
  const VERSION='13.5.1';
  const baseURL='https://www.gstatic.com/firebasejs/'+VERSION+'/';
  const backupKey='buenos-aires-pre-sync-v1';
  const conflictBackupKey='buenos-aires-conflict-backup-v1';
  const $=id=>document.getElementById(id);
  let adapter,api,auth,db,user=null,tripId=null,unsubscribe=null,timer=null,loading=null,busy=false,conflict=null;
  let memberList=[],cloudStatus='Dados apenas neste aparelho',started=false;
  const configured=!!(config?.apiKey&&config?.projectId&&config?.authDomain&&config?.appId);
  const getMeta=()=>adapter?.get()?.cloudSync;
  const sameLink=()=>!!(tripId&&user&&getMeta()?.tripId===tripId&&getMeta()?.uid===user.uid);
  function status(text){cloudStatus=text;render();}
  function render(){
    if(!$('cloud-status'))return;
    $('cloud-status').textContent=cloudStatus;
    $('cloud-header-status').textContent=cloudStatus;
    $('cloud-account').textContent=user?.email?'Conta: '+user.email:'Nenhuma conta conectada.';
    $('cloud-login').hidden=!!user;
    $('cloud-login').disabled=!configured||busy;
    $('cloud-logout').hidden=!user;
    $('cloud-logout').disabled=busy;
    $('cloud-connect').hidden=!user||!!tripId;
    $('cloud-join').hidden=!user||!!tripId;
    $('cloud-connect').disabled=busy;
    $('cloud-join').disabled=busy;
    $('cloud-now').hidden=!tripId;
    $('cloud-now').disabled=busy||!!conflict;
    $('cloud-disconnect').hidden=!(tripId||getMeta());
    $('cloud-disconnect').disabled=busy;
    $('cloud-share').hidden=!tripId;
    $('cloud-share').textContent=tripId?'Código da viagem: '+tripId:'';
    $('cloud-copy').hidden=!tripId;
    $('cloud-members-panel').hidden=!(tripId&&user?.uid===tripId);
    $('cloud-add-member').disabled=busy;
    const memberBox=$('cloud-members');memberBox.replaceChildren();
    for(const email of memberList){
      const row=document.createElement('div'),label=document.createElement('span'),remove=document.createElement('button');
      row.className='cloud-member';label.textContent=email;remove.className='small-action danger';remove.textContent='Remover';remove.type='button';remove.disabled=busy;remove.addEventListener('click',()=>modifyMember(email,false));
      row.append(label,remove);memberBox.append(row);
    }
    $('cloud-conflicts').hidden=!conflict;
    $('cloud-conflict-text').textContent=conflict?conflict.map(c=>c.label).slice(0,10).join('; ')+(conflict.length>10?' e outros.':''):'';
    $('cloud-use-local').disabled=busy;
    $('cloud-use-remote').disabled=busy;
    try{$('cloud-backup').hidden=!localStorage.getItem(backupKey);$('cloud-conflict-backup').hidden=!localStorage.getItem(conflictBackupKey);}catch{$('cloud-backup').hidden=true;$('cloud-conflict-backup').hidden=true;}
  }
  function backupLocal(state,key=backupKey){
    const plain=core.clean(state);plain.updatedAt=new Date().toISOString();
    const json=JSON.stringify({data:plain,at:plain.updatedAt});
    localStorage.setItem(key,json);
    if(localStorage.getItem(key)!==json)throw Error('Não foi possível guardar backup neste aparelho. Exporte o backup antes de continuar.');
  }
  function downloadBackup(key=backupKey){
    try{
      const previous=JSON.parse(localStorage.getItem(key));
      if(!core.valid(previous?.data))throw Error();
      const url=URL.createObjectURL(new Blob([JSON.stringify(previous.data,null,2)],{type:'application/json'}));
      const a=document.createElement('a');a.href=url;a.download=key===backupKey?'buenos-aires-antes-da-nuvem.json':'buenos-aires-antes-do-conflito.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1500);
    }catch{adapter.notify('Cópia anterior indisponível.');}
  }
  function errorMessage(err){
    if(!navigator.onLine||err?.code==='unavailable')return 'Sem conexão · alterações salvas localmente';
    if(err?.code==='permission-denied')return 'Acesso negado · confira conta e autorização';
    if(err?.code==='auth/popup-closed-by-user')return 'Login cancelado · dados locais mantidos';
    if(err?.code==='auth/unauthorized-domain')return 'Domínio ainda não autorizado no Firebase';
    if(err?.code==='auth/popup-blocked')return 'Pop-up bloqueado · abra no Chrome e permita pop-ups';
    return 'Nuvem indisponível · dados locais mantidos';
  }
  function ref(id=tripId){return api.store.doc(db,'familyTrips',id);}
  async function loadSDK(){
    if(!configured)throw Error('Firebase ainda não foi configurado.');
    if(api)return;
    if(loading)return loading;
    loading=(async()=>{
      const [app,authAPI,store]=await Promise.all([import(baseURL+'firebase-app.js'),import(baseURL+'firebase-auth.js'),import(baseURL+'firebase-firestore.js')]);
      const firebaseApp=app.initializeApp(config);
      api={auth:authAPI,store};
      auth=authAPI.getAuth(firebaseApp);
      db=store.getFirestore(firebaseApp);
      authAPI.onAuthStateChanged(auth,next=>{
        const previous=user;user=next;
        if(!next){stopListening();tripId=null;memberList=[];conflict=null;status('Dados apenas neste aparelho');return;}
        const meta=getMeta();
        if(!tripId&&meta?.uid===next.uid&&typeof meta.tripId==='string'&&core.valid(meta.base)){
          tripId=meta.tripId;status('Conectando à nuvem…');listen();schedule(50);
        }else if(!tripId)status('Conta conectada · escolha a base');
        else if(previous?.uid&&previous.uid!==next.uid){stopListening();tripId=null;memberList=[];conflict=null;status('Conta alterada · vincule a base explicitamente');}
        render();
      });
    })();
    try{await loading;}catch(err){api=null;throw err;}finally{loading=null;}
  }
  function stopListening(){unsubscribe?.();unsubscribe=null;clearTimeout(timer);timer=null;}
  function listen(){
    stopListening();
    if(!sameLink())return;
    unsubscribe=api.store.onSnapshot(ref(),snapshot=>{
      if(!snapshot.exists()||snapshot.metadata.fromCache)return;
      memberList=snapshot.data().members||[];render();
      if(!busy&&!conflict)schedule(300);
    },err=>status(errorMessage(err)));
  }
  function schedule(delay=800){
    if(!sameLink()||busy||conflict)return;
    clearTimeout(timer);timer=setTimeout(()=>syncNow(),delay);
  }
  function applyResult(result,captured,id,uid){
    // Alterações efetuadas durante a transação continuam locais e serão enviadas
    // na próxima rodada; o checkpoint é exatamente o estado confirmado no servidor.
    const current=core.clean(adapter.get());
    const next=core.equal(current,captured)?result.state:core.merge(captured,current,result.state,'local').state;
    const metadata={tripId:id,uid,revision:result.revision,base:core.clean(result.state),lastSync:new Date().toISOString()};
    const prior=getMeta();
    if(!prior||prior.tripId!==id||prior.uid!==uid||prior.revision!==result.revision||!core.equal(current,next))adapter.apply(next,metadata);
    memberList=result.members||memberList;
    return !core.equal(core.clean(next),core.clean(result.state));
  }
  async function connect(id){
    if(busy||tripId||!user)return;
    if(!/^[A-Za-z0-9_-]{8,128}$/.test(id)){adapter.notify('Código de viagem inválido.');return;}
    busy=true;status('Consultando a base…');
    let more=false;
    try{
      const uid=user.uid,captured=core.clean(adapter.get());
      if(!core.valid(captured))throw Error('Dados locais incompatíveis.');
      const docRef=ref(id),snapshot=await api.store.getDocFromServer(docRef);
      if(!snapshot.exists()&&id!==uid)throw Error('Viagem não encontrada.');
      if(!snapshot.exists()){
        if(!confirm('Criar a base na nuvem com TODOS os dados atuais deste aparelho? Faça isso primeiro no celular que contém as despesas.')){status('Vinculação cancelada · dados locais mantidos');return;}
      }else{
        core.unpack(snapshot.data());
        if(!confirm('Receber o roteiro e orçamento da nuvem neste aparelho? Despesas locais com IDs diferentes serão incorporadas. Uma cópia de segurança dos dados atuais será guardada antes.')){status('Vinculação cancelada · dados locais mantidos');return;}
      }
      backupLocal(adapter.get());
      const existed=snapshot.exists();
      const result=await api.store.runTransaction(db,async tx=>{
        const fresh=await tx.get(docRef);
        if(fresh.exists()!==existed)throw Error('A base mudou. Tente vincular novamente.');
        if(!fresh.exists()){
          tx.set(docRef,{schema:1,revision:1,payload:core.pack(captured),members:[]});
          return {state:captured,revision:1,members:[]};
        }
        const record=fresh.data(),remote=core.unpack(record),merged=core.firstJoin(captured,remote);
        if(core.equal(merged,remote))return {state:remote,revision:record.revision,members:record.members};
        tx.update(docRef,{payload:core.pack(merged),revision:record.revision+1});
        return {state:merged,revision:record.revision+1,members:record.members};
      });
      if(user?.uid!==uid)throw Error('Conta mudou durante a vinculação.');
      tripId=id;more=applyResult(result,captured,id,uid);conflict=null;
      status('Sincronizado · '+new Date().toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'}));listen();
      adapter.notify('Dados vinculados à nuvem.');
    }catch(err){console.warn('Vinculação:',err?.code||err.message);status(errorMessage(err));}
    finally{busy=false;render();if(more)schedule(100);}
  }
  async function syncNow(preference=null){
    if(busy||!sameLink())return;
    if(conflict&&!preference)return;
    if(!navigator.onLine){status('Sem conexão · alterações salvas localmente');return;}
    // Não substitua o painel enquanto um formulário ou anotação está sendo editado.
    if(adapter.editing()){schedule(1200);return;}
    busy=true;status('Sincronizando…');
    let more=false;
    try{
      const id=tripId,uid=user.uid,meta=getMeta(),captured=core.clean(adapter.get()),base=meta.base;
      const result=await api.store.runTransaction(db,async tx=>{
        const snapshot=await tx.get(ref(id));
        if(!snapshot.exists())throw Error('Base na nuvem não encontrada.');
        const record=snapshot.data(),remote=core.unpack(record);
        if(record.revision<meta.revision)throw Error('Revisão remota anterior à local; sincronização suspensa.');
        const merged=core.merge(base,captured,remote,preference);
        if(merged.conflicts.length&&!preference)return {conflicts:merged.conflicts,members:record.members};
        if(core.equal(merged.state,remote))return {state:remote,revision:record.revision,members:record.members};
        tx.update(ref(id),{revision:record.revision+1,payload:core.pack(merged.state)});
        return {state:merged.state,revision:record.revision+1,members:record.members};
      });
      if(!sameLink()||tripId!==id||user.uid!==uid)return;
      if(result.conflicts){
        conflict=result.conflicts;memberList=result.members||[];
        status('Conflito de edição · escolha qual versão manter em Ajustes');
        return;
      }
      conflict=null;more=applyResult(result,captured,id,uid);
      status('Sincronizado · '+new Date().toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'}));
    }catch(err){console.warn('Sincronização:',err?.code||err.message);status(errorMessage(err));}
    finally{busy=false;render();if(more)schedule(150);}
  }
  async function resolve(preference){
    if(!conflict)return;
    try{backupLocal(adapter.get(),conflictBackupKey);}catch(err){adapter.notify(err.message);return;}
    if(!confirm('Aplicar sua escolha somente aos itens em conflito? Uma cópia dos dados locais será mantida neste aparelho.'))return;
    await syncNow(preference);
  }
  async function modifyMember(email,add){
    if(!sameLink()||user.uid!==tripId||busy)return;
    email=String(email).trim().toLowerCase();
    if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)){adapter.notify('Informe o e-mail da conta Google.');return;}
    if(!confirm(add?'Autorizar este integrante a ler e editar roteiro, gastos e orçamento?':'Revogar o acesso desta conta à nuvem? As cópias que já estão no aparelho podem permanecer.'))return;
    busy=true;render();
    try{
      memberList=await api.store.runTransaction(db,async tx=>{
        const snapshot=await tx.get(ref());
        if(!snapshot.exists())throw Error('Base não encontrada.');
        const current=snapshot.data().members||[];
        const next=add?[...new Set([...current,email])]:current.filter(x=>x!==email);
        if(next.length>10)throw Error('Limite de integrantes atingido.');
        tx.update(ref(),{members:next});return next;
      });
      $('cloud-member-email').value='';adapter.notify(add?'Integrante autorizado. Compartilhe o código da viagem.':'Acesso revogado.');
    }catch(err){adapter.notify(errorMessage(err));}
    finally{busy=false;render();}
  }
  function disconnect(){
    if(busy||(!tripId&&!getMeta()))return;
    if(!confirm('Desvincular este aparelho? Os dados permanecem aqui, mas param de sincronizar.'))return;
    stopListening();tripId=null;conflict=null;memberList=[];adapter.detach();status('Dados apenas neste aparelho');
  }
  async function logout(){
    if(busy)return;
    if(!confirm('Sair da conta Google? Os dados permanecerão armazenados neste aparelho.'))return;
    stopListening();tripId=null;conflict=null;memberList=[];
    try{await api.auth.signOut(auth);status('Dados apenas neste aparelho');}
    catch(err){status(errorMessage(err));}
  }
  async function login(){
    if(busy||!configured)return;
    busy=true;status('Abrindo login…');
    try{
      await loadSDK();
      const provider=new api.auth.GoogleAuthProvider();provider.setCustomParameters({prompt:'select_account'});
      await api.auth.signInWithPopup(auth,provider);
      if(!tripId)status('Conta conectada · escolha a base');
    }catch(err){status(errorMessage(err));}
    finally{busy=false;render();if(tripId)schedule(150);}
  }
  function start(dataAdapter){
    if(started)return;started=true;adapter=dataAdapter;
    $('cloud-login').addEventListener('click',login);
    $('cloud-logout').addEventListener('click',logout);
    $('cloud-connect').addEventListener('click',()=>connect(user?.uid||''));
    $('cloud-join').addEventListener('click',()=>{const code=prompt('Código da viagem compartilhada:');if(code)connect(code.trim());});
    $('cloud-now').addEventListener('click',()=>syncNow());
    $('cloud-disconnect').addEventListener('click',disconnect);
    $('cloud-use-local').addEventListener('click',()=>resolve('local'));
    $('cloud-use-remote').addEventListener('click',()=>resolve('remote'));
    $('cloud-backup').addEventListener('click',()=>downloadBackup());
    $('cloud-conflict-backup').addEventListener('click',()=>downloadBackup(conflictBackupKey));
    $('cloud-copy').addEventListener('click',async()=>{try{await navigator.clipboard.writeText(tripId);adapter.notify('Código copiado.');}catch{prompt('Copie o código:',tripId);}});
    $('cloud-add-member').addEventListener('click',()=>modifyMember($('cloud-member-email').value,true));
    window.addEventListener('online',()=>{if(!api&&configured)loadSDK().catch(err=>status(errorMessage(err)));else schedule(100);});
    window.addEventListener('offline',()=>{if(tripId)status('Sem conexão · alterações salvas localmente');});
    document.addEventListener('visibilitychange',()=>{if(!document.hidden){if(!api&&configured)loadSDK().catch(err=>status(errorMessage(err)));else schedule(300);}});
    // Uma nova tentativa periódica recupera falhas temporárias e formulários
    // encerrados sem rede. O listener remoto normalmente dispara antes disso.
    setInterval(()=>{if(!document.hidden&&sameLink()&&navigator.onLine&&!busy&&!conflict)schedule(200);},30000);
    if(configured){status('Conectando…');loadSDK().catch(err=>status(errorMessage(err)));}
    else status('Nuvem ainda não configurada · dados locais preservados');
  }
  window.BACloud={start,changed:()=>{if(sameLink()&&!conflict){status(navigator.onLine?'Alterações pendentes de sincronização':'Sem conexão · alterações salvas localmente');schedule();}},attached:()=>!!getMeta(),active:()=>!!tripId};
})();
