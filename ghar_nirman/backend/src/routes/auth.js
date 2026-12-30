const router = require('express').Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { z } = require('zod');
router.post('/register', async (req, res, next) => {
  try {
    const data = z.object({
      name:z.string().min(2), phone:z.string().min(10).max(15),
      email:z.string().email().optional().or(z.literal('')),
      password:z.string().min(8), role:z.enum(['HOMEOWNER','CONTRACTOR']).default('HOMEOWNER'),
      city:z.string().optional(), district:z.string().optional()
    }).parse(req.body);
    const prisma=req.app.locals.prisma;
    const user=await prisma.user.create({data:{
      ...data, email:data.email || null, passwordHash:await bcrypt.hash(data.password,12),
      contractorProfile:data.role==='CONTRACTOR' ? {create:{serviceDistricts:data.district?[data.district]:[]}} : undefined
    },select:{id:true,name:true,phone:true,role:true}});
    const token=jwt.sign({id:user.id,role:user.role},process.env.JWT_SECRET,{expiresIn:'7d'});
    res.status(201).json({token,user});
  } catch(e){ next(e); }
});
router.post('/login', async (req,res,next)=>{
  try{
    const prisma=req.app.locals.prisma;
    const user=await prisma.user.findUnique({where:{phone:String(req.body.phone||'')}});
    if(!user || !(await bcrypt.compare(String(req.body.password||''),user.passwordHash))) return res.status(401).json({error:'Invalid phone or password'});
    const token=jwt.sign({id:user.id,role:user.role},process.env.JWT_SECRET,{expiresIn:'7d'});
    res.json({token,user:{id:user.id,name:user.name,phone:user.phone,role:user.role}});
  }catch(e){next(e);}
});
module.exports=router;
