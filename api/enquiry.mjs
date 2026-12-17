export default async function enquiry(req,res){
  res.setHeader('Cache-Control','no-store');
  if(req.method==='GET'){
    // Aggregate readiness only. No form submission, contact data or email.
    res.setHeader('Vercel-CDN-Cache-Control','public, s-maxage=45');
    try{
      const [database,mail]=await Promise.all(['/healthz','/api/public/enquiries'].map(async path=>{
        const response=await fetch('https://gbyte-place-hub-pilot.onrender.com'+path,{
          redirect:'error',signal:AbortSignal.timeout(8500)
        });
        if(!response.ok)throw Error();
        return response.json();
      }));
      if(database.status==='ok'&&mail.accepting===true)return res.status(200).json({ready:true});
    }catch{}
    return res.status(503).json({ready:false});
  }
  const origin=req.headers.origin;
  if(req.method!=='POST'||!['https://www.gbyteplace.com','https://gbyteplace.com'].includes(origin))return res.status(403).json({ok:false});
  if(req.headers['content-type']?.split(';')[0].trim().toLowerCase()!=='application/x-www-form-urlencoded')return res.status(400).json({ok:false});
  try{
    const data=typeof req.body==='string'?Object.fromEntries(new URLSearchParams(req.body)):req.body;
    if(!data||typeof data!=='object'||Array.isArray(data)||data._honey||
       Object.values(data).some(value=>typeof value!=='string'))return res.status(400).json({ok:false});
    // Preserve the requested specialism within the Hub's existing service categories.
    const specialties = new Map([
      ['devops','DevOps'], ['cloud-services','Cloud services'],
      ['software-development','Software development'], ['healthcare','Healthcare administration']
    ]);
    if (specialties.has(data.Service) && typeof data.Message === 'string' && data.Message.trim()) {
      data.Message = '[' + specialties.get(data.Service) + '] ' + data.Message;
      data.Service = data.Service === 'healthcare' ? 'other' : 'technology';
    }
    const body=JSON.stringify(data);
    if(Buffer.byteLength(body)>32000)return res.status(400).json({ok:false});
    const response=await fetch('https://gbyte-place-hub-pilot.onrender.com/api/public/enquiries',{
      method:'POST',headers:{Origin:origin,'Content-Type':'application/json'},body,redirect:'error',signal:AbortSignal.timeout(23000)
    });
    if(!response.ok||!(await response.json()).ok)return res.status([400,429].includes(response.status)?response.status:503).json({ok:false});
    if(req.headers.accept!=='application/json')return res.redirect(303,'/thank-you.html');
    return res.status(200).json({ok:true});
  }catch{return res.status(503).json({ok:false})}
}
