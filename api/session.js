// 通行証が今も有効かを確認して、利用者の情報を返す
const {admin,init,read,profile}=require('./_lib'),services=require('../services');
module.exports=async(req,res)=>{
  const o=req.headers.origin;
  if(o){
    if(!services.some(s=>new URL(s.url).origin===o))return res.status(403).json({error:'origin'});
    res.setHeader('Access-Control-Allow-Origin',o);res.setHeader('Vary','Origin');
  }
  if(req.method!=='POST')return res.status(405).end();
  try{
    init();
    const body=typeof req.body==='string'?JSON.parse(req.body):req.body||{},p=read(body.token);
    const s=p&&services.find(s=>s.id===p.aud);
    if(!s||(o&&new URL(s.url).origin!==o))return res.status(401).json({error:'token'});
    const user=await profile(p.uid);
    const out=user&&(await admin.firestore().doc('apps/_id/u/'+user.pid+'/d/session').get()).data();
    if(!user||(out&&out.logoutAt&&out.logoutAt.toMillis()>p.iat))return res.status(401).json({error:'logout'});
    res.json({aud:p.aud,user});
  }catch(e){console.error(e.message);res.status(500).json({error:'server'})}
};
