/* FDCS Workbench · first-run guide (kept separate from the application core) */
(()=> {
  'use strict';
  const TARGETS = {
    'team-nav':'#mainNav [data-view="team"]',
    'team-add':'#appView .page-head [data-action="edit-team-member"], #appView [data-action="edit-team-member"]:not([data-id])',
    'team-form':'#teamMemberForm button[type="submit"]',
    'project-nav':'#mainNav [data-view="projects"]',
    'project-add':'#appView .page-head [data-action="create-project"], #appView [data-action="create-project"]',
    'project-form':'#projectForm button[type="submit"]',
    'reminder-add':'#appView .page-head [data-action="create-reminder"], #appView [data-action="create-reminder"]',
    'reminder-form':'#reminderForm button[type="submit"]'
  };
  const COPY = {
    'team-nav':['01 / TEAM','先添加团队','先建立团队成员名册。之后创建项目和提醒事项时，就可以直接选择负责人，也能维护每位成员的多个职务。','点击左侧「团队管理」进入下一步。','进入团队管理'],
    'team-intro':['01 / TEAM','团队成员管理','这里集中维护成员姓名、头像和职务。先添加一位成员即可；如果暂时没有团队，也可以跳过。','下一步会带你找到「添加成员」入口。','找到添加成员'],
    'team-add':['01 / TEAM','添加一位成员','点击这里添加团队成员。成员资料保存后，就可以在项目和提醒事项中分配负责人。','点击「添加成员」打开表单。','我来添加成员'],
    'team-form':['01 / TEAM','填写成员资料','在弹出的窗口填写成员姓名，可选上传头像，然后点击「保存成员」。完成后教程会自动进入项目部分。','也可以暂时跳过成员录入，继续了解工作台。','跳过此步'],
    'project-nav':['02 / PROJECT','创建项目','项目是持续性工作的归属空间。先进入项目分类，创建一个项目，后续提醒事项就能关联到它。','点击左侧「项目分类」。','进入项目分类'],
    'project-intro':['02 / PROJECT','项目是工作的容器','每个项目可以记录名称、说明、负责人、团队、标签和颜色。教程会带你创建一份示例项目。','下一步定位创建入口。','找到创建项目'],
    'project-add':['02 / PROJECT','新建项目','点击页面上方的「新建项目」，填写项目名称和说明。负责人可以稍后再设置。','创建成功后会自动进入项目详情。','创建项目'],
    'project-form':['02 / PROJECT','完善项目资料','填写项目名称即可创建；描述、负责人、标签和颜色都可以按需填写。保存后，教程会继续引导你创建项目提醒。','也可以暂时跳过本步。','跳过此步'],
    'reminder-add':['03 / REMINDER','给项目添加提醒','项目已经建立。现在点击「添加提醒事项」，把具体待办放进项目里，并设置时间、负责人和状态。','从项目详情创建的提醒会自动关联当前项目。','添加提醒事项'],
    'reminder-form':['03 / REMINDER','设置提醒内容','填写提醒内容，可以设置日期时间、负责人和状态。确认关联项目后保存即可。','保存后，新手教程就完成啦。','我知道了']
  };
  let stage=null, target=null, guide=null, launcher=null, paused=false, dim=null, spotlight=null;
  const $=(s,root=document)=>root.querySelector(s);
  function clearTarget(){if(target){target.classList.remove('fd-onboard-target');target=null}if(dim)dim.hidden=true;if(spotlight)spotlight.hidden=true}
  function updateSpotlight(){
    if(!target||!dim||!spotlight||paused)return;
    const r=target.getBoundingClientRect(),pad=8,w=window.innerWidth,h=window.innerHeight;
    const x=Math.max(0,r.left-pad),y=Math.max(0,r.top-pad),right=Math.min(w,r.right+pad),bottom=Math.min(h,r.bottom+pad);
    const pieces=dim.children;
    const set=(el,left,top,width,height)=>{el.style.left=left+'px';el.style.top=top+'px';el.style.width=Math.max(0,width)+'px';el.style.height=Math.max(0,height)+'px'};
    set(pieces[0],0,0,w,y);set(pieces[1],0,bottom,w,h-bottom);set(pieces[2],0,y,x,bottom-y);set(pieces[3],right,y,w-right,bottom-y);
    spotlight.style.left=x+'px';spotlight.style.top=y+'px';spotlight.style.width=(right-x)+'px';spotlight.style.height=(bottom-y)+'px';
    dim.hidden=false;spotlight.hidden=false;
  }
  function ensureUI(){
    if(!dim){
      dim=document.createElement('div');dim.className='fd-onboard-dim';dim.hidden=true;
      for(let i=0;i<4;i++){const piece=document.createElement('div');piece.className='fd-onboard-dim-piece';dim.appendChild(piece)}
      document.body.appendChild(dim);
      spotlight=document.createElement('div');spotlight.className='fd-onboard-spotlight';spotlight.hidden=true;document.body.appendChild(spotlight);
      window.addEventListener('resize',updateSpotlight);window.addEventListener('scroll',updateSpotlight,true);
    }
    if(!guide){
      guide=document.createElement('section');guide.className='fd-onboard-guide';guide.hidden=true;guide.setAttribute('role','dialog');guide.setAttribute('aria-live','polite');
      guide.innerHTML='<div class="fd-onboard-top"><span class="fd-onboard-kicker">FUDONG WORKSPACE GUIDE</span><span class="fd-onboard-count"></span><button class="fd-onboard-close" type="button" data-guide-close aria-label="暂时关闭教程">×</button></div><div class="fd-onboard-progress"><span></span></div><h3></h3><p></p><div class="fd-onboard-actions"><button class="fd-onboard-btn" type="button" data-guide-skip>暂时跳过</button><div class="fd-onboard-actions-right"><button class="fd-onboard-btn primary" type="button" data-guide-next>下一步 →</button></div></div>';
      document.body.appendChild(guide);
      guide.addEventListener('click',e=>{
        if(e.target.closest('[data-guide-close]')){pause();return}
        if(e.target.closest('[data-guide-skip]')){skipStage();return}
        if(e.target.closest('[data-guide-next]')){advance();return}
      });
    }
    if(!launcher){
      launcher=document.createElement('button');launcher.className='fd-onboard-launcher';launcher.type='button';launcher.textContent='继续新手教程';
      launcher.hidden=true;launcher.addEventListener('click',resume);document.body.appendChild(launcher);
    }
  }
  function paint(){
    ensureUI();clearTarget();
    const data=COPY[stage];if(!data){finish();return}
    const [kicker,title,body,hint,button]=data;
    guide.querySelector('.fd-onboard-kicker').textContent='FUDONG WORKSPACE GUIDE · '+kicker;
    guide.querySelector('.fd-onboard-count').textContent=({ 'team-nav':'1 / 3','team-intro':'1 / 3','team-add':'1 / 3','team-form':'1 / 3','project-nav':'2 / 3','project-intro':'2 / 3','project-add':'2 / 3','project-form':'2 / 3','reminder-add':'3 / 3','reminder-form':'3 / 3'})[stage]||'';
    guide.querySelector('h3').textContent=title;
    guide.querySelector('p').textContent=body+' '+hint;
    guide.querySelector('.fd-onboard-progress span').style.width=stage.startsWith('team')?'33%':stage.startsWith('project')?'66%':'100%';
    guide.querySelector('[data-guide-next]').textContent=button;
    guide.querySelector('[data-guide-skip]').textContent=stage.endsWith('-form')?'稍后再做':'跳过此步';
    guide.querySelector('[data-guide-next]').hidden=stage.endsWith('-form');
    guide.hidden=false;launcher.hidden=true;paused=false;
    const selector=TARGETS[stage];
    if(selector){
      let attempts=0;
      const locate=()=>{
        if(paused||stage!==Object.keys(TARGETS).find(key=>TARGETS[key]===selector))return;
        const found=$(selector);
        if(found){target=found;target.classList.add('fd-onboard-target');found.scrollIntoView({behavior:'smooth',block:'center',inline:'nearest'});setTimeout(updateSpotlight,220);return}
        if(++attempts<12)setTimeout(locate,100);
      };
      setTimeout(locate,40);
    }
  }
  function setStage(next){stage=next;paint()}
  function pause(){paused=true;clearTarget();if(guide)guide.hidden=true;if(launcher)launcher.hidden=false}
  function resume(){if(!stage)return;paused=false;paint()}
  function skipStage(){
    if(stage==='team-nav'||stage==='team-intro'||stage==='team-add'||stage==='team-form'){setStage('project-nav');return}
    if(stage==='project-nav'||stage==='project-intro'||stage==='project-add'||stage==='project-form'){finish();return}
    if(stage==='reminder-add'||stage==='reminder-form'){finish();return}
  }
  function advance(){
    const next=({'team-intro':'team-add','project-intro':'project-add'})[stage];
    if(next){setStage(next);return}
    if(stage==='reminder-form')finish();
  }
  function finish(){
    clearTarget();stage=null;paused=false;if(guide)guide.remove();if(launcher)launcher.remove();guide=null;launcher=null;
    const note=document.createElement('div');note.className='fd-onboard-guide';note.setAttribute('role','status');
    note.innerHTML='<div class="fd-onboard-top"><span class="fd-onboard-kicker">GUIDE COMPLETED</span><button class="fd-onboard-close" type="button" aria-label="关闭">×</button></div><h3>工作台基础流程已完成！</h3><p>你已经了解团队、项目和提醒事项之间的关系。之后可以从各个页面继续完善自己的工作空间。</p>';
    document.body.appendChild(note);note.querySelector('button').addEventListener('click',()=>note.remove());setTimeout(()=>note.remove(),6500);
  }
  document.addEventListener('click',e=>{
    if(paused||!stage)return;
    const view=e.target.closest('[data-view]');
    if(stage==='team-nav'&&view?.dataset.view==='team'){setTimeout(()=>setStage('team-intro'),80);return}
    if(stage==='project-nav'&&view?.dataset.view==='projects'){setTimeout(()=>setStage('project-intro'),80);return}
    const action=e.target.closest('[data-action]')?.dataset.action;
    if(stage==='team-add'&&action==='edit-team-member'){setTimeout(()=>setStage('team-form'),80);return}
    if(stage==='project-add'&&action==='create-project'){setTimeout(()=>setStage('project-form'),80);return}
    if(stage==='reminder-add'&&action==='create-reminder'){setTimeout(()=>setStage('reminder-form'),80);return}
  });
  window.FDOnboarding={
    start(){setStage('team-nav')},
    teamSaved(){if(stage==='team-form')setStage('project-nav')},
    projectSaved(){if(stage==='project-form')setStage('reminder-add')},
    reminderSaved(){if(stage==='reminder-form')finish()},
    open(){if(stage)resume()}
  };
})();