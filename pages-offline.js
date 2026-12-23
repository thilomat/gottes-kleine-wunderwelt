/* The Pages app downloads an entire, versioned set of assets, then verifies it. */
(() => {
  'use strict';
  const panel=document.querySelector('#offlinePanel');
  const label=document.querySelector('#offlineLabel');
  const message=document.querySelector('#offlineMessage');
  const progress=document.querySelector('#offlineProgress');
  const retry=document.querySelector('#offlineRetry');
  const refresh=document.querySelector('#offlineRefresh');
  const total=globalThis.WUNDER_PAGES_ASSETS.length;
  let registration, connecting=false, checkTimer, reloadAfterUpdate=false, hasReady=false, reportedVersion='';
  function render(state,title,detail,done) {
    panel.dataset.state=state;
    label.textContent=title; message.textContent=detail;
    progress.hidden=state!=='loading';
    if(state==='loading'){progress.max=total;if(Number.isFinite(done))progress.value=done;else progress.removeAttribute('value')}
    retry.hidden=state!=='error';
    if(state==='ready'){hasReady=true;clearTimeout(checkTimer)}
  }
  function check(worker=navigator.serviceWorker.controller || registration?.active) {
    if(!worker)return;
    const channel=new MessageChannel();
    const timeout=setTimeout(()=>{channel.port1.close();if(!hasReady)render('error','Offline-Speicher prüfen','Der Speicher konnte noch nicht überprüft werden. Versuche es bei bestehender Internetverbindung erneut.')},12000);
    channel.port1.onmessage=({data})=>{
      clearTimeout(timeout);channel.port1.close();
      if(data?.type!=='WUNDER_OFFLINE_STATUS')return;
      if(data.ready) {
        reportedVersion=data.revision;
        const updated=!!registration?.waiting;
        render('ready','Offline bereit','Alle Geschichten, Bilder und Spiele sind auf diesem Gerät gespeichert. Du kannst sie ohne Internet öffnen.'+(updated?' Eine neue Version ist verfügbar.':''));
        refresh.hidden=!updated;
      } else {
        hasReady=false;
        render('error','Offline noch nicht bereit','Einige Dateien fehlen im Speicher. Stelle eine Internetverbindung her und tippe auf „Erneut versuchen“.');
      }
    };
    worker.postMessage({type:'WUNDER_CHECK_OFFLINE'},[channel.port2]);
  }
  function watch(worker) {
    if(!worker)return;
    const update=()=>{
      if(worker.state==='redundant' && !hasReady)render('error','Offline noch nicht bereit','Der Download wurde unterbrochen. Bleibe online und starte ihn erneut.');
      if(worker.state==='installed'){
        if(navigator.serviceWorker.controller){refresh.hidden=false;if(hasReady)render('ready','Offline bereit','Deine bisherige Version bleibt offline verfügbar. Das Update steht bereit.')}
        else render('loading','Offline-Speicher wird geprüft','Die Dateien sind heruntergeladen. Ich prüfe sie noch.',total);
      }
      if(worker.state==='activated')check(worker);
    };
    worker.addEventListener('statechange',update);
    update();
  }
  async function prepare(force=false) {
    if(connecting)return;
    connecting=true;clearTimeout(checkTimer);
    if(!hasReady)render('loading','Offline wird vorbereitet …','Bitte bleibe für den ersten Download online. Du kannst schon Geschichten anschauen.');
    try{
      registration=await navigator.serviceWorker.register('./sw.js',{scope:'./',updateViaCache:'none'});
      registration.addEventListener('updatefound',()=>watch(registration.installing));
      watch(registration.installing);watch(registration.waiting);
      if(registration.active)check(registration.active);
      if(registration.waiting){refresh.hidden=false}
      if(force && registration.active){
        registration.active.postMessage({type:'WUNDER_REPAIR_OFFLINE'});
      }
      // A hanging install may occur when Safari moves the app to the background.
      checkTimer=setTimeout(()=>{if(!hasReady)render('error','Offline-Download noch nicht fertig','Öffne die App mit Internetverbindung und tippe auf „Erneut versuchen“.')},120000);
      if(navigator.onLine)registration.update().catch(()=>{});
    }catch{
      if(!hasReady)render('error','Offline noch nicht bereit','Der Offline-Speicher kann gerade nicht eingerichtet werden. Öffne die HTTPS-Seite in Safari und versuche es erneut.');
    }finally{connecting=false}
  }
  retry.addEventListener('click',()=>prepare(true));
  refresh.addEventListener('click',()=>{
    if(registration?.waiting) {
      reloadAfterUpdate=true;refresh.hidden=true;
      registration.waiting.postMessage({type:'WUNDER_ACTIVATE_UPDATE'});
    } else location.reload();
  });
  if(!('serviceWorker' in navigator) || !window.isSecureContext){
    render('error','Offline hier nicht verfügbar','Öffne die Website per HTTPS in Safari oder einem aktuellen Browser.');
    retry.hidden=true;return;
  }
  navigator.serviceWorker.addEventListener('message',({data})=>{
    if(data?.type==='WUNDER_OFFLINE_PROGRESS' && !hasReady){
      render('loading','Offline-Dateien werden gespeichert · '+data.done+' / '+data.total,'Bitte lasse die App geöffnet, bis alle Inhalte offline bereit sind.',data.done);
    }
    if(data?.type==='WUNDER_OFFLINE_REPAIRED')check();
    if(data?.type==='WUNDER_OFFLINE_ERROR'&&!hasReady)render('error','Offline-Download unterbrochen','Bitte stelle eine Internetverbindung her und versuche es erneut.');
  });
  navigator.serviceWorker.addEventListener('controllerchange',()=>{
    if(reloadAfterUpdate){location.reload();return}
    check();
  });
  window.addEventListener('online',()=>{if(!hasReady)prepare(true);else check()});
  window.addEventListener('pageshow',()=>{if(registration?.active)check()});
  document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible' && registration?.active)check()});
  prepare();
})();
