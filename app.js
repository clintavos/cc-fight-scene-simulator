(() => {
  const $ = (id) => document.getElementById(id);
  const stage = $('stageFrame');
  const hero = $('hero');
  const enemy = $('enemy');
  const sceneType = $('sceneType');
  const actionSelect = $('actionSelect');
  const cameraSelect = $('cameraSelect');
  const duration = $('duration');
  const beatList = $('beatList');
  const actionLabels = {
    punch:'Punch', kick:'Kick', block:'Block', dodge:'Dodge', counter:'Counter', throw:'Throw',
    aim:'Aim weapon', shoot:'Fire weapon', reload:'Reload', cover:'Take cover', moveShoot:'Move while firing'
  };
  const actionDescriptions = {
    punch:'throws one clear punch toward the opponent',
    kick:'delivers one controlled kick toward the opponent',
    block:'raises their guard to block an incoming attack',
    dodge:'moves aside to avoid an incoming attack',
    counter:'blocks and immediately counters the opponent',
    throw:'grapples the opponent and performs a controlled throw',
    aim:'raises their weapon and aims at the target',
    shoot:'fires a short, controlled burst toward the target',
    reload:'lowers the weapon and visibly reloads',
    cover:'moves behind nearby cover and stays protected',
    moveShoot:'moves tactically while firing toward the target'
  };
  const actionCaptions = {
    punch:'The hero steps in and throws a punch.',
    kick:'The hero pivots and delivers a kick.',
    block:'The hero raises their guard to block.',
    dodge:'The hero slips aside to avoid the attack.',
    counter:'The hero blocks and counters.',
    throw:'The hero grabs the opponent and performs a throw.',
    aim:'The hero raises their weapon and takes aim.',
    shoot:'The hero fires toward the target.',
    reload:'The hero pauses to reload.',
    cover:'The hero moves into cover.',
    moveShoot:'The hero advances while firing.'
  };
  const actionNames = Object.keys(actionLabels);
  let beats = [];
  let currentStep = 0;
  let timer = null;
  let playing = false;
  let lastBeatIndex = -1;
  let dragTarget = null;
  let dragOffset = {x:0,y:0};

  function isShooting() { return sceneType.value === 'shootout'; }
  function updateNames() {
    const heroName = ($('actorName').value || 'HERO').trim();
    const enemyName = ($('enemyName').value || 'ENEMY').trim();
    $('heroLabel').textContent = heroName.toUpperCase();
    $('enemyLabel').textContent = enemyName.toUpperCase();
    $('stageTitle').textContent = isShooting() ? 'Shooting / tactical action' : 'Hand-to-hand fight';
    $('summaryTitle').textContent = heroName.toUpperCase() + ' VS. ' + enemyName.toUpperCase();
    $('summaryEnvironment').textContent = $('environment').value.trim() || 'Setting not specified';
  }
  function buildActionOptions() {
    const preferred = isShooting()
      ? ['aim','shoot','reload','cover','moveShoot']
      : ['punch','kick','block','dodge','counter','throw'];
    const previous = actionSelect.value;
    actionSelect.innerHTML = '';
    preferred.forEach(key => {
      const option = document.createElement('option');
      option.value = key;
      option.textContent = actionLabels[key];
      actionSelect.append(option);
    });
    if (preferred.includes(previous)) actionSelect.value = previous;
    $('sceneCaption').textContent = 'Choose an action and add it to your sequence.';
  }
  function updateCamera(value) {
    const camera = value || 'Wide shot';
    stage.classList.remove('close','over','low','reaction');
    if (camera === 'Close-up') stage.classList.add('close');
    if (camera === 'Over-the-shoulder shot') stage.classList.add('over');
    if (camera === 'Low-angle shot') stage.classList.add('low');
    if (camera === 'Enemy reaction shot') stage.classList.add('reaction');
    $('cameraLabel').textContent = camera.toUpperCase();
  }
  function updateDuration() {
    $('durationValue').textContent = duration.value + ' seconds';
    $('timeReadout').textContent = '00:00 / 00:' + String(duration.value).padStart(2,'0');
  }
  function formatTime(seconds) {
    const whole = Math.floor(Math.max(0, seconds));
    return '00:' + String(whole).padStart(2,'0');
  }
  function flashImpact() {
    const flash = $('impactFlash');
    flash.classList.remove('show');
    void flash.offsetWidth;
    flash.classList.add('show');
  }
  function clearActionClasses() {
    actionNames.forEach(key => { hero.classList.remove('action-' + key); });
    enemy.classList.remove('recoil');
  }
  function applyBeat(beat, index) {
    if (!beat) return;
    clearActionClasses();
    updateCamera(beat.camera);
    hero.classList.add('action-' + beat.action);
    if (['punch','kick','counter','throw'].includes(beat.action)) {
      enemy.classList.add('recoil');
      flashImpact();
    } else if (beat.action === 'shoot') {
      flashImpact();
    }
    $('sceneCaption').textContent = (index + 1) + '. ' + actionCaptions[beat.action];
    $('timelineTitle').textContent = 'Action ' + (index + 1) + ' of ' + beats.length + ': ' + actionLabels[beat.action];
    $('statusText').textContent = 'Previewing action ' + (index + 1) + ' — ' + actionLabels[beat.action] + '.';
  }
  function resetPositions() {
    stopPlayback(false);
    hero.style.left = '24%'; hero.style.bottom = '20%'; hero.style.top = 'auto'; hero.style.transform = '';
    enemy.style.left = '65%'; enemy.style.bottom = '20%'; enemy.style.top = 'auto'; enemy.style.transform = 'scaleX(-1)';
    clearActionClasses();
    $('timelineProgress').style.width = '0%';
    updateDuration();
    $('timelineTitle').textContent = 'Ready to preview';
    $('sceneCaption').textContent = 'Character positions reset.';
    $('statusText').textContent = 'Positions reset. Your scene is ready.';
  }
  function renderBeats() {
    beatList.innerHTML = '';
    $('beatCount').textContent = beats.length + (beats.length === 1 ? ' action' : ' actions');
    $('summaryBeatCount').textContent = String(beats.length);
    if (!beats.length) {
      const empty = document.createElement('div');
      empty.className = 'empty-state';
      empty.textContent = 'No actions yet. Add your first action above.';
      beatList.append(empty);
      return;
    }
    beats.forEach((beat, index) => {
      const item = document.createElement('div');
      item.className = 'beat-item';
      const number = document.createElement('span');
      number.className = 'beat-number';
      number.textContent = String(index + 1).padStart(2,'0');
      const copy = document.createElement('div');
      copy.className = 'beat-copy';
      const title = document.createElement('strong');
      title.textContent = actionLabels[beat.action];
      const small = document.createElement('small');
      small.textContent = beat.camera;
      copy.append(title, small);
      const reorder = document.createElement('div');
      reorder.className = 'reorder-controls';
      const up = document.createElement('button');
      up.type = 'button'; up.textContent = '↑'; up.title = 'Move action up'; up.disabled = index === 0;
      up.addEventListener('click', () => moveBeat(index, -1));
      const down = document.createElement('button');
      down.type = 'button'; down.textContent = '↓'; down.title = 'Move action down'; down.disabled = index === beats.length - 1;
      down.addEventListener('click', () => moveBeat(index, 1));
      reorder.append(up, down);
      const remove = document.createElement('button');
      remove.type = 'button'; remove.className = 'remove-beat'; remove.textContent = '×'; remove.title = 'Remove action';
      remove.addEventListener('click', () => { beats.splice(index,1); renderBeats(); });
      item.append(number, copy, reorder, remove);
      beatList.append(item);
    });
  }
  function moveBeat(index, direction) {
    const newIndex = index + direction;
    if (newIndex < 0 || newIndex >= beats.length) return;
    const [beat] = beats.splice(index,1);
    beats.splice(newIndex,0,beat);
    renderBeats();
  }
  function addBeat() {
    const key = actionSelect.value;
    beats.push({ action:key, camera:cameraSelect.value });
    renderBeats();
    $('sceneCaption').textContent = actionCaptions[key] + ' Added to your sequence.';
    $('statusText').textContent = 'Added ' + actionLabels[key] + ' to your scene.';
  }
  function makePrompt() {
    const heroName = ($('actorName').value || 'HERO').trim();
    const enemyName = ($('enemyName').value || 'ENEMY').trim();
    const setting = ($('environment').value || 'an atmospheric action setting').trim();
    const style = $('visualStyle').value;
    const kind = isShooting() ? 'tactical shooting action' : 'hand-to-hand fight action';
    const total = Number(duration.value);
    const list = beats.length ? beats : [{action:actionSelect.value,camera:cameraSelect.value}];
    const secondsPerBeat = total / list.length;
    const sequence = list.map((beat,index) => {
      const length = secondsPerBeat.toFixed(1).replace(/\.0$/,'');
      return 'SHOT ' + (index + 1) + ' (' + length + ' seconds) — ' + beat.camera + ': ' +
        heroName + ' ' + actionDescriptions[beat.action] + ' involving ' + enemyName + '.';
    }).join('\n');
    return 'Create a coherent ' + style + ' video showing a ' + kind + '.\n\n' +
      'CHARACTERS: ' + heroName + ' is the main character. ' + enemyName + ' is the opponent. Keep both characters visually consistent in face, body shape, clothing, colors, and proportions throughout every shot. Do not change or replace either character.\n\n' +
      'SETTING: ' + setting + '. Keep the location and lighting consistent across the sequence.\n\n' +
      'ACTION SEQUENCE — total target duration: ' + total + ' seconds\n' + sequence + '\n\n' +
      'DIRECTION: Make each action readable and physically clear, with believable movement, weight, spacing, and reactions. Preserve screen direction and character positions between cuts. Use the specified camera angle for each shot. Keep the choreography continuous, avoid adding unlisted actions, and do not add titles, subtitles, logos, or extra characters. This prompt is a plan for a video generation tool; generate the actual footage in Google Flow.';
  }
  function goToStep(step) {
    if (step < 0 || step > 3) return;
    if (step >= 2 && beats.length === 0) {
      $('stepDescription').textContent = 'Add at least one action beat before you preview the scene.';
      $('statusText').textContent = 'Add an action first, then continue to preview.';
      currentStep = 1;
      updateStepUI();
      return;
    }
    currentStep = step;
    if (currentStep === 2) updateSummary();
    if (currentStep === 3) $('promptOutput').value = makePrompt();
    updateStepUI();
  }
  function updateStepUI() {
    document.querySelectorAll('[data-pane]').forEach(pane => {
      const active = Number(pane.dataset.pane) === currentStep;
      pane.hidden = !active;
      pane.classList.toggle('active',active);
    });
    document.querySelectorAll('.step-tab').forEach(tab => {
      const index = Number(tab.dataset.step);
      tab.classList.toggle('active',index === currentStep);
      tab.classList.toggle('done',index < currentStep);
      tab.setAttribute('aria-current',index === currentStep ? 'step' : 'false');
    });
    const titles = [
      ['STEP 1 OF 4','Set up your scene','Start with the characters and where the action takes place.'],
      ['STEP 2 OF 4','Build your action sequence','Add each move in the order you want it to happen.'],
      ['STEP 3 OF 4','Preview your scene','Watch the action beats play in order and adjust the timing.'],
      ['STEP 4 OF 4','Create your Google Flow prompt','Copy these instructions into Google Flow to generate your video clips.']
    ];
    $('stepEyebrow').textContent = titles[currentStep][0];
    $('stepTitle').textContent = titles[currentStep][1];
    $('stepDescription').textContent = titles[currentStep][2];
    $('stepProgressText').textContent = 'Step ' + (currentStep + 1) + ' of 4';
    $('backButton').disabled = currentStep === 0;
    $('nextButton').hidden = currentStep === 3;
    $('nextButton').textContent = ['Next: Choreography →','Next: Preview →','Next: Flow prompt →'][currentStep];
    if (currentStep === 3) $('statusText').textContent = 'Your prompt is ready to copy into Google Flow.';
  }
  function updateSummary() {
    updateNames();
    $('summaryBeatCount').textContent = String(beats.length);
    $('timelineTitle').textContent = beats.length + (beats.length === 1 ? ' action beat' : ' action beats') + ' ready';
    $('sceneCaption').textContent = beats.length ? 'Press Play full sequence to preview your actions.' : 'Add actions to your scene first.';
    $('cameraLabel').textContent = beats.length ? beats[0].camera.toUpperCase() : 'WIDE SHOT';
    $('timelineProgress').style.width = '0%';
    updateDuration();
  }
  function stopPlayback(completed = false) {
    if (timer) { clearInterval(timer); timer = null; }
    playing = false;
    $('playButton').textContent = '▶ Play full sequence';
    $('stageState').textContent = completed ? 'COMPLETE' : 'READY';
    if (completed) {
      $('statusText').textContent = 'Preview complete. You can replay it or continue to your Flow prompt.';
      $('timelineTitle').textContent = 'Preview complete';
      $('timelineProgress').style.width = '100%';
    }
  }
  function playScene() {
    if (playing) { stopPlayback(false); $('statusText').textContent = 'Preview paused.'; return; }
    if (!beats.length) { goToStep(1); return; }
    const totalMs = Number(duration.value) * 1000;
    const beatMs = totalMs / beats.length;
    const started = Date.now();
    lastBeatIndex = -1;
    playing = true;
    $('playButton').textContent = 'Ⅱ Pause preview';
    $('stageState').textContent = 'PLAYING';
    $('statusText').textContent = 'Playing your action sequence.';
    timer = setInterval(() => {
      const elapsed = Math.min(Date.now() - started,totalMs);
      const progress = elapsed / totalMs;
      $('timelineProgress').style.width = (progress * 100) + '%';
      $('timeReadout').textContent = formatTime(elapsed / 1000) + ' / ' + formatTime(Number(duration.value));
      const index = Math.min(beats.length - 1,Math.floor(elapsed / beatMs));
      if (index !== lastBeatIndex) {
        lastBeatIndex = index;
        applyBeat(beats[index],index);
      }
      if (elapsed >= totalMs) {
        stopPlayback(true);
        $('timeReadout').textContent = formatTime(Number(duration.value)) + ' / ' + formatTime(Number(duration.value));
      }
    },50);
  }
  async function copyPrompt() {
    const prompt = $('promptOutput').value || makePrompt();
    try {
      await navigator.clipboard.writeText(prompt);
      $('copyStatus').textContent = 'Copied! Open Google Flow and paste the prompt into your video prompt box.';
    } catch (error) {
      const area = document.createElement('textarea');
      area.value = prompt;
      document.body.append(area);
      area.select();
      const copied = document.execCommand('copy');
      area.remove();
      $('copyStatus').textContent = copied
        ? 'Copied! Open Google Flow and paste the prompt into your video prompt box.'
        : 'Select the prompt text above and copy it manually.';
    }
  }

  $('nextButton').addEventListener('click',() => goToStep(currentStep + 1));
  $('backButton').addEventListener('click',() => goToStep(currentStep - 1));
  $('editSceneButton').addEventListener('click',() => goToStep(0));
  document.querySelectorAll('.step-tab').forEach(tab => tab.addEventListener('click',() => goToStep(Number(tab.dataset.step))));
  $('addBeatButton').addEventListener('click',addBeat);
  $('playButton').addEventListener('click',playScene);
  $('resetButton').addEventListener('click',resetPositions);
  $('copyPromptButton').addEventListener('click',copyPrompt);
  $('actorName').addEventListener('input',updateNames);
  $('enemyName').addEventListener('input',updateNames);
  $('environment').addEventListener('input',updateNames);
  sceneType.addEventListener('change',() => { buildActionOptions(); updateNames(); });
  duration.addEventListener('input',updateDuration);

  [hero,enemy].forEach(el => {
    el.addEventListener('pointerdown',event => {
      if (event.button !== 0) return;
      dragTarget = el;
      el.setPointerCapture(event.pointerId);
      const rect = el.getBoundingClientRect();
      dragOffset.x = event.clientX - rect.left;
      dragOffset.y = event.clientY - rect.top;
    });
    el.addEventListener('pointermove',event => {
      if (dragTarget !== el) return;
      const rect = stage.getBoundingClientRect();
      const x = Math.max(0,Math.min(rect.width - el.offsetWidth,event.clientX - rect.left - dragOffset.x));
      const y = Math.max(0,Math.min(rect.height - el.offsetHeight,event.clientY - rect.top - dragOffset.y));
      el.style.left = (x / rect.width * 100) + '%';
      el.style.bottom = 'auto';
      el.style.top = (y / rect.height * 100) + '%';
    });
    el.addEventListener('pointerup',() => { dragTarget = null; });
    el.addEventListener('pointercancel',() => { dragTarget = null; });
  });

  buildActionOptions();
  updateNames();
  updateDuration();
  renderBeats();
  updateStepUI();
})();