const progressBar=document.getElementById('scroll-progress');
const navbar=document.getElementById('navbar');
const backToTop=document.getElementById('back-to-top');
const navLinks=document.querySelector('.nav-links');
const hamburger=document.getElementById('hamburger');

function onScroll(){
  const maxScroll=document.documentElement.scrollHeight-window.innerHeight;
  progressBar.style.width=(maxScroll>0?(window.scrollY/maxScroll)*100:0)+'%';
  navbar.classList.toggle('scrolled',window.scrollY>24);
  backToTop.classList.toggle('visible',window.scrollY>500);
}
window.addEventListener('scroll',onScroll,{passive:true});onScroll();

hamburger.addEventListener('click',()=>{
  const isOpen=navLinks.classList.toggle('open');
  hamburger.setAttribute('aria-expanded',String(isOpen));
  hamburger.setAttribute('aria-label',isOpen?'Close navigation':'Open navigation');
  hamburger.textContent=isOpen?'×':'☰';
});
navLinks.querySelectorAll('a').forEach(link=>link.addEventListener('click',()=>{
  navLinks.classList.remove('open');hamburger.setAttribute('aria-expanded','false');hamburger.textContent='☰';
}));

const sections=[...document.querySelectorAll('main section[id]')];
const anchors=[...document.querySelectorAll('.nav-links a')];
if('IntersectionObserver'in window){
  const sectionObserver=new IntersectionObserver(entries=>{
    entries.forEach(entry=>{
      if(entry.isIntersecting)anchors.forEach(a=>a.classList.toggle('active',a.getAttribute('href')==='#'+entry.target.id));
    });
  },{rootMargin:'-35% 0px -55% 0px'});
  sections.forEach(section=>sectionObserver.observe(section));
  const revealObserver=new IntersectionObserver(entries=>{
    entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('visible');revealObserver.unobserve(entry.target);}});
  },{threshold:.12});
  document.querySelectorAll('.reveal').forEach(el=>revealObserver.observe(el));
}else{document.querySelectorAll('.reveal').forEach(el=>el.classList.add('visible'));}

backToTop.addEventListener('click',()=>window.scrollTo({top:0,behavior:'smooth'}));

const form=document.getElementById('contact-form');
form.addEventListener('submit',async event=>{
  event.preventDefault();
  const status=document.getElementById('form-status');
  const button=form.querySelector('button[type="submit"]');
  const payload=Object.fromEntries(new FormData(form).entries());
  button.disabled=true;button.textContent='Sending…';status.className='form-status';status.textContent='';
  try{
    const response=await fetch('/api/contact',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)});
    const contentType=response.headers.get('content-type')||'';
    if(!response.ok)throw new Error(contentType.includes('application/json')?(await response.json()).detail||'Unable to send your message.':'Contact service is unavailable right now.');
    if(!contentType.includes('application/json'))throw new Error('Contact service is unavailable right now. Please use LinkedIn to reach me.');
    form.reset();status.textContent='Message sent successfully. Thank you!';status.classList.add('success');
  }catch(error){
    status.textContent=error.message||'Something went wrong. Please try LinkedIn instead.';status.classList.add('error');
  }finally{button.disabled=false;button.innerHTML='Send message <span>↗</span>';}
});
