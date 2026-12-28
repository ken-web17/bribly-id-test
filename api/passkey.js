// パスキー(指紋・顔でログイン)。passkeys / pkchallenges は、ルールに無いので、このサーバーだけが読み書きできる
const admin=require('firebase-admin'),W=require('@simplewebauthn/server');
module.exports=async(req,res)=>{
  if(req.method!=='POST')return res.status(405).end();
  const host=req.headers.host,origin='https://'+host;
  if(req.headers.origin!==origin)return res.status(403).json({error:'origin'});
  const fail=(c,e)=>res.status(c).json({error:e});
  try{
    if(!admin.apps.length)admin.initializeApp({credential:admin.credential.cert(JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT))});
    const db=admin.firestore(),{action,idToken,response,cid}=req.body||{};
    const profile=async uid=>{const m=await db.doc('authmap/'+uid).get(),pid=m.exists?m.data().pid:uid,s=await db.doc('users/'+pid).get(),u=s.data();
      return u&&!u.banned&&(u.authUid||pid)===uid?{pid,u}:null};
    const keep=async d=>(await db.collection('pkchallenges').add({...d,exp:Date.now()+3e5})).id;
    const take=async()=>{const r=db.doc('pkchallenges/'+String(cid).replace(/\//g,''));
      return db.runTransaction(async t=>{const s=await t.get(r);if(!s.exists)return null;t.delete(r);return s.data().exp>Date.now()?s.data():null})};
    if(action==='loginOptions'){
      const options=await W.generateAuthenticationOptions({rpID:host,userVerification:'required'});
      return res.json({options,cid:await keep({c:options.challenge,type:'login'})});
    }
    if(action==='login'){
      const ch=await take();if(!ch||ch.type!=='login')return fail(400,'expired');
      const ref=db.doc('passkeys/'+String(response.id).replace(/\//g,'')),s=await ref.get();if(!s.exists)return fail(400,'unknown');
      const k=s.data();
      const v=await W.verifyAuthenticationResponse({response,expectedChallenge:ch.c,expectedOrigin:origin,expectedRPID:host,requireUserVerification:true,
        credential:{id:s.id,publicKey:Buffer.from(k.publicKey,'base64'),counter:k.counter,transports:k.transports}});
      // パスワード再設定をすると authUid が変わるので、古いパスキーは使えなくなる
      if(!v.verified||!await profile(k.uid))return fail(403,'denied');
      await ref.update({counter:v.authenticationInfo.newCounter,usedAt:Date.now()});
      return res.json({token:await admin.auth().createCustomToken(k.uid)});
    }
    // ここから下は、ログイン中の本人だけ
    const d=await admin.auth().verifyIdToken(idToken,true),me=await profile(d.uid);if(!me)return fail(403,'denied');
    const mine=(await db.collection('passkeys').where('uid','==',d.uid).get()).docs;
    if(action==='status')return res.json({count:mine.length});
    if(action==='remove'){await Promise.all(mine.map(x=>x.ref.delete()));return res.json({count:0})}
    // 作成は、ログインしてから10分以内だけ(放置された画面から追加されないように)
    if(Date.now()/1000-d.auth_time>600)return fail(401,'relogin');
    if(action==='regOptions'){
      const options=await W.generateRegistrationOptions({rpName:'Bribly ID',rpID:host,userName:me.u.sid,userDisplayName:me.u.last+' '+me.u.first,
        userID:new TextEncoder().encode(me.pid),excludeCredentials:mine.map(x=>({id:x.id,transports:x.data().transports})),
        authenticatorSelection:{residentKey:'required',userVerification:'required'}});
      return res.json({options,cid:await keep({c:options.challenge,type:'reg',uid:d.uid})});
    }
    if(action==='register'){
      const ch=await take();if(!ch||ch.type!=='reg'||ch.uid!==d.uid)return fail(400,'expired');
      const v=await W.verifyRegistrationResponse({response,expectedChallenge:ch.c,expectedOrigin:origin,expectedRPID:host,requireUserVerification:true});
      if(!v.verified)return fail(400,'verify');
      const c=v.registrationInfo.credential;
      await db.doc('passkeys/'+c.id).create({uid:d.uid,pid:me.pid,publicKey:Buffer.from(c.publicKey).toString('base64'),counter:c.counter,transports:c.transports||[],createdAt:Date.now()});
      return res.json({ok:true});
    }
    fail(400,'action');
  }catch(e){console.error(e.message);fail(500,'server')}
};
