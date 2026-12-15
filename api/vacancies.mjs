// Read only. The browser submits all private data directly to the separate Hub.
export default async function vacancies(req,res){
 res.setHeader('Cache-Control','no-store');
 if(req.method!=='GET')return res.status(405).json({error:'GET required'});
 try{
  const origin=process.env.CAREERS_HUB_ORIGIN;
  if(!origin)return res.status(200).json({hub:'https://www.gbyteplace.com',vacancies:[]});
  const url=new URL(origin);
  if(url.origin!==origin||url.protocol!=='https:'||url.port||
     !/^(?:[a-z0-9-]+\.gbyteplace\.com|gbyte-place-hub[a-z0-9-]*\.onrender\.com)$/.test(url.hostname))throw Error();
  const upstream=await fetch(origin+'/api/careers/vacancies',{redirect:'error',signal:AbortSignal.timeout(4000)});
  if(!upstream.ok)throw Error();
  const {vacancies}=await upstream.json();
  const jobs=vacancies.map(({id,title,description})=>{
   if(!/^[0-9a-f-]{36}$/.test(id)||typeof title!=='string'||typeof description!=='string')throw Error();
   return {id,title,description};
  });
  return res.status(200).json({hub:origin,vacancies:jobs});
 }catch{
  return res.status(503).json({error:'Vacancies unavailable'});
 }
}
