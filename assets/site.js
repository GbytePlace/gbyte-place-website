'use strict';
const menu = document.querySelector('.menu');
const nav = document.querySelector('#navigation');
if (menu && nav) {
  const closeMenu = (restoreFocus = false) => {
    menu.setAttribute('aria-expanded', 'false');
    menu.setAttribute('aria-label', 'Open menu');
    nav.classList.remove('open');
    if (restoreFocus) menu.focus();
  };
  menu.addEventListener('click', () => {
    const open = menu.getAttribute('aria-expanded') !== 'true';
    menu.setAttribute('aria-expanded', String(open));
    menu.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    nav.classList.toggle('open', open);
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && nav.classList.contains('open')) {
      closeMenu(nav.contains(document.activeElement));
    }
  });
  const mobile = matchMedia('(max-width: 980px)');
  let navHadFocus = false;
  document.addEventListener('focusin', event => {
    navHadFocus = nav.contains(event.target);
  });
  mobile.addEventListener('change', () => {
    const focusedInNav = navHadFocus || nav.contains(document.activeElement);
    closeMenu(mobile.matches && focusedInNav);
  });
  nav.addEventListener('click', event => {
    if (mobile.matches && event.target.closest('a')) closeMenu(true);
  });
  document.documentElement.classList.add('nav-ready');
}
const service = document.querySelector('#service');
if (service) {
  const value = new URLSearchParams(location.search).get('service');
  if ([...service.options].some(option => option.value === value)) service.value = value;
}
if (location.protocol === 'https:' || location.protocol === 'http:') {
  document.querySelectorAll('input[name="_next"]').forEach(input => {
    input.value = new URL('thank-you.html', location.href).href;
  });
}

const form=document.querySelector('form');
if(form){
  const field=name=>form.elements.namedItem(name);
  const intent=new URLSearchParams(location.search).get('intent');
  const brief=document.querySelector('#brief');
  const options=new Map([
    ['call',['Discovery call','Request a discovery call','Suggest two suitable times and your time zone. We’ll confirm a time by email.']],
    ['proposal',['Proposal','Request a proposal','Include your expected workload, number of people, start date and working hours.']],
    ['access',['Assessment support','Request assessment support','Tell us which position and what adjustment would help. Leave out medical details and CVs.']],
    ['privacy',['Privacy request','Make a privacy request','Tell us which submission your request concerns. Please leave out sensitive information.']]
  ]);
  if(!brief&&options.has(intent)){
    const [kind,title,intro]=options.get(intent);
    document.querySelector('#title').textContent=title;
    document.querySelector('#intro').textContent=intro;
    field('Form Type').value=kind;
    field('Message').placeholder=intro;
    form.querySelector('legend').textContent='Your details';
    if(['privacy','access'].includes(intent)){
      for(const k of ['Company','Service','Engagement']){
        field(k).disabled=true;
        field(k).closest('label').hidden=true;
      }
      field('email').closest('label').firstChild.textContent='Email address';
    }
  }
  field('_subject').value=field('Form Type').value+' — GBYTE PLACE';
  if(brief){
    const details=document.querySelector('#details'), review=document.querySelector('#review'), next=document.querySelector('#forward');
    const show=ready=>{
      brief.hidden=ready;
      details.hidden=review.hidden=!ready;
      details.disabled=!ready;
    };
    next.hidden=false;
    show(false);
    next.onclick=()=>{
      if(!form.reportValidity())return;
      document.querySelector('#summary').textContent=[
        service.selectedOptions[0].textContent,
        ...['Seats','Experience','Hours','Start','Requirements'].filter(k=>field(k).value).map(k=>k+': '+field(k).value)
      ].join('\n');
      show(true);field('First Name').focus();
    };
    document.querySelector('#back').onclick=()=>{show(false);service.focus()};
    form.addEventListener('submit',e=>{if(details.hidden){e.preventDefault();next.click()}});
  }
}
if(form && !['Privacy request','Assessment support'].includes(form.elements.namedItem('Form Type').value)){
  form.addEventListener('submit',event=>{
    if(event.defaultPrevented)return;
    const values=new FormData(form);
    let brief=form.querySelector('[name="Hub brief"]');
    if(!brief){
      brief=document.createElement('input');
      brief.type='hidden';brief.name='Hub brief';form.append(brief);
    }
    const keys=['Company','First Name','Last Name','email','Form Type','Engagement','Seats','Experience','Hours','Start'];
    const data=Object.fromEntries(keys.map(k=>[k,values.get(k)||'']));
    data.Service=service.selectedOptions[0].textContent;
    brief.value=JSON.stringify(data);
  });
}