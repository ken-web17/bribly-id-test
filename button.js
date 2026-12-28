/* Bribly ID の共通ボタン: <bribly-button>Bribly IDでログイン</bribly-button>  どのサービスでも同じ見た目 */
(function(){
  const l=document.createElement('link');l.rel='stylesheet';l.href='https://fonts.googleapis.com/css2?family=Noto+Sans+JP:wght@400&display=swap';document.head.append(l);
  customElements.define('bribly-button',class extends HTMLElement{
    constructor(){super();this.attachShadow({mode:'open'}).innerHTML=`<style>
:host{display:block;width:100%;max-width:340px;margin:12px auto}
button{position:relative;width:100%;height:52px;padding:0 0 0 14%;border:1px solid #000;border-radius:999px;background:#000;color:#fff;font:400 17px/1 'Noto Sans JP','Hiragino Sans','Yu Gothic',sans-serif;cursor:pointer}
button:focus-visible{outline:2px solid #888;outline-offset:3px}
svg{position:absolute;left:18%;top:50%;width:28px;height:22px;transform:translate(-50%,-50%)}
@media(prefers-color-scheme:dark){button{border-color:#444}}
</style><button type="button"><svg viewBox="0 0 60 46" aria-hidden="true" fill="#fff"><path d="M1 6C10 0 21 0 29.4 6V45C21 40 10 40 1 44ZM30.6 6C39 0 50 0 59 6V44C50 40 39 40 30.6 45Z"/></svg><slot></slot></button>`}
  });
})();
