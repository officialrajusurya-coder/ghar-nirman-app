require('dotenv').config();
const {PrismaClient}=require('@prisma/client');
const prisma=new PrismaClient();
const items=[
 ['OPC 43 Grade Cement','Cement','50 kg bag'],['OPC 53 Grade Cement','Cement','50 kg bag'],['PPC Cement','Cement','50 kg bag'],
 ['TMT Steel 8mm','Steel','kg'],['TMT Steel 10mm','Steel','kg'],['TMT Steel 12mm','Steel','kg'],['TMT Steel 16mm','Steel','kg'],['TMT Steel 20mm','Steel','kg'],
 ['River Sand','Sand','CFT'],['M-Sand','Sand','CFT'],['Stone Chips 10mm','Aggregate','CFT'],['Stone Chips 20mm','Aggregate','CFT'],
 ['Red Clay Brick','Bricks','piece'],['Fly Ash Brick','Bricks','piece'],['AAC Block','Blocks','piece'],
 ['PVC Pipe','Plumbing','length'],['CPVC Pipe','Plumbing','length'],['UPVC Pipe','Plumbing','length'],['Water Tank','Plumbing','piece'],
 ['Electrical Copper Wire','Electrical','coil'],['MCB','Electrical','piece'],['Distribution Board','Electrical','piece'],['Modular Switch','Electrical','piece'],
 ['Vitrified Floor Tile','Tiles','sq.ft'],['Ceramic Wall Tile','Tiles','sq.ft'],['Granite','Stone & Countertop','sq.ft'],['Marble','Stone & Countertop','sq.ft'],
 ['Wall Putty','Paint','20 kg bag'],['Interior Primer','Paint','litre'],['Interior Emulsion Paint','Paint','litre'],['Exterior Paint','Paint','litre'],
 ['Flush Door','Doors & Windows','piece'],['Aluminium Window','Doors & Windows','sq.ft'],['UPVC Window','Doors & Windows','sq.ft'],
 ['Western Toilet','Sanitaryware','piece'],['Wash Basin','Sanitaryware','piece'],['Shower Set','Bathroom Fittings','set'],['Kitchen Sink','Kitchen','piece'],
 ['Waterproofing Chemical','Waterproofing','litre'],['Tile Adhesive','Finishing','20 kg bag'],['Door Lock Set','Hardware','set']
];
(async()=>{
 for(const [name,category,unit] of items) await prisma.material.upsert({where:{id:'catalog-'+name.toLowerCase().replace(/[^a-z0-9]+/g,'-')},create:{id:'catalog-'+name.toLowerCase().replace(/[^a-z0-9]+/g,'-'),name,category,unit},update:{name,category,unit,active:true}});
 console.log(`Seeded ${items.length} material catalogue entries. Supplier rates remain blank until confirmed by shops.`);
 await prisma.$disconnect();
})().catch(async e=>{console.error(e);await prisma.$disconnect();process.exit(1);});
