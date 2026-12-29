/* Bribly ID 連携部品(Firebase 不要)
   Bribly.start({ name, sub, color, requireVerified, onLogin(user) })  /  Bribly.signOut()  /  Bribly.token */
(function(){
  'use strict';
  const ID=document.currentScript.src.replace(/[^/]*$/,''),KEY='bribly_pass',B={user:null,token:null};
  window.Bribly=B;
  const s=document.createElement('script');s.src=ID+'button.js';document.head.append(s);
  let opt={},box=null,shown=false;
  const store=f=>{try{return f()}catch(e){return null}};
  function screen(text,label,act){
    if(!box){box=document.createElement('div');box.id='bribly-login';document.body.append(box)}
    // Bribly のログイン画面と同じ形(背景の色・ロゴ・名前・読み方だけ、サービスごとに変えられる)
    const o = opt, c = /^#[0-9a-fA-F]{6}$/.test(o.color || '') ? o.color : '#1d4ed8';
    box.innerHTML = '<style>#bribly-login{position:fixed;inset:0;z-index:2147483000;display:flex;align-items:center;justify-content:center;padding:20px;background:' + c + ';font-family:system-ui,"Hiragino Sans","Yu Gothic",sans-serif;color:#0f172a}'
      + '#bribly-login .bx{background:#fff;border-radius:20px;padding:30px 24px;width:100%;max-width:430px;box-shadow:0 24px 60px #0005}#bribly-login .br{display:flex;align-items:center;gap:10px;font-size:30px;font-weight:800}#bribly-login .kn{font-size:12px;color:#64748b;margin:0 0 14px 54px}#bribly-login p.ms{font-size:14px;margin:12px 0}</style>'
      + '<div class="bx"><div class="br"><svg width="44" height="44" viewBox="0 0 40 40" style="flex:none"><rect width="40" height="40" rx="10" fill="' + c + '"/><path d="M8 12c4-2 8-2 12 1v16c-4-3-8-3-12-1zM32 12c-4-2-8-2-12 1v16c4-3 8-3 12-1z" fill="#fff"/></svg><span></span></div><p class="kn"></p><p class="ms"></p><bribly-button></bribly-button></div>';
    box.querySelector('.br span').textContent = o.name || 'Bribly ID';
    box.querySelector('.kn').textContent = o.sub || '';
    box.querySelector('p.ms').textContent = text;
    box.querySelector('bribly-button').textContent = label;
    box.querySelector('bribly-button').onclick = act;
    box.style.display='flex';
  }
  function go(){
    const st=crypto.getRandomValues(new Uint32Array(4)).join('-');
    sessionStorage.setItem('bribly_state',st);
    location.href=ID+'?'+new URLSearchParams({back:location.href.split('#')[0],state:st});
  }
  const login=()=>screen('ログインしてください','Bribly IDでログイン',go);
  const clear=()=>{store(()=>localStorage.removeItem(KEY));B.user=B.token=null};
  B.signOut=()=>{clear();location.reload()};
  async function check(){
    if(!B.token)return login();
    let r,j;
    try{r=await fetch(ID+'api/session',{method:'POST',body:JSON.stringify({token:B.token})});j=await r.json()}catch(e){r=null}
    if(r&&r.status===401){clear();if(shown)return location.reload();return login()}
    if(!r||!r.ok){if(!shown)screen('確認できませんでした。通信を確認してください。','もう一度試す',check);return}
    B.user=j.user;
    if(opt.requireVerified&&!j.user.verified){if(shown)return location.reload();return screen('本人確認が済んだ人だけが使えます。','Bribly IDを管理',()=>location.href=ID)}
    if(box)box.style.display='none';
    if(!shown){shown=true;if(opt.onLogin)opt.onLogin(j.user)}
  }
  B.start=o=>{
    opt=o||{};
    const h=new URLSearchParams(location.hash.slice(1)),t=h.get('bribly_token');
    if(t){history.replaceState(null,'',location.pathname+location.search);
      if(h.get('state')===sessionStorage.getItem('bribly_state')){sessionStorage.removeItem('bribly_state');store(()=>localStorage.setItem(KEY,t));B.token=t}}
    B.token=B.token||store(()=>localStorage.getItem(KEY));
    setInterval(()=>{if(shown)check()},60000);
    document.addEventListener('visibilitychange',()=>{if(!document.hidden&&shown)check()});
    return check();
  };
})();
