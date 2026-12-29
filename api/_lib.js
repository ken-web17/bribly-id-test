// 連携サービス用の「通行証」。Bribly ID の鍵で署名するので、サービス側に Firebase は要らない
const admin=require('firebase-admin'),crypto=require('crypto');
const sa=()=>JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT);
const init=()=>{if(!admin.apps.length)admin.initializeApp({credential:admin.credential.cert(sa())})};
const b64=x=>Buffer.from(x).toString('base64url');
const head=b64(JSON.stringify({alg:'RS256',typ:'bribly-pass'}));
const sign=p=>{const d=head+'.'+b64(JSON.stringify(p));return d+'.'+crypto.sign('RSA-SHA256',Buffer.from(d),sa().private_key).toString('base64url')};
const read=t=>{const [h,p,s]=String(t||'').split('.');
  if(h!==head||!s||!crypto.verify('RSA-SHA256',Buffer.from(h+'.'+p),crypto.createPublicKey(sa().private_key),Buffer.from(s,'base64url')))return null;
  const x=JSON.parse(Buffer.from(p,'base64url'));return x.exp>Date.now()?x:null};
// ログインした本人の情報(停止・削除・パスワード再設定をした場合は null)
const profile=async uid=>{const db=admin.firestore(),m=await db.doc('authmap/'+uid).get(),pid=m.exists?m.data().pid:uid,u=(await db.doc('users/'+pid).get()).data();
  return u&&!u.banned&&(u.authUid||pid)===uid?{pid,sid:u.sid,last:u.last,first:u.first,name:(u.last+' '+u.first).trim(),verified:u.verified!==false}:null};
module.exports={admin,init,sign,read,profile};
