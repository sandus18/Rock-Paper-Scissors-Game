(function(){
  const ICONS = {
    rock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="12" cy="12" r="8"></circle></svg>',
    paper: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="5" y="4" width="14" height="16" rx="2"></rect></svg>',
    scissors: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="6" cy="6" r="3"></circle><circle cx="6" cy="18" r="3"></circle><line x1="20" y1="4" x2="8.5" y2="15.5"></line><line x1="8.5" y1="8.5" x2="20" y2="20"></line></svg>'
  };
  const BEATS = { rock: 'scissors', paper: 'rock', scissors: 'paper' };
  const LABEL = { rock: 'Rock', paper: 'Paper', scissors: 'Scissors' };

  const playerGestureEl = document.getElementById('playerGesture');
  const cpuGestureEl = document.getElementById('cpuGesture');
  const playerPlatform = document.getElementById('playerPlatform');
  const cpuPlatform = document.getElementById('cpuPlatform');
  const resultStamp = document.getElementById('resultStamp');
  const resultDetail = document.getElementById('resultDetail');
  const buttons = document.querySelectorAll('.gesture-btn');
  const toast = document.getElementById('toast');

  const scoreEls = {
    player: document.getElementById('playerScore'),
    cpu: document.getElementById('cpuScore'),
    draw: document.getElementById('drawScore')
  };

  let scores = loadScores();
  renderScores();

  let busy = false;

  buttons.forEach(btn => {
    btn.addEventListener('click', () => {
      if (busy) return;
      playRound(btn.dataset.choice);
    });
  });

  document.getElementById('resetBtn').addEventListener('click', () => {
    scores = { player: 0, cpu: 0, draw: 0 };
    saveScores();
    renderScores();
    showToast('Scoreboard reset. Good luck!');
  });

  function playRound(playerChoice){
    busy = true;
    buttons.forEach(b => b.disabled = true);

    resultStamp.classList.remove('show', 'win', 'lose', 'draw');
    resultDetail.textContent = '';
    playerPlatform.classList.add('shaking');
    cpuPlatform.classList.add('shaking');
    playerGestureEl.innerHTML = ICONS[playerChoice];

    const cycle = ['rock', 'paper', 'scissors'];
    let i = 0;
    const shakeTimer = setInterval(() => {
      cpuGestureEl.innerHTML = ICONS[cycle[i % 3]];
      i++;
    }, 90);

    setTimeout(() => {
      clearInterval(shakeTimer);
      playerPlatform.classList.remove('shaking');
      cpuPlatform.classList.remove('shaking');

      const cpuChoice = cycle[Math.floor(Math.random() * 3)];
      cpuGestureEl.innerHTML = ICONS[cpuChoice];

      const outcome = decide(playerChoice, cpuChoice);
      applyResult(outcome, playerChoice, cpuChoice);

      buttons.forEach(b => b.disabled = false);
      busy = false;
    }, 700);
  }

  function decide(player, cpu){
    if (player === cpu) return 'draw';
    return BEATS[player] === cpu ? 'win' : 'lose';
  }

  function applyResult(outcome, playerChoice, cpuChoice){
    let stampText, detailText, toastText;

    if (outcome === 'win'){
      scores.player++;
      stampText = 'YOU WIN';
      detailText = `${LABEL[playerChoice]} beats ${LABEL[cpuChoice]}`;
      toastText = '🏆 Round won! Score updated.';
    } else if (outcome === 'lose'){
      scores.cpu++;
      stampText = 'YOU LOSE';
      detailText = `${LABEL[cpuChoice]} beats ${LABEL[playerChoice]}`;
      toastText = '💻 CPU takes this round.';
    } else {
      scores.draw++;
      stampText = 'DRAW';
      detailText = `Both chose ${LABEL[playerChoice]}`;
      toastText = '🤝 It\'s a draw — go again.';
    }

    resultStamp.textContent = stampText;
    resultStamp.classList.add('show', outcome);
    resultDetail.textContent = detailText;

    saveScores();
    renderScores();
    showToast(toastText);
  }

  function renderScores(){
    scoreEls.player.textContent = scores.player;
    scoreEls.cpu.textContent = scores.cpu;
    scoreEls.draw.textContent = scores.draw;
  }

  function loadScores(){
    try {
      const raw = localStorage.getItem('mgz_rps_scores');
      if (raw) return JSON.parse(raw);
    } catch(e){}
    return { player: 0, cpu: 0, draw: 0 };
  }

  function saveScores(){
    try {
      localStorage.setItem('mgz_rps_scores', JSON.stringify(scores));
    } catch(e){}
  }

  let toastTimer;
  function showToast(msg){
    toast.textContent = msg;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('show'), 2200);
  }
})();
