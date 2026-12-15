(()=>{const input=document.getElementById('practice'), passage=document.getElementById('passage').textContent, result=document.getElementById('result');let start=0;input.addEventListener('input',()=>{if(!start)start=performance.now()});document.getElementById('finish').addEventListener('click',()=>{if(!start||!input.value.trim()){result.textContent='Enter the passage first.';return}const minutes=Math.max((performance.now()-start)/60000,1/60), typed=input.value;let correct=0;for(let i=0;i<typed.length;i++)if(typed[i]===passage[i])correct++;result.textContent='Correct characters per minute / 5: '+Math.round(correct/5/minutes)+' WPM | Character accuracy: '+Math.round(100*correct/typed.length)+'% | Passage completion: '+Math.min(100,Math.round(100*typed.length/passage.length))+'%';input.readOnly=true;document.getElementById('finish').disabled=true});document.getElementById('reset').addEventListener('click',()=>{start=0;input.value='';input.readOnly=false;document.getElementById('finish').disabled=false;result.textContent='Your practice results will appear when you finish.';input.focus()})})();
(async()=>{
 const jobs=document.querySelector('#jobs');
 const local=['localhost','127.0.0.1'].includes(location.hostname);
 const development='http://127.0.0.1:4173';
 try{
  const result=await fetch(local?development+'/api/careers/vacancies':'/api/vacancies',{credentials:'omit',referrerPolicy:'no-referrer'});
  if(!result.ok)throw Error();
  const {vacancies,hub=local?development:null}=await result.json();
  if(!local&&new URL(hub).protocol!=='https:')throw Error();
  jobs.textContent=vacancies.length?'':'There are currently no open positions.';
  for(const job of vacancies){
   const card=document.createElement('article');
   const heading=document.createElement('h3'),body=document.createElement('p'),link=document.createElement('a');
   heading.textContent=job.title;
   body.textContent=job.description;
   link.className='button';
   link.href=hub+'/careers#'+encodeURIComponent(job.id);
   link.textContent='Apply for '+job.title;
   card.append(heading,body,link);
   jobs.append(card);
  }
 }catch{jobs.textContent='Vacancies are unavailable at the moment. Please check again later.'}
})();
