const router=require('express').Router();
const multer=require('multer');
const path=require('path');
const crypto=require('crypto');
const auth=require('../middleware/auth');
const {estimate}=require('../services/estimate');
const storage=multer.diskStorage({
 destination:(req,file,cb)=>cb(null,path.resolve(process.env.UPLOAD_DIR||'./uploads')),
 filename:(req,file,cb)=>cb(null,crypto.randomUUID()+path.extname(file.originalname).toLowerCase())
});
const upload=multer({storage,limits:{fileSize:(Number(process.env.MAX_UPLOAD_MB)||20)*1024*1024},
 fileFilter:(req,file,cb)=>cb(null,/\\.(pdf|png|jpe?g|webp|dwg)$/i.test(file.originalname))});
const stages=['Site survey & soil test','Foundation','RCC frame & slab','Brickwork','Electrical & plumbing rough-in','Plaster & waterproofing','Flooring & doors/windows','Painting & fixtures','Final inspection & handover'];
router.post('/design-upload',auth(),upload.single('design'),(req,res)=>{
 if(!req.file)return res.status(400).json({error:'Upload a PDF, image or DWG design file'});
 res.status(201).json({url:`/uploads/${req.file.filename}`,originalName:req.file.originalname});
});
router.post('/',auth(['HOMEOWNER']),async(req,res,next)=>{
 try{
  const p=req.app.locals.prisma;
  const d=req.body;
  const area=Number(d.builtUpAreaSqft);
  if(!d.title||!d.address||!d.district||!Number.isFinite(area)||area<=0) return res.status(400).json({error:'title, address, district and valid builtUpAreaSqft are required'});
  const e=estimate(area,d.finishTier);
  const project=await p.project.create({data:{
   ownerId:req.user.id,title:d.title,address:d.address,district:d.district,
   state:d.state||'Bihar',plotAreaSqft:Number(d.plotAreaSqft||area),
   builtUpAreaSqft:area,floors:Number(d.floors||1),finishTier:d.finishTier||'STANDARD',
   notes:d.notes,designFileUrl:d.designFileUrl,status:'OPEN',
   estimateMin:e.total.low,estimateMax:e.total.high,
   milestones:{create:stages.map((title,i)=>({title,sequence:i+1}))}
  }});
  res.status(201).json({project,estimate:e});
 }catch(e){next(e);}
});
router.get('/mine',auth(),async(req,res,next)=>{
 try{const p=req.app.locals.prisma;
  const where=req.user.role==='HOMEOWNER'?{ownerId:req.user.id}:req.user.role==='CONTRACTOR'?{status:{in:['OPEN','QUOTED','IN_PROGRESS']}}:{};
  const projects=await p.project.findMany({where,include:{quotes:{include:{contractor:{select:{id:true,name:true,phone:true}}}},milestones:{include:{updates:true},orderBy:{sequence:'asc'}}},orderBy:{createdAt:'desc'}});
  res.json(projects);
 }catch(e){next(e);}
});
router.get('/:id',auth(),async(req,res,next)=>{
 try{const p=req.app.locals.prisma;const project=await p.project.findUnique({where:{id:req.params.id},include:{quotes:{include:{items:true,contractor:{select:{name:true,phone:true}}}},milestones:{include:{updates:true},orderBy:{sequence:'asc'}},owner:{select:{name:true,phone:true}}}});
  if(!project)return res.status(404).json({error:'Project not found'});
  if(req.user.role!=='ADMIN'&&project.ownerId!==req.user.id&&req.user.role!=='CONTRACTOR')return res.sendStatus(403);
  res.json(project);
 }catch(e){next(e);}
});
router.patch('/:id/milestones/:milestoneId',auth(['CONTRACTOR','ADMIN']),async(req,res,next)=>{
 try{const p=req.app.locals.prisma;const m=await p.milestone.update({where:{id:req.params.milestoneId},data:{progress:Math.max(0,Math.min(100,Number(req.body.progress)||0)),completedAt:Number(req.body.progress)>=100?new Date():null}});
  if(req.body.message)await p.progressUpdate.create({data:{milestoneId:m.id,message:String(req.body.message).slice(0,1000),photoUrl:req.body.photoUrl||null}});
  res.json(m);
 }catch(e){next(e);}
});
module.exports=router;
