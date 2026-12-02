'use strict';
(() => {
 const button = document.getElementById('pwa-install');
 const standalone = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
 let promptEvent;
 const ios = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
 if (!standalone() && ios) button.hidden = false;
 window.addEventListener('beforeinstallprompt', e => {e.preventDefault(); promptEvent=e; if(!standalone()) button.hidden=false;});
 window.addEventListener('appinstalled', () => {promptEvent=null;button.hidden=true;});
 button.addEventListener('click', async () => {
   if(promptEvent){const p=promptEvent;promptEvent=null;try{await p.prompt();await p.userChoice;}catch{}button.hidden=true;}
   else if(ios) alert('In Safari, tap Share, then Add to Home Screen. Open Buddy from its new icon.');
 });
 if (!('serviceWorker' in navigator)) return;
 let requested=false, notice;
 function offer(reg){
   if(!reg.waiting || !navigator.serviceWorker.controller || notice) return;
   notice=document.createElement('section');notice.className='pwa-update';notice.setAttribute('role','status');
   const text=document.createElement('div');text.textContent='A new Buddy is ready. Update after saving your work.';
   const later=document.createElement('button');later.textContent='Later';
   const update=document.createElement('button');update.textContent='Update now';update.className='primary';
   later.onclick=()=>{notice.remove();notice=null;};
   update.onclick=()=>{if(document.querySelector('dialog[open]')){alert('Finish or close your current activity before updating.');return;}if(!confirm('Save any unfinished work in all Buddy windows before updating. Reload now?'))return;if(!reg.waiting){notice.remove();notice=null;return;}requested=true;update.disabled=true;reg.waiting.postMessage({type:'BUDDY_ACTIVATE_UPDATE'});};
   notice.append(text,later,update);document.body.append(notice);
 }
 navigator.serviceWorker.addEventListener('controllerchange',()=>{if(requested) location.reload();});
 navigator.serviceWorker.register('./sw.js',{scope:'./',updateViaCache:'none'}).then(reg=>{
   offer(reg);reg.addEventListener('updatefound',()=>{const worker=reg.installing;worker?.addEventListener('statechange',()=>{if(worker.state==='installed')offer(reg);});});
   document.addEventListener('visibilitychange',()=>{if(!document.hidden){reg.update().catch(()=>{});offer(reg);}});
 }).catch(err=>console.warn('Buddy PWA registration failed:',err.message));
})();
