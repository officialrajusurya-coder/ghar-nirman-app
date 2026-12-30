const router=require('express').Router();
const auth=require('../middleware/auth');
router.get('/overview',auth(['ADMIN']),async(req,res,next)=>{
 try{const p=req.app.locals.prisma;
  const [users,projects,quotes,contractors]=await Promise.all([
   p.user.count(),p.project.count(),p.quote.count(),p.contractorProfile.count()
  ]);
  res.json({users,projects,quotes,contractors});
 }catch(e){next(e);}
});
router.patch('/contractors/:id/verify',auth(['ADMIN']),async(req,res,next)=>{
 try{const p=req.app.locals.prisma;const profile=await p.contractorProfile.update({where:{id:req.params.id},data:{verified:Boolean(req.body.verified)}});
 res.json(profile);}catch(e){next(e);}
});
module.exports=router;
