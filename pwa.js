(()=>{
  let installPrompt=null;
  const addInstallButton=()=>{
    if(document.getElementById('mirzaInstallBtn'))return;
    const host=document.querySelector('.head-actions')||document.querySelector('.admin-top>div');
    if(!host)return;
    const b=document.createElement('button');b.id='mirzaInstallBtn';b.type='button';b.className='mirza-install-btn';b.textContent='INSTALL APP';b.hidden=true;
    b.addEventListener('click',async()=>{
      if(installPrompt){installPrompt.prompt();const choice=await installPrompt.userChoice;if(choice?.outcome==='accepted')b.hidden=true;installPrompt=null;return;}
      const isIOS=/iphone|ipad|ipod/i.test(navigator.userAgent);
      alert(isIOS?'To install MIRZA CLOTHS: tap Share, then “Add to Home Screen”.':'Open your browser menu and choose “Install app” or “Add to Home screen”.');
    });host.appendChild(b);
  };
  if('serviceWorker' in navigator && (location.protocol==='https:'||location.hostname==='localhost')){
    window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(err=>console.warn('PWA service worker registration failed',err)));
  }
  window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();installPrompt=e;addInstallButton();const b=document.getElementById('mirzaInstallBtn');if(b)b.hidden=false;});
  window.addEventListener('appinstalled',()=>{const b=document.getElementById('mirzaInstallBtn');if(b)b.hidden=true;installPrompt=null;});
  document.addEventListener('DOMContentLoaded',()=>{addInstallButton();const b=document.getElementById('mirzaInstallBtn');const standalone=window.matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;if(b)b.hidden=standalone;});
})();