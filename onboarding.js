/* FDCS Workbench · guided onboarding v2
   Every step waits for a real click, field progression, or successful save. */
(()=> {
  'use strict';
  const TARGETS={
    'team-nav':'#mainNav [data-view="team"]',
    'team-add':'#appView .page-head [data-action="edit-team-member"]',
    'team-name':'#teamMemberName',
    'team-avatar':'#teamMemberAvatar',
    'team-save':'#teamMemberForm button[type="submit"]',
    'project-nav':'#mainNav [data-view="projects"]',
    'project-add':'#appView .page-head [data-action="create-project"]',
    'project-name':'#projectName',
    'project-description':'#projectDescription',
    'project-save':'#projectForm button[type="submit"]',
    'reminder-add':'#appView .page-head [data-action="create-reminder"]',
    'reminder-title':'#reminderTitle',
    'reminder-project':'#reminderProject',
    'reminder-time':'#reminderDue',
    'reminder-save':'#reminderForm button[type="submit"]'
  };
  const STEPS={
    'team-nav':{part:'01 / 团队',title:'先建立团队名册',body:'团队成员可以作为项目和提醒事项的负责人。先进入团队管理，添加一位成员。',hint:'点击左侧导航栏的「团队管理」。'},
    'team-add':{part:'01 / 团队',title:'找到添加成员',body:'点击「添加成员」打开资料窗口。',hint:'我们会逐项介绍成员资料。'},
    'team-name':{part:'01 / 团队',title:'填写成员姓名',body:'在这里输入成员的姓名。这是成员资料的必填项，例如填写成员在社群中使用的姓名或称呼。',hint:'填写完成后，点击「下一步」。',next:'team-avatar'},
    'team-avatar':{part:'01 / 团队',title:'设置成员头像（可选）',body:'可以上传 PNG、JPEG、WebP 或 GIF 头像；没有头像也完全没关系。',hint:'选好后点击「下一步」，也可以直接跳过头像设置。',next:'team-save'},
    'team-save':{part:'01 / 团队',title:'保存团队成员',body:'成员资料已经准备好。点击下方「保存成员」，保存成功后教程才会进入项目部分。',hint:'请在成员窗口中完成保存。'},
    'project-nav':{part:'02 / 项目',title:'进入项目分类',body:'项目用于归纳一件持续推进的工作，项目下可以继续创建提醒事项。',hint:'点击左侧导航栏的「项目分类」。'},
    'project-add':{part:'02 / 项目',title:'创建第一个项目',body:'点击页面上方「新建项目」，打开项目资料窗口。',hint:'接下来会带你填写项目名称和说明。'},
    'project-name':{part:'02 / 项目',title:'填写项目名称',body:'这是项目的必填名称。建议使用清晰、容易辨认的名字，例如「便利店官网改版」。',hint:'先输入一个项目名称，再点击「下一步」。',next:'project-description'},
    'project-description':{part:'02 / 项目',title:'补充项目说明（可选）',body:'在这里写下项目目标、背景或主要工作内容。简短描述就足够了，也可以留空。',hint:'填写完成后点击「下一步」。',next:'project-save'},
    'project-save':{part:'02 / 项目',title:'保存项目',body:'确认项目名称后，点击「创建项目」。项目创建成功后，工作台会自动打开项目详情。',hint:'教程会等待项目真正保存成功，不会提前跳转。'},
    'reminder-add':{part:'03 / 提醒事项',title:'为项目添加提醒',body:'在项目详情中，点击「添加提醒事项」。这样创建的提醒会自动关联当前项目。',hint:'点击页面上方的「添加提醒事项」。'},
    'reminder-title':{part:'03 / 提醒事项',title:'填写提醒内容',body:'写下具体要完成的事情，例如「整理官网首页素材」。提醒内容为必填项。',hint:'填写后点击「下一步」。',next:'reminder-project'},
    'reminder-project':{part:'03 / 提醒事项',title:'确认关联项目',body:'这里可以选择提醒所属的项目。从项目详情创建时，当前项目通常已经自动选中。',hint:'确认项目后点击「下一步」。',next:'reminder-time'},
    'reminder-time':{part:'03 / 提醒事项',title:'设置提醒时间（可选）',body:'可以为事项设置日期和时间；如果暂时不确定，也可以留空。负责人和状态等信息也可以按需调整。',hint:'确认后点击「下一步」。',next:'reminder-save'},
    'reminder-save':{part:'03 / 提醒事项',title:'保存提醒事项',body:'点击「保存提醒」完成创建。只有保存成功后，新手教程才会结束。',hint:'你可以先检查提醒内容和关联项目。'}
  };
  const NEXT={
    'team-name':'team-avatar','team-avatar':'team-save',
    'project-name':'project-description','project-description':'project-save',
    'reminder-title':'reminder-project','reminder-project':'reminder-time','reminder-time':'reminder-save'
  };
  let stage=null,guide=null,launcher=null,nextFloat=null,dim=null,spotlight=null,target=null,paused=false,locateTimer=null;
  const $=(selector,root=document)=>root.querySelector(selector);
  function clearHighlight(){
    if(target){target.classList.remove('fd-onboard-target');target=null}
    if(dim)dim.hidden=true;
    if(spotlight)spotlight.hidden=true;
    if(locateTimer){clearTimeout(locateTimer);locateTimer=null}
  }
  function ensureLayers(){
    if(!dim){
      dim=document.createElement('div');dim.className='fd-onboard-dim';dim.hidden=true;
      for(let i=0;i<4;i++){const p=document.createElement('div');p.className='fd-onboard-dim-piece';dim.appendChild(p)}
      document.body.appendChild(dim);
      spotlight=document.createElement('div');spotlight.className='fd-onboard-spotlight';spotlight.hidden=true;document.body.appendChild(spotlight);
      window.addEventListener('resize',updateSpotlight);
      window.addEventListener('scroll',updateSpotlight,true);
    }
  }
  function positionGuide(){
    if(!guide||guide.hidden)return;
    const vw=window.innerWidth,vh=window.innerHeight,g=guide.getBoundingClientRect();
    const gw=g.width||Math.min(420,vw-32),gh=g.height||220;
    if(!target){
      guide.style.left=Math.max(16,(vw-gw)/2)+'px';
      guide.style.top=Math.max(16,vh-gh-24)+'px';
      guide.style.right='auto';guide.style.bottom='auto';guide.style.transform='none';return;
    }
    const r=target.getBoundingClientRect(),gap=18,pad=16;
    const candidates=[
      {left:r.right+gap,top:r.top+(r.height-gh)/2},
      {left:r.left+(r.width-gw)/2,top:r.bottom+gap},
      {left:r.left+(r.width-gw)/2,top:r.top-gh-gap},
      {left:r.left-gw-gap,top:r.top+(r.height-gh)/2}
    ];
    const place=candidates.find(p=>p.left>=pad&&p.top>=pad&&p.left+gw<=vw-pad&&p.top+gh<=vh-pad)
      || {left:Math.min(Math.max(pad,r.left+(r.width-gw)/2),vw-gw-pad),
          top:r.bottom+gap+gh<=vh-pad?r.bottom+gap:Math.max(pad,r.top-gh-gap)};
    guide.style.left=Math.max(pad,Math.min(place.left,vw-gw-pad))+'px';
    guide.style.top=Math.max(pad,Math.min(place.top,vh-gh-pad))+'px';
    guide.style.right='auto';guide.style.bottom='auto';guide.style.transform='none';
  }
  function positionNextButton(){
    if(!nextFloat||nextFloat.hidden||!target||paused)return;
    const r=target.getBoundingClientRect(),vw=window.innerWidth,vh=window.innerHeight;
    const bw=nextFloat.offsetWidth||132,bh=nextFloat.offsetHeight||46,gap=14,pad=12;
    const g=guide&&!guide.hidden?guide.getBoundingClientRect():null;
    const overlaps=(a,b)=>a.left<b.right&&a.right>b.left&&a.top<b.bottom&&a.bottom>b.top;
    const candidates=[
      {left:r.right+gap,top:r.top+(r.height-bh)/2},
      {left:r.left+(r.width-bw)/2,top:r.bottom+gap},
      {left:r.left+(r.width-bw)/2,top:r.top-bh-gap},
      {left:r.left-bw-gap,top:r.top+(r.height-bh)/2}
    ];
    const valid=p=>{
      const box={left:p.left,top:p.top,right:p.left+bw,bottom:p.top+bh};
      return p.left>=pad&&p.top>=pad&&box.right<=vw-pad&&box.bottom<=vh-pad
        &&(!g||!overlaps(box,g));
    };
    let p=candidates.find(valid);
    if(!p){
      const corners=[
        {left:pad,top:pad},
        {left:vw-bw-pad,top:pad},
        {left:pad,top:vh-bh-pad},
        {left:vw-bw-pad,top:vh-bh-pad}
      ];
      p=corners.find(valid);
    }
    if(!p){
      // Last resort: place it just outside the guide, keeping it inside the viewport.
      p={left:Math.max(pad,Math.min(r.right-bw,vw-bw-pad)),
         top:Math.max(pad,Math.min(r.bottom+gap,vh-bh-pad))};
      if(g&&overlaps({left:p.left,top:p.top,right:p.left+bw,bottom:p.top+bh},g)){
        p.top=Math.max(pad,g.top-bh-gap);
      }
    }
    nextFloat.style.left=Math.max(pad,Math.min(p.left,vw-bw-pad))+'px';
    nextFloat.style.top=Math.max(pad,Math.min(p.top,vh-bh-pad))+'px';
  }
  function updateSpotlight(){
    if(!target||!dim||!spotlight||paused)return;
    const r=target.getBoundingClientRect(),pad=8,w=window.innerWidth,h=window.innerHeight;
    const x=Math.max(0,r.left-pad),y=Math.max(0,r.top-pad),right=Math.min(w,r.right+pad),bottom=Math.min(h,r.bottom+pad);
    const set=(el,l,t,ww,hh)=>{el.style.left=l+'px';el.style.top=t+'px';el.style.width=Math.max(0,ww)+'px';el.style.height=Math.max(0,hh)+'px'};
    set(dim.children[0],0,0,w,y);
    set(dim.children[1],0,bottom,w,h-bottom);
    set(dim.children[2],0,y,x,bottom-y);
    set(dim.children[3],right,y,w-right,bottom-y);
    spotlight.style.left=x+'px';spotlight.style.top=y+'px';
    spotlight.style.width=(right-x)+'px';spotlight.style.height=(bottom-y)+'px';
    dim.hidden=false;spotlight.hidden=false;
    positionGuide();positionNextButton();
  }
  function ensureGuide(){
    ensureLayers();
    if(guide)return;
    guide=document.createElement('section');guide.className='fd-onboard-guide';guide.hidden=true;
    guide.setAttribute('role','dialog');guide.setAttribute('aria-live','polite');
    guide.innerHTML='<div class="fd-onboard-top"><span class="fd-onboard-kicker">FUDONG WORKSPACE GUIDE</span><span class="fd-onboard-count"></span><button class="fd-onboard-close" type="button" data-guide-close aria-label="暂时关闭教程">×</button></div><div class="fd-onboard-progress"><span></span></div><h3></h3><p></p><div class="fd-onboard-actions"><button class="fd-onboard-btn" type="button" data-guide-pause>暂时关闭</button></div>';
    document.body.appendChild(guide);
    guide.addEventListener('click',e=>{
      if(e.target.closest('[data-guide-close],[data-guide-pause]')){pause();return}
    });
    nextFloat=document.createElement('button');nextFloat.className='fd-onboard-next-float';nextFloat.type='button';nextFloat.textContent='下一步 →';nextFloat.addEventListener('click',advanceField);nextFloat.hidden=true;document.body.appendChild(nextFloat);
    launcher=document.createElement('button');launcher.className='fd-onboard-launcher';launcher.type='button';launcher.textContent='继续新手教程';launcher.hidden=true;
    launcher.addEventListener('click',resume);document.body.appendChild(launcher);
  }
  function paint(){
    ensureGuide();clearHighlight();
    const data=STEPS[stage];if(!data)return;
    guide.querySelector('.fd-onboard-kicker').textContent='FUDONG WORKSPACE GUIDE · '+data.part;
    guide.querySelector('.fd-onboard-count').textContent=stage.startsWith('team-')?'1 / 3':stage.startsWith('project-')?'2 / 3':'3 / 3';
    guide.querySelector('h3').textContent=data.title;
    guide.querySelector('p').textContent=data.body+' '+data.hint;
    guide.querySelector('.fd-onboard-progress span').style.width=stage.startsWith('team-')?'33%':stage.startsWith('project-')?'66%':'100%';
    nextFloat.hidden=!data.next;
    guide.hidden=false;launcher.hidden=true;paused=false;
    guide.style.left='50%';guide.style.top='auto';guide.style.right='auto';guide.style.bottom='24px';guide.style.transform='translateX(-50%)';
    if(!TARGETS[stage])return;
    let attempts=0;
    const locate=()=>{
      if(paused||!stage)return;
      const found=$(TARGETS[stage]);
      if(found){
        target=found;target.classList.add('fd-onboard-target');
        found.scrollIntoView({behavior:'smooth',block:'center',inline:'nearest'});
        setTimeout(()=>{updateSpotlight();positionGuide();positionNextButton()},260);
        return;
      }
      if(++attempts<25)locateTimer=setTimeout(locate,120);
      else guide.querySelector('p').textContent+='（暂时没有找到该控件，请确认当前窗口已打开。）';
    };
    locateTimer=setTimeout(locate,80);
  }
  function setStage(next){stage=next;paint()}
  function pause(){paused=true;clearHighlight();if(guide)guide.hidden=true;if(nextFloat)nextFloat.hidden=true;if(launcher)launcher.hidden=false}
  function resume(){if(!stage)return;paint()}
  function advanceField(){
    const next=STEPS[stage]?.next;
    if(next)setStage(next);
  }
  function finish(){
    clearHighlight();stage=null;paused=false;
    if(guide)guide.remove();if(launcher)launcher.remove();if(nextFloat)nextFloat.remove();guide=null;launcher=null;nextFloat=null;
    const note=document.createElement('div');note.className='fd-onboard-guide';note.setAttribute('role','status');
    note.innerHTML='<div class="fd-onboard-top"><span class="fd-onboard-kicker">GUIDE COMPLETED</span><button class="fd-onboard-close" type="button" aria-label="关闭">×</button></div><h3>工作台基础流程完成！</h3><p>你已经走过团队成员、项目和提醒事项的创建流程。之后可以随时在工作台中继续完善资料。</p>';
    document.body.appendChild(note);note.querySelector('button').addEventListener('click',()=>note.remove());setTimeout(()=>note.remove(),6500);
  }
  function skipTutorial(){finish()}
  document.addEventListener('click',e=>{
    if(paused||!stage)return;
    const view=e.target.closest('[data-view]')?.dataset.view;
    if(stage==='team-nav'&&view==='team'){setTimeout(()=>setStage('team-add'),120);return}
    if(stage==='project-nav'&&view==='projects'){setTimeout(()=>setStage('project-add'),120);return}
    const action=e.target.closest('[data-action]')?.dataset.action;
    if(stage==='team-add'&&action==='edit-team-member'){setTimeout(()=>setStage('team-name'),140);return}
    if(stage==='project-add'&&action==='create-project'){setTimeout(()=>setStage('project-name'),140);return}
    if(stage==='reminder-add'&&action==='create-reminder'){setTimeout(()=>setStage('reminder-title'),140);return}
  });
  window.FDOnboarding={
    start(){setStage('team-nav')},
    teamSaved(){if(stage==='team-save')setStage('project-nav')},
    projectSaved(){if(stage==='project-save')setStage('reminder-add')},
    reminderSaved(){if(stage==='reminder-save')finish()},
    open(){if(stage)resume()},
    skip:skipTutorial
  };
})();