/* Bribly ID の共通ボタン: <bribly-button>Bribly IDでログイン</bribly-button>  どのサービスでも同じ見た目 */
(function(){
  const l=document.createElement('link');l.rel='stylesheet';l.href='https://fonts.googleapis.com/css2?family=Noto+Sans+JP:wght@700&display=swap';document.head.append(l);
  customElements.define('bribly-button',class extends HTMLElement{
    constructor(){super();this.attachShadow({mode:'open'}).innerHTML=`<style>
:host{display:block;width:100%;max-width:340px;margin:12px auto}
button{position:relative;width:100%;height:52px;padding:0 0 0 14%;border:1px solid #000;border-radius:999px;background:#000;color:#fff;font:700 17px/1 'Noto Sans JP','Hiragino Sans','Yu Gothic',sans-serif;cursor:pointer}
button:focus-visible{outline:2px solid #888;outline-offset:3px}
svg{position:absolute;left:18%;top:50%;width:32px;height:32px;transform:translate(-50%,-50%)}
@media(prefers-color-scheme:dark){button{border-color:#444}}
</style><button type="button"><svg viewBox="6 6 28 28" aria-hidden="true" fill="#fff"><path d="M8 12c4-2 8-2 12 1v16c-4-3-8-3-12-1zM32 12c-4-2-8-2-12 1v16c4-3 8-3 12-1z"/></svg><slot></slot></button>`}
  });
})();
