// 連携サービスの一覧。戻り先は、ここの url(最後は /)で始まるものだけ許可します。
// firebase:true は Bribly 本体の仲間だけ。ほかのサービスには付けないでください。
(function(l){if(typeof module!=='undefined')module.exports=l;else window.SERVICES=l})([
  {id:'sample',firebase:true,name:'Bribly・サンプル(テスト)',url:'https://hayaken-viewer-test.vercel.app/'}
]);
