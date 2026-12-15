export default async function enquiry(req,res){
  res.setHeader('Cache-Control','no-store');
  const origin=req.headers.origin;
  if(req.method!=='POST'||!['https://www.gbyteplace.com','https://gbyteplace.com'].includes(origin))return res.status(403).json({ok:false});
  if(!req.headers['content-type']?.startsWith('application/x-www-form-urlencoded'))return res.status(400).json({ok:false});
  try{
    const data=typeof req.body==='string'?Object.fromEntries(new URLSearchParams(req.body)):req.body;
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
