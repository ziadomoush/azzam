(function(){
  const projects=window.AZZAM_PROJECTS||[];
  const grid=document.getElementById('projectGrid');
  const modal=document.getElementById('projectGallery');
  const fullImage=document.getElementById('galleryImage');
  const state={project:null,image:0,returnFocus:null};
  const words={
    en:{portfolioCount:(p,i)=>`${p} projects · ${i} profile images`,photos:'photos',view:'View project photos',client:'Client',consultant:'Consultant',contractor:'Contractor listed',contract:'Contract type',duration:'Duration',scope:'Scope of work',previous:'Previous image',next:'Next image',close:'Close gallery',imageOf:(n,total)=>`Image ${n} of ${total}`,profileStatus:'Project details as listed in the supplied company profile.'},
    ar:{portfolioCount:(p,i)=>`${p} مشروعًا · ${i} صورة من البروفايل`,photos:'صورة',view:'شاهد صور المشروع',client:'العميل',consultant:'الاستشاري',contractor:'المقاول المذكور',contract:'نوع العقد',duration:'المدة',scope:'نطاق العمل',previous:'الصورة السابقة',next:'الصورة التالية',close:'إغلاق المعرض',imageOf:(n,total)=>`الصورة ${n} من ${total}`,profileStatus:'بيانات المشاريع كما وردت في بروفايل الشركة المرفق.'}
  };
  let lang=document.documentElement.lang==='ar'?'ar':'en';
  function escapeHtml(value){return String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
  function value(p,key){return lang==='ar'?(p[key+'Ar']||p[key+'En']||''):(p[key+'En']||p[key+'Ar']||'');}
  function totalPhotos(){return projects.reduce((n,p)=>n+p.images.length,0);}
  function photoLabel(n){return lang==='ar'?(n>=3&&n<=10?'صور':'صورة'):'photos';}
  function render(){
    if(!grid)return;
    lang=document.documentElement.lang==='ar'?'ar':'en';
    const t=words[lang];
    grid.innerHTML=projects.map((p,i)=>{
      const name=value(p,'name');const location=value(p,'location');const cover=p.cover||p.images[0];
      const role=p.contractor==='AZZAMSCO'?'Azzam direct contract':p.contractEn.includes('Subcontract')?'Subcontract':'Contractor listed';
      const roleAr=p.contractor==='AZZAMSCO'?'عقد مباشر لعزام':p.contractEn.includes('Subcontract')?'عقد من الباطن':'المقاول المذكور بالبروفايل';
      const imgCount=p.images.length;
      return `<article class="project-card portfolio-card" dir="${lang==='ar'?'rtl':'ltr'}">
        <button class="project-cover" type="button" data-open-project="${i}" aria-label="${escapeHtml(t.view)}: ${escapeHtml(name)}">
          <img src="assets/projects/${encodeURIComponent(cover)}" alt="${escapeHtml(name)} — ${escapeHtml(location)}" loading="lazy" decoding="async">
          <span class="portfolio-index">${String(i+1).padStart(2,'0')} / ${String(projects.length).padStart(2,'0')}</span>
          <span class="portfolio-role ${p.contractor==='AZZAMSCO'?'role-azzam':''}">${escapeHtml(lang==='ar'?roleAr:role)}</span>
          <span class="cover-photo-count"><span aria-hidden="true">▧</span> ${imgCount} ${escapeHtml(photoLabel(imgCount))}</span>
        </button>
        <div class="project-details">
          <h3>${escapeHtml(name)}</h3><p class="project-place">${escapeHtml(location)}</p>
          <dl class="project-facts">
            <div><dt>${escapeHtml(t.client)}</dt><dd>${escapeHtml(p.client)}</dd></div>
            <div><dt>${escapeHtml(t.consultant)}</dt><dd>${escapeHtml(p.consultant)}</dd></div>
            <div><dt>${escapeHtml(t.contractor)}</dt><dd>${escapeHtml(p.contractor)}</dd></div>
            <div><dt>${escapeHtml(t.contract)}</dt><dd>${escapeHtml(value(p,'contract'))}</dd></div>
            <div><dt>${escapeHtml(t.duration)}</dt><dd>${escapeHtml(value(p,'duration'))}</dd></div>
          </dl>
          <p class="project-scope"><strong>${escapeHtml(t.scope)}:</strong> ${escapeHtml(value(p,'scope'))}</p>
          <button class="project-open-link" type="button" data-open-project="${i}">${escapeHtml(t.view)} <span aria-hidden="true">${lang==='ar'?'←':'→'}</span></button>
        </div>
      </article>`;
    }).join('');
    const count=document.getElementById('projectPortfolioCount');
    if(count)count.textContent=t.portfolioCount(projects.length,totalPhotos());
    grid.querySelectorAll('[data-open-project]').forEach(btn=>btn.addEventListener('click',()=>open(Number(btn.dataset.openProject),btn)));
  }
  function updateImage(){
    if(state.project===null)return;
    const p=projects[state.project],t=words[lang],file=p.images[state.image];
    fullImage.src='assets/projects/'+encodeURIComponent(file);
    fullImage.alt=`${value(p,'name')} — ${value(p,'location')} — ${t.imageOf(state.image+1,p.images.length)}`;
    document.getElementById('galleryTitle').textContent=value(p,'name');
    document.getElementById('galleryLocation').textContent=value(p,'location');
    document.getElementById('galleryCount').textContent=`${String(state.project+1).padStart(2,'0')} / ${String(projects.length).padStart(2,'0')} · ${t.imageOf(state.image+1,p.images.length)}`;
    document.getElementById('galleryImageCount').textContent=`${state.image+1} / ${p.images.length}`;
    document.getElementById('galleryRole').textContent=`${t.contractor}: ${p.contractor} · ${value(p,'contract')}`;
    document.getElementById('galleryScope').textContent=value(p,'scope');
    document.querySelector('.gallery-prev').setAttribute('aria-label',t.previous);
    document.querySelector('.gallery-next').setAttribute('aria-label',t.next);
    document.querySelector('.gallery-close').setAttribute('aria-label',t.close);
    const active=document.querySelector('.gallery-thumbnails .is-active');
    if(active){active.classList.remove('is-active');}
    const thumb=document.querySelector(`.gallery-thumb[data-image-index="${state.image}"]`);
    if(thumb){thumb.classList.add('is-active');thumb.scrollIntoView({block:'nearest',inline:'nearest'});}
  }
  function open(projectIndex,trigger){
    const p=projects[projectIndex];if(!p)return;
    state.project=projectIndex;state.image=0;state.returnFocus=trigger||document.activeElement;
    const thumbs=document.getElementById('galleryThumbnails');
    thumbs.innerHTML=p.images.map((file,i)=>`<button class="gallery-thumb${i===0?' is-active':''}" type="button" data-image-index="${i}" aria-label="${escapeHtml(words[lang].imageOf(i+1,p.images.length))}"><img src="assets/projects/${encodeURIComponent(file)}" alt="" loading="lazy" decoding="async"></button>`).join('');
    thumbs.querySelectorAll('[data-image-index]').forEach(btn=>btn.addEventListener('click',()=>{state.image=Number(btn.dataset.imageIndex);updateImage();}));
    modal.hidden=false;document.body.style.overflow='hidden';updateImage();document.querySelector('.gallery-close').focus();
  }
  function close(){if(modal.hidden)return;modal.hidden=true;document.body.style.overflow='';fullImage.removeAttribute('src');if(state.returnFocus&&state.returnFocus.focus)state.returnFocus.focus();}
  function move(step){if(state.project===null)return;const count=projects[state.project].images.length;state.image=(state.image+step+count)%count;updateImage();}
  document.querySelectorAll('[data-gallery-close]').forEach(el=>el.addEventListener('click',close));
  document.querySelector('.gallery-prev').addEventListener('click',()=>move(-1));
  document.querySelector('.gallery-next').addEventListener('click',()=>move(1));
  document.addEventListener('keydown',e=>{if(modal.hidden)return;if(e.key==='Escape')close();if(e.key==='ArrowLeft')move(-1);if(e.key==='ArrowRight')move(1);});
  window.renderAzzamProjects=render;
  window.addEventListener('languagechange',render);
  render();
})();
