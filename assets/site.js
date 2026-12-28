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

const serviceBriefs = new Map([
  ['customer-service', 'Which channels do you need covered? Include typical ticket or call volumes and any peak periods.'],
  ['virtual-assistance', 'List the recurring tasks, approximate weekly volume and tools your team uses.'],
  ['technology', 'Describe the users and systems you support, typical ticket volumes and any escalation needs.'],
  ['cybersecurity', 'Describe the work, tools and coverage you need. Leave out credentials and sensitive system details.'],
  ['devops', 'Describe the systems, release workflow and the improvements you need.'],
  ['cloud-services', 'Share your cloud platforms, the work you need done and any migration or recovery deadlines.'],
  ['software-development', 'Describe what you want built, your current technology and any delivery milestones.'],
  ['project-management', 'Describe the project, team size, deadlines and the responsibilities you want us to take on.'],
  ['data-analytics', 'Share the types of data you use, the reports you need and how often you need them.'],
  ['property-production', 'Share your typical monthly tour volume, peak and quiet periods, tools and expected turnaround.'],
  ['healthcare', 'Describe the workflow, approximate volume, systems and required credentials. Leave out patient information.'],
  ['other', 'Describe the work, expected volume, tools and any specialist skills you need.']
]);

const engagementGuidance = new Map([
  ['Help me choose', 'A dedicated professional fits when you’ll direct the work. A managed team fits recurring work you want us to oversee. Project-based support fits a defined deliverable.'],
  ['Dedicated remote professionals', 'Your team sets daily priorities. Share the role, tools and hours you need covered.'],
  ['Managed outsourcing team', 'Gbyte Place manages day-to-day delivery. Share workload, coverage and how you measure quality.'],
  ['Project-based support', 'We agree on deliverables and a deadline. Share the scope, key dates and how you’ll approve the work.']
]);

function guideEnquiry(form, service, brief, intent) {
  const engagement = form.elements.namedItem('Engagement');
  const requirements = form.elements.namedItem(brief ? 'Requirements' : 'Message');
  if (!service || !engagement || !requirements || engagement.disabled) return;

  function addGuidance(input, id, source, getText) {
    const hint = document.createElement('p');
    hint.id = id;
    hint.className = 'micro';
    hint.setAttribute('aria-live', 'polite');
    input.closest('label').after(hint);
    const descriptions = input.getAttribute('aria-describedby');
    input.setAttribute('aria-describedby', [descriptions, id].filter(Boolean).join(' '));

    const update = () => {
      hint.textContent = getText(source.value);
      hint.hidden = !hint.textContent;
    };
    source.addEventListener('change', update);
    window.addEventListener('pageshow', update);
    update();
  }

  addGuidance(engagement, 'engagement-guidance', engagement, value => engagementGuidance.get(value) || '');
  if (intent !== 'call' || brief) {
    addGuidance(requirements, 'service-guidance', service, value => serviceBriefs.get(value) || '');
  }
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
  guideEnquiry(form, service, brief, intent);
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
        'Working arrangement: ' + field('Engagement').value,
        ...['Seats','Experience','Hours','Start','Requirements'].filter(k=>field(k).value).map(k=>k+': '+field(k).value)
      ].join('\n');
      show(true);field('First Name').focus();
    };
    document.querySelector('#back').onclick=()=>{show(false);service.focus()};
    form.addEventListener('submit',e=>{if(details.hidden){e.preventDefault();next.click()}});
  }
}

if(form){
  const status=document.createElement('p');
  status.setAttribute('role','status');
  const submit=form.querySelector('[type=submit]');
  submit.after(status);
  form.addEventListener('submit',async event=>{
    if(event.defaultPrevented)return;
    event.preventDefault();
    if(submit.disabled)return;
    submit.disabled=true;status.textContent='Sending…';
    try{
      const response=await fetch('/api/enquiry',{method:'POST',body:new URLSearchParams(new FormData(form)),headers:{Accept:'application/json'}});
      if(response.ok&&(await response.json()).ok){location.assign('/thank-you.html');return}
      if(response.status===429){
        status.textContent='Too many requests. Your details are still on this page. Please wait before sending again.';
        return;
      }
      status.textContent=response.status===400?'Check the details you entered and try again.':'We could not confirm delivery. Please try again shortly.';
    }catch{status.textContent='Please check your connection and try again.'}
    finally{submit.disabled=false;}
  });
}

/* Aggregate traffic only. Never transmit query strings, referrer URLs or form data. */
(()=>{
  if(!['www.gbyteplace.com','gbyteplace.com'].includes(location.hostname)||
    navigator.globalPrivacyControl||navigator.doNotTrack==='1'||window.doNotTrack==='1'||
    navigator.webdriver||window.top!==window.self)return;
  const page=location.pathname==='/'?'index':location.pathname.slice(1).replace(/\.html$/,'');
  if(!["index","services","customer-service","virtual-assistance","technology","devops","cybersecurity","software-development","cloud-services","project-management","property-production","data-analytics","industries","how-it-works","about","operations","security","technology-hub","case-studies","careers","privacy","contact","build"].includes(page))return;
  function channel(){
    let host='';
    try{host=new URL(document.referrer).hostname.toLowerCase()}catch{}
    if(['www.gbyteplace.com','gbyteplace.com'].includes(host))return 'Internal';
    const campaign=(new URLSearchParams(location.search).get('utm_source')||'').toLowerCase();
    const named=new Map([['linkedin','LinkedIn'],['instagram','Instagram'],['facebook','Facebook'],['x','X'],['twitter','X'],['google','Google']]);
    if(named.has(campaign))return named.get(campaign);
    if(!host)return 'Direct / unknown';
    if(/(^|\.)google\.(com|[a-z]{2}|co\.[a-z]{2}|com\.[a-z]{2})$/.test(host))return 'Google';
    if(/(^|\.)(bing\.com|duckduckgo\.com|search\.yahoo\.com|ecosia\.org)$/.test(host))return 'Other search';
    if(/(^|\.)(linkedin\.com|lnkd\.in)$/.test(host))return 'LinkedIn';
    if(/(^|\.)instagram\.com$/.test(host))return 'Instagram';
    if(/(^|\.)(facebook\.com|fb\.com)$/.test(host))return 'Facebook';
    if(/(^|\.)(x\.com|twitter\.com|t\.co)$/.test(host))return 'X';
    return 'Referral';
  }
  const nav=performance.getEntriesByType('navigation')[0];
  function count(){
    if(document.visibilityState!=='visible')return;
    document.removeEventListener('visibilitychange',count);
    const source=['reload','back_forward'].includes(nav?.type)?'Internal':channel();
    fetch('/api/view',{method:'POST',credentials:'omit',referrerPolicy:'no-referrer',keepalive:true,
      headers:{'Content-Type':'application/json'},body:JSON.stringify({page,source})}).catch(()=>{});
  }
  document.addEventListener('visibilitychange',count);
  count();
})();
