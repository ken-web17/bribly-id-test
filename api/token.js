const {admin,init,sign,profile}=require('./_lib'),services=require('../services');
module.exports=async(req,res)=>{
  if(req.method!=='POST')return res.status(405).end();
  // IDのページ自身からの依頼だけ受ける
  let host='';try{host=new URL(req.headers.origin).host}catch(e){}
  if(host!==req.headers.host)return res.status(403).json({error:'origin'});
  try{
    init();
    const {idToken,back}=req.body||{};
    const s=services.find(s=>String(back).startsWith(s.url));
    if(!s)return res.status(400).json({error:'back'});
    const d=await admin.auth().verifyIdToken(idToken,true),db=admin.firestore();
    const m=await db.doc('authmap/'+d.uid).get(),u=await db.doc('users/'+(m.exists?m.data().pid:d.uid)).get();
    if(!u.exists||u.data().banned)return res.status(403).json({error:'user'});
    // データベースに入れる鍵は、Bribly の仲間(firebase:true)だけ。ほかのサービスには通行証だけを渡す
    if(s.firebase)return res.json({token:await admin.auth().createCustomToken(d.uid)});
    const me=await profile(d.uid);if(!me)return res.status(403).json({error:'user'});
    res.json({token:sign({aud:s.id,uid:d.uid,iat:Date.now(),exp:Date.now()+30*864e5})});
  }catch(e){console.error(e.message);res.status(500).json({error:'server'})}
};
