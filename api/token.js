const admin=require('firebase-admin'),services=require('../services');
module.exports=async(req,res)=>{
  if(req.method!=='POST')return res.status(405).end();
  // IDのページ自身からの依頼だけ受ける
  let host='';try{host=new URL(req.headers.origin).host}catch(e){}
  if(host!==req.headers.host)return res.status(403).json({error:'origin'});
  try{
    if(!admin.apps.length)admin.initializeApp({credential:admin.credential.cert(JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT))});
    const {idToken,back}=req.body||{};
    if(!services.some(s=>String(back).startsWith(s.url)))return res.status(400).json({error:'back'});
    const d=await admin.auth().verifyIdToken(idToken,true),db=admin.firestore();
    const m=await db.doc('authmap/'+d.uid).get(),u=await db.doc('users/'+(m.exists?m.data().pid:d.uid)).get();
    if(!u.exists||u.data().banned)return res.status(403).json({error:'user'});
    res.json({token:await admin.auth().createCustomToken(d.uid)});
  }catch(e){console.error(e.message);res.status(500).json({error:'server'})}
};
