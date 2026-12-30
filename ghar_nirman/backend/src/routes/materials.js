const router=require('express').Router();
const auth=require('../middleware/auth');

// Browse catalogue. Price records are supplier-submitted and timestamped.
router.get('/',async(req,res,next)=>{
 try{
  const p=req.app.locals.prisma;
  const where={active:true,...(req.query.category?{category:String(req.query.category)}:{})};
  const materials=await p.material.findMany({where,include:{prices:{where:{available:true},include:{supplier:true},orderBy:{price:'asc'}}},orderBy:[{category:'asc'},{name:'asc'}]});
  res.json(materials);
 }catch(e){next(e);}
});
router.get('/suppliers/nearby',async(req,res,next)=>{
 try{
  const p=req.app.locals.prisma;
  const district=String(req.query.district||'Saran');
  const suppliers=await p.supplier.findMany({where:{district:{contains:district,mode:'insensitive'},state:{contains:String(req.query.state||'Bihar'),mode:'insensitive'}},include:{prices:{include:{material:true},where:{available:true}}},orderBy:{shopName:'asc'}});
  const lat=Number(req.query.lat),lon=Number(req.query.lon);
  const withDistance=suppliers.map(s=>{
   let distanceKm=null;
   if(Number.isFinite(lat)&&Number.isFinite(lon)&&s.latitude!=null&&s.longitude!=null){
    const rad=x=>x*Math.PI/180, dLat=rad(s.latitude-lat),dLon=rad(s.longitude-lon);
    const a=Math.sin(dLat/2)**2+Math.cos(rad(lat))*Math.cos(rad(s.latitude))*Math.sin(dLon/2)**2;
    distanceKm=6371*2*Math.atan2(Math.sqrt(a),Math.sqrt(1-a));
   }
   return {...s,distanceKm};
  }).sort((a,b)=>(a.distanceKm??Infinity)-(b.distanceKm??Infinity));
  res.json(withDistance);
 }catch(e){next(e);}
});
// Supplier self-service price update. Supplier account role is represented by CONTRACTOR for MVP;
// production should add a dedicated SUPPLIER role and approval workflow.
router.put('/prices/:materialId',auth(['CONTRACTOR','ADMIN']),async(req,res,next)=>{
 try{
  const p=req.app.locals.prisma;
  const account=await p.user.findUnique({where:{id:req.user.id}});\n  const supplier=account?await p.supplier.findFirst({where:{phone:account.phone}}):null;
  if(!supplier&&req.user.role!=='ADMIN')return res.status(403).json({error:'Supplier profile must be created and linked by admin first'});
  const supplierId=req.body.supplierId||supplier?.id;
  if(!supplierId)return res.status(400).json({error:'supplierId required'});
  const price=Number(req.body.price);
  if(!Number.isFinite(price)||price<=0)return res.status(400).json({error:'Enter a valid positive price'});
  const record=await p.materialPrice.upsert({
   where:{materialId_supplierId:{materialId:req.params.materialId,supplierId}},
   create:{materialId:req.params.materialId,supplierId,price,available:req.body.available!==false,minimumOrder:req.body.minimumOrder?Number(req.body.minimumOrder):null,deliveryCharge:req.body.deliveryCharge?Number(req.body.deliveryCharge):null},
   update:{price,available:req.body.available!==false,minimumOrder:req.body.minimumOrder?Number(req.body.minimumOrder):null,deliveryCharge:req.body.deliveryCharge?Number(req.body.deliveryCharge):null}
  });
  res.json(record);
 }catch(e){next(e);}
});
module.exports=router;
