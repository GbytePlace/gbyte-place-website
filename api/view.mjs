const pages=new Set(["index","services","customer-service","virtual-assistance","technology","devops","cybersecurity","software-development","cloud-services","project-management","property-production","data-analytics","industries","how-it-works","about","operations","security","technology-hub","case-studies","careers","privacy","contact","build"]);
const sources=new Set(['Google','Other search','LinkedIn','X','Instagram','Facebook','Referral','Direct / unknown','Internal']);
export default async function view(req,res){
  res.setHeader('Cache-Control','no-store');
  if(req.method!=='POST'||!['https://www.gbyteplace.com','https://gbyteplace.com'].includes(req.headers.origin))return res.status(403).end();
  if(req.headers['dnt']==='1'||req.headers['sec-gpc']==='1'||/bot\b|spider|crawler|headless|preview|lighthouse/i.test(req.headers['user-agent']||''))return res.status(204).end();
  if(req.headers['content-type']?.split(';')[0]!=='application/json'||Number(req.headers['content-length'])>200)return res.status(400).end();
  try{
    const {page,source}=req.body||{};
    if(!pages.has(page)||!sources.has(source)||Object.keys(req.body).length!==2)return res.status(400).end();
    const code=req.headers['x-vercel-ip-country'];
    const country=typeof code==='string'&&/^[A-Z]{2}$/.test(code)?code:'ZZ';
    const result=await fetch('https://gbyte-place-hub-pilot.onrender.com/api/public/view',{
      method:'POST',headers:{'Content-Type':'application/json',Origin:'https://www.gbyteplace.com'},
      body:JSON.stringify({page:["devops","cybersecurity","software-development","cloud-services"].includes(page)?'technology':page,source,country}),redirect:'error',signal:AbortSignal.timeout(4000)
    });
    return res.status(result.status===204?204:503).end();
  }catch{return res.status(503).end()}
}
