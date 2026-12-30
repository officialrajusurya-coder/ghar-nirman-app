const router=require('express').Router();
const auth=require('../middleware/auth');
router.post('/',auth(['CONTRACTOR']),async(req,res,next)=>{
 try{
  const p=req.app.locals.prisma;const {projectId,items,validityDays=15,notes}=req.body;
  if(!projectId||!Array.isArray(items)||!items.length)return res.status(400).json({error:'projectId and quote items are required'});
  const project=await p.project.findUnique({where:{id:projectId}});
  if(!project||!['OPEN','QUOTED'].includes(project.status))return res.status(404).json({error:'Open project not found'});
  const clean=items.map(x=>({stage:String(x.stage),description:String(x.description),quantity:Number(x.quantity),unit:String(x.unit||'Nos'),rate:Number(x.rate)}));
  if(clean.some(x=>!x.description||!Number.isFinite(x.quantity)||x.quantity<=0||!Number.isFinite(x.rate)||x.rate<0))return res.status(400).json({error:'Invalid BOQ item'});
  const total=clean.reduce((s,x)=>s+x.quantity*x.rate,0);
  const quote=await p.quote.create({data:{projectId,contractorId:req.user.id,totalAmount:total,validityDays:Number(validityDays),notes,
   items:{create:clean.map(x=>({...x,amount:x.quantity*x.rate}))}}});
  await p.project.update({where:{id:projectId},data:{status:'QUOTED'}});
  res.status(201).json(quote);
 }catch(e){next(e);}
});
router.patch('/:id/status',auth(['HOMEOWNER']),async(req,res,next)=>{
 try{
  const p=req.app.locals.prisma;const q=await p.quote.findUnique({where:{id:req.params.id},include:{project:true}});
  if(!q||q.project.ownerId!==req.user.id)return res.sendStatus(404);
  if(!['ACCEPTED','REJECTED'].includes(req.body.status))return res.status(400).json({error:'Invalid status'});
  const updated=await p.quote.update({where:{id:q.id},data:{status:req.body.status}});
  if(req.body.status==='ACCEPTED')await p.project.update({where:{id:q.projectId},data:{status:'IN_PROGRESS'}});
  res.json(updated);
 }catch(e){next(e);}
});
module.exports=router;
