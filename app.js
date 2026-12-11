(() => {
  const $ = (id) => document.getElementById(id);
  const stage = $('stageFrame');
  const hero = $('hero');
  const enemy = $('enemy');
  const duration = $('duration');
  const action = $('actionSelect');
  const sceneType = $('sceneType');
  const camera = $('cameraSelect');
  const beatList = $('beatList');
  let beats = [];
  let timer = null;
  let dragTarget = null;
  let dragOffset = {x:0,y:0};
  let playing = false;

  const labels = {punch:'Punch',kick:'Kick',block:'Block',dodge:'Dodge',counter:'Counter',throw:'Throw',aim:'Aim',shoot:'Shoot',reload:'Reload',cover:'Take cover'};
  const captions = {
    punch:'Hero steps in with a quick punch.',
    kick:'Hero pivots and throws a strong kick.',
    block:'Hero raises guard to block the attack.',
    dodge:'Hero slips sideways to avoid the strike.',
    counter:'Hero redirects the attack with a counter.',
    throw:'Hero grabs the opponent and executes a throw.',
    aim:'Hero raises their weapon and takes aim.',
    shoot:'Hero fires while keeping a stable stance.',
    reload:'Hero lowers the weapon and reloads.',
    cover:'Hero moves behind cover and stays low.'
  };

  function updateNames(){
    $('heroLabel').textContent = ($('actorName').value || 'HERO').toUpperCase();
    $('enemyLabel').textContent = ($('enemyName').value || 'ENEMY').toUpperCase();
    $('stageTitle').textContent = sceneType.value === 'shootout' ? 'Shooting scene' : 'Hand-to-hand fight';
  }
  function updateCamera(){
    stage.classList.remove('close','over','low','reaction');
    if(camera.value !== 'wide') stage.classList.add(camera.value);
    $('cameraLabel').textContent = camera.options[camera.selectedIndex].text.toUpperCase();
  }
  function updateDuration(){
    $('durationValue').textContent = duration.value + ' sec';
    $('timeReadout').textContent = '00:00 / 00:' + String(duration.value).padStart(2,'0');
  }
  function resetPositions(){
    stopPlayback();
    hero.style.left='24%'; hero.style.bottom='20%'; hero.style.transform='';
    enemy.style.left='65%'; enemy.style.bottom='20%'; enemy.style.transform='scaleX(-1)';
    $('timelineProgress').style.width='0%';
    $('timeReadout').textContent='00:00 / 00:' + String(duration.value).padStart(2,'0');
    $('statusText').textContent='Positions reset. Ready for another take.';
  }
  function flash(){
    const f=$('impactFlash'); f.classList.remove('show'); void f.offsetWidth; f.classList.add('show');
  }
  function runAction(){
    stopPlayback();
    updateNames(); updateCamera();
    const key=action.value;
    $('sceneCaption').textContent=captions[key];
    $('statusText').textContent='Running action: '+labels[key]+'.';
    hero.classList.remove('acting'); enemy.classList.remove('reacting');
    hero.style.transition='left .35s ease,bottom .35s ease,transform .35s ease';
    enemy.style.transition='left .35s ease,bottom .35s ease,transform .35s ease';
    const fight = sceneType.value === 'fight';
    const heroStart = parseFloat(hero.style.left || '24');
    const enemyStart = parseFloat(enemy.style.left || '65');
    if(key==='punch'||key==='counter'||key==='throw'||key==='kick'){
      hero.style.left=Math.min(enemyStart-9,heroStart+8)+'%';
      enemy.style.transform='scaleX(-1) rotate(12deg) translateX(18px)';
      if(key==='kick') hero.style.transform='rotate(-12deg)';
      flash();
    }else if(key==='block'){hero.style.transform='rotate(-9deg)';}
    else if(key==='dodge'){hero.style.left=Math.max(4,heroStart-7)+'%';hero.style.transform='rotate(-8deg)';}
    else if(key==='aim'||key==='shoot'){hero.style.transform='rotate(-3deg)'; if(key==='shoot') flash();}
    else if(key==='reload'){hero.style.transform='rotate(5deg)';}
    else if(key==='cover'){hero.style.bottom='12%';hero.style.transform='scaleY(.78)';}
    if(!fight && ['punch','kick','throw','counter'].includes(key)) $('statusText').textContent='Melee action previewed in shooting scene mode.';
    setTimeout(()=>{hero.style.transform='';enemy.style.transform='scaleX(-1)';},700);
  }
  function stopPlayback(){
    if(timer){clearInterval(timer);timer=null;}
    playing=false;$('playButton').textContent='▶ Play scene';
  }
  function playScene(){
    if(playing){stopPlayback();return;}
    playing=true;$('playButton').textContent='Ⅱ Pause scene';
    const total=Number(duration.value)*1000,started=Date.now();
    runAction();
    playing=true;$('playButton').textContent='Ⅱ Pause scene';
    timer=setInterval(()=>{
      const elapsed=Math.min(Date.now()-started,total);
      $('timelineProgress').style.width=(elapsed/total*100)+'%';
      const seconds=Math.floor(elapsed/1000);
      $('timeReadout').textContent='00:'+String(seconds).padStart(2,'0')+' / 00:'+String(duration.value).padStart(2,'0');
      if(elapsed>=total){stopPlayback();$('statusText').textContent='Scene preview complete.';}
    },50);
  }
  function renderBeats(){
    beatList.innerHTML='';
    if(!beats.length){const e=document.createElement('div');e.className='empty-state';e.textContent='Your action beats will appear here.';beatList.append(e);return;}
    beats.forEach((beat,index)=>{
      const item=document.createElement('div');item.className='beat-item';
      const number=document.createElement('span');number.className='beat-number';number.textContent=String(index+1).padStart(2,'0');
      const copy=document.createElement('div');copy.className='beat-copy';
      const title=document.createElement('strong');title.textContent=beat.label;
      const small=document.createElement('small');small.textContent=beat.camera+' · '+beat.duration+' sec';
      copy.append(title,small);
      const remove=document.createElement('button');remove.className='remove-beat';remove.textContent='×';remove.title='Remove beat';remove.addEventListener('click',()=>{beats.splice(index,1);renderBeats();});
      item.append(number,copy,remove);beatList.append(item);
    });
  }
  function addBeat(){
    beats.push({action:action.value,label:labels[action.value],camera:camera.options[camera.selectedIndex].text,duration:Math.max(1,Math.round(Number(duration.value)/Math.max(1,beats.length+1)))});
    renderBeats();$('statusText').textContent='Added '+labels[action.value]+' to the scene sequence.';
  }
  function makePrompt(){
    const heroName=$('actorName').value||'hero';
    const enemyName=$('enemyName').value||'opponent';
    const list=beats.length?beats:[{action:action.value,label:labels[action.value],camera:camera.options[camera.selectedIndex].text,duration:Number(duration.value)}];
    const sequence=list.map((b,i)=>'Shot '+(i+1)+' ('+b.duration+' seconds): '+heroName+' performs '+b.label.toLowerCase()+'. Camera: '+b.camera+'.').join('\n');
    return 'Create a coherent '+(sceneType.value==='fight'?'2D animated hand-to-hand action':'cinematic shooting')+' scene. '+heroName+' faces '+enemyName+'. Keep character appearance, clothing, proportions, and screen direction consistent across every shot.\n'+sequence+'\nUse clear readable choreography, believable weight and reactions, controlled camera movement, and no sudden character or costume changes.';
  }
  async function copyPrompt(){
    const prompt=makePrompt();
    try{await navigator.clipboard.writeText(prompt);$('copyStatus').textContent='Prompt copied. Paste it into Google Flow.';}
    catch(e){const area=document.createElement('textarea');area.value=prompt;document.body.append(area);area.select();document.execCommand('copy');area.remove();$('copyStatus').textContent='Prompt copied. Paste it into Google Flow.';}
  }

  $('playButton').addEventListener('click',playScene);
  $('stepButton').addEventListener('click',runAction);
  $('resetButton').addEventListener('click',resetPositions);
  $('addBeatButton').addEventListener('click',addBeat);
  $('copyPromptButton').addEventListener('click',copyPrompt);
  $('actorName').addEventListener('input',updateNames);
  $('enemyName').addEventListener('input',updateNames);
  sceneType.addEventListener('change',updateNames);
  camera.addEventListener('change',updateCamera);
  duration.addEventListener('input',updateDuration);
  action.addEventListener('change',()=>{$('sceneCaption').textContent=captions[action.value];});

  [hero,enemy].forEach(el=>{
    el.addEventListener('pointerdown',event=>{
      if(event.button!==0)return;
      dragTarget=el;el.setPointerCapture(event.pointerId);
      const rect=el.getBoundingClientRect();dragOffset.x=event.clientX-rect.left;dragOffset.y=event.clientY-rect.top;
    });
    el.addEventListener('pointermove',event=>{
      if(dragTarget!==el)return;
      const rect=stage.getBoundingClientRect();
      const x=Math.max(0,Math.min(rect.width-el.offsetWidth,event.clientX-rect.left-dragOffset.x));
      const y=Math.max(0,Math.min(rect.height-el.offsetHeight,event.clientY-rect.top-dragOffset.y));
      el.style.left=(x/rect.width*100)+'%';el.style.bottom='auto';el.style.top=(y/rect.height*100)+'%';
    });
    el.addEventListener('pointerup',()=>{dragTarget=null;});
    el.addEventListener('pointercancel',()=>{dragTarget=null;});
  });
  updateNames();updateCamera();updateDuration();$('sceneCaption').textContent=captions[action.value];
})();