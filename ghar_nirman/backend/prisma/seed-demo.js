require('dotenv').config();
const {PrismaClient}=require('@prisma/client');
const bcrypt=require('bcryptjs');
const prisma=new PrismaClient();

async function main(){
 const hash=await bcrypt.hash('GharTest@123',10);
 const homeowner=await prisma.user.upsert({
  where:{phone:'9000000001'},
  create:{name:'Demo Homeowner',phone:'9000000001',email:'homeowner.demo@gharnirman.test',passwordHash:hash,role:'HOMEOWNER',city:'Chapra',district:'Saran',state:'Bihar'},
  update:{name:'Demo Homeowner',passwordHash:hash,role:'HOMEOWNER'}
 });
 const contractor=await prisma.user.upsert({
  where:{phone:'9000000002'},
  create:{name:'Demo Contractor',phone:'9000000002',email:'contractor.demo@gharnirman.test',passwordHash:hash,role:'CONTRACTOR',city:'Chapra',district:'Saran',state:'Bihar',
   contractorProfile:{create:{businessName:'Demo BuildWorks',experienceYears:8,ratePerSqft:1850,serviceDistricts:['Saran','Siwan'],verified:true}}},
  update:{name:'Demo Contractor',passwordHash:hash,role:'CONTRACTOR'}
 });
 const admin=await prisma.user.upsert({
  where:{phone:'9000000003'},
  create:{name:'Demo Admin',phone:'9000000003',email:'admin.demo@gharnirman.test',passwordHash:hash,role:'ADMIN',city:'Chapra',district:'Saran',state:'Bihar'},
  update:{name:'Demo Admin',passwordHash:hash,role:'ADMIN'}
 });
 const catalogue=[
  ['OPC 53 Grade Cement','Cement','50 kg bag',390],
  ['TMT Steel 12mm','Steel','kg',67],
  ['River Sand','Sand','CFT',58],
  ['Stone Chips 20mm','Aggregate','CFT',48],
  ['Red Clay Brick','Bricks','piece',9],
  ['Vitrified Floor Tile','Tiles','sq.ft',65]
 ];
 for(const [name,category,unit,rate] of catalogue){
  const material=await prisma.material.findFirst({where:{name}});
  if(!material)continue;
  const shop=await prisma.supplier.upsert({
   where:{id:'demo-supplier-saran'},
   create:{id:'demo-supplier-saran',shopName:'Demo Building Materials (TEST DATA)',contactName:'Demo Supplier',phone:'9000000004',whatsapp:'9000000004',address:'Demo Market Road, Chapra',district:'Saran',state:'Bihar',latitude:25.78,longitude:84.74,verified:false,deliveryAvailable:true,deliveryRadiusKm:15},
   update:{shopName:'Demo Building Materials (TEST DATA)',district:'Saran'}
  });
  await prisma.materialPrice.upsert({
   where:{materialId_supplierId:{materialId:material.id,supplierId:shop.id}},
   create:{materialId:material.id,supplierId:shop.id,price:rate,available:true,deliveryCharge:300},
   update:{price:rate,available:true,deliveryCharge:300}
  });
 }
 console.log('Demo test accounts created:');
 console.log('HOMEOWNER phone 9000000001 / password GharTest@123');
 console.log('CONTRACTOR phone 9000000002 / password GharTest@123');
 console.log('ADMIN phone 9000000003 / password GharTest@123');
 console.log('Supplier phone 9000000004 is demo/test data only. Demo rates are NOT live market prices.');
 console.log('Homeowner id:',homeowner.id,'Contractor id:',contractor.id,'Admin id:',admin.id);
}
main().catch(e=>{console.error(e);process.exitCode=1;}).finally(()=>prisma.$disconnect());
