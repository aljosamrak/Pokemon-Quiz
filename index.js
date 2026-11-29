/* --- GAME STATE --- */
let gameState = {
    quizzesManifest: [],
    loadedQuizzes: {},
    currentQuizId: null,
    currentQuizData: null,
    currentQuestionIndex: 0,
    selectedStarter: typeof STARTER_PRESETS !== 'undefined' ? STARTER_PRESETS[0] : null,
    score: 0,
    correctCount: 0,
    capturedPokemon: [],
    escapedQuestions: [],
    isRematchMode: false,
    attemptsOnCurrent: 0,
    musicEnabled: false,
    sfxEnabled: true,
    badgesEarned: JSON.parse(localStorage.getItem('pk_badges_earned') || '{}')
};

window.addEventListener('DOMContentLoaded', () => {
    loadExternalManifest();
});

async function loadExternalManifest() {
    try {
        const res = await fetch('quizzes/index.json');
        if (!res.ok) throw new Error(`HTTP ${res.status}`);

        const manifest = await res.json();
        if (Array.isArray(manifest)) {
            gameState.quizzesManifest = manifest;
            renderGymMap(); // Draws the gyms immediately from quizzes/index.json

            // Pre-load each gym's individual question file in the background
            await Promise.all(manifest.map(async (q) => {
                const filePath = q.file || `quizzes/${q.id}.json`;
                const qRes = await fetch(filePath);
                if (qRes.ok) {
                    const qData = await qRes.json();
                    gameState.loadedQuizzes[qData.id] = qData;
                }
            }));
        }
    } catch (e) {
        console.error('Error cargando quizzes/index.json:', e);
        document.getElementById('gym-grid').innerHTML = `
            <p style="text-align:center; padding: 20px;">
                ⚠️ No se pudo cargar <strong>quizzes/index.json</strong>.<br>
                Si abriste el archivo directamente (<code>file://</code>), usa un servidor local (como Live Server) o carga los JSON abajo.
            </p>`;
    }
}

/* --- WEB AUDIO SYNTHESIZER (100% Native Chiptune & SFX) --- */
let audioCtx = null;
let musicInterval = null;

function initAudio() {
    if (!audioCtx) {
        audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }
    if (audioCtx.state === 'suspended') {
        audioCtx.resume();
    }
}

function toggleMusic() {
    initAudio();
    gameState.musicEnabled = !gameState.musicEnabled;
    document.getElementById('music-status').innerText = gameState.musicEnabled ? 'ON' : 'OFF';
    if (gameState.musicEnabled) {
        startChiptuneLoop();
    } else {
        stopChiptuneLoop();
    }
}

function toggleSfx() {
    gameState.sfxEnabled = !gameState.sfxEnabled;
    document.getElementById('sfx-status').innerText = gameState.sfxEnabled ? 'ON' : 'OFF';
}

function playTone(freq, duration, type = 'square', vol = 0.05) {
    if (!gameState.sfxEnabled || !audioCtx) return;
    try {
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = type;
        osc.frequency.value = freq;
        gain.gain.setValueAtTime(vol, audioCtx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.00001, audioCtx.currentTime + duration);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start();
        osc.stop(audioCtx.currentTime + duration);
    } catch(e) {}
}

function playSfx(type) {
    if (!gameState.sfxEnabled) return;
    initAudio();
    if (type === 'throw') {
        playTone(300, 0.2, 'sine', 0.08);
        setTimeout(() => playTone(600, 0.3, 'sine', 0.1), 150);
    } else if (type === 'catch') {
        playTone(523.25, 0.1, 'square', 0.08);
        setTimeout(() => playTone(659.25, 0.1, 'square', 0.08), 100);
        setTimeout(() => playTone(783.99, 0.2, 'square', 0.1), 200);
    } else if (type === 'wrong') {
        playTone(120, 0.3, 'sawtooth', 0.1);
    } else if (type === 'evolve') {
        [440, 554.37, 659.25, 880, 1108.73].forEach((f, i) => {
            setTimeout(() => playTone(f, 0.15, 'triangle', 0.1), i * 100);
        });
    } else if (type === 'victory') {
        [523.25, 523.25, 523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
            setTimeout(() => playTone(f, i === 5 ? 0.5 : 0.15, 'square', 0.1), i * 150);
        });
    }
}

// Chiptune background melody loop
const melodyNotes = [261.63, 329.63, 392.00, 523.25, 392.00, 329.63, 293.66, 349.23, 440.00, 523.25, 440.00, 349.23];
let noteIndex = 0;

function startChiptuneLoop() {
    stopChiptuneLoop();
    musicInterval = setInterval(() => {
        if (!gameState.musicEnabled || !audioCtx) return;
        try {
            const osc = audioCtx.createOscillator();
            const gain = audioCtx.createGain();
            osc.type = 'triangle';
            osc.frequency.value = melodyNotes[noteIndex];
            gain.gain.setValueAtTime(0.02, audioCtx.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.3);
            osc.connect(gain);
            gain.connect(audioCtx.destination);
            osc.start();
            osc.stop(audioCtx.currentTime + 0.3);
            noteIndex = (noteIndex + 1) % melodyNotes.length;
        } catch(e) {}
    }, 350);
}

function stopChiptuneLoop() {
    if (musicInterval) {
        clearInterval(musicInterval);
        musicInterval = null;
    }
}

/* --- INITIALIZATION & ROUTING --- */
window.addEventListener('DOMContentLoaded', () => {
    renderGymMap();
    loadExternalManifest();
});

async function loadExternalManifest() {
    try {
        const res = await fetch('quizzes/index.json');
        if (res.ok) {
            const manifest = await res.json();
            if (Array.isArray(manifest) && manifest.length > 0) {
                gameState.quizzesManifest = manifest;
                for (let q of manifest) {
                    try {
                        const qRes = await fetch(q.file || `quizzes/${q.id}.json`);
                        if (qRes.ok) {
                            const qData = await qRes.json();
                            gameState.loadedQuizzes[qData.id] = qData;
                        }
                    } catch(err) {}
                }
                renderGymMap();
            }
        }
    } catch(e) {
        // Fallback to built-in default quizzes if fetch fails (file:// protocol)
    }
}

function handleManualJsonLoad(event) {
    const file = event.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = function(e) {
        try {
            const quizData = JSON.parse(e.target.result);
            if (quizData.id && quizData.questions) {
                gameState.loadedQuizzes[quizData.id] = quizData;
                if (!gameState.quizzesManifest.some(m => m.id === quizData.id)) {
                    gameState.quizzesManifest.push({
                        id: quizData.id,
                        title: quizData.title,
                        subject: quizData.subject,
                        gymName: quizData.gymName,
                        badgeName: quizData.badgeName,
                        badgeColor: quizData.badgeColor || '#3b82f6'
                    });
                }
                renderGymMap();
                alert(`¡Cuestionario "${quizData.title}" cargado con éxito!`);
            } else {
                alert('El archivo JSON no tiene el formato correcto.');
            }
        } catch(err) {
            alert('Error al parsear el archivo JSON.');
        }
    };
    reader.readAsText(file);
}

function showScreen(screenId) {
    document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
    document.getElementById(screenId).classList.add('active');
}

/* --- RENDER HOME GYM MAP --- */
function renderGymMap() {
    const grid = document.getElementById('gym-grid');
    grid.innerHTML = '';

    gameState.quizzesManifest.forEach(gym => {
        const isWon = gameState.badgesEarned[gym.id];
        const card = document.createElement('div');
        card.className = 'gym-card';
        card.innerHTML = `
            <div>
                <div class="gym-badge-icon" style="background: ${gym.badgeColor || '#3b82f6'};">🏅</div>
                <div class="gym-info">
                    <span class="subject-tag">${gym.subject}</span>
                    <h3>${gym.gymName}</h3>
                    <p>${gym.title}</p>
                </div>
            </div>
            <div class="gym-footer">
                <span class="badge-status ${isWon ? 'won' : ''}">${isWon ? '✓ ' + gym.badgeName : 'Pendiente'}</span>
                <button class="btn-play" onclick="openStarterSelection('${gym.id}')">Desafiar ⚔️</button>
            </div>
        `;
        grid.appendChild(card);
    });
}

/* --- STARTER SELECTION --- */
function openStarterSelection(quizId) {
    initAudio();
    gameState.currentQuizId = quizId;
    gameState.currentQuizData = gameState.loadedQuizzes[quizId];
    
    document.getElementById('starter-gym-title').innerText = gameState.currentQuizData.gymName;
    
    const grid = document.getElementById('starters-grid');
    grid.innerHTML = '';

    STARTER_PRESETS.forEach((starter, idx) => {
        const card = document.createElement('div');
        card.className = `starter-card ${idx === 0 ? 'selected' : ''}`;
        card.onclick = () => selectStarter(starter, card);
        card.innerHTML = `
            <div class="starter-svg-wrap">${SVG_POKEMON[starter.stages[0]]}</div>
            <h3>${starter.name}</h3>
            <span>Evoluciona en equipo</span>
        `;
        grid.appendChild(card);
    });

    gameState.selectedStarter = STARTER_PRESETS[0];
    showScreen('screen-starter');
}

function selectStarter(starter, cardElement) {
    document.querySelectorAll('.starter-card').forEach(c => c.classList.remove('selected'));
    cardElement.classList.add('selected');
    gameState.selectedStarter = starter;
    playSfx('throw');
}

/* --- START GYM QUIZ / BATTLE --- */
function startGymQuiz() {
    gameState.currentQuestionIndex = 0;
    gameState.score = 0;
    gameState.correctCount = 0;
    gameState.capturedPokemon = [];
    gameState.escapedQuestions = [];
    gameState.isRematchMode = false;
    
    setupQuestionQueue();
    showScreen('screen-quiz');
    loadCurrentQuestion();
}

let activeQuestionsQueue = [];

function setupQuestionQueue() {
    if (gameState.isRematchMode) {
        activeQuestionsQueue = [...gameState.escapedQuestions];
        gameState.escapedQuestions = [];
    } else {
        activeQuestionsQueue = [...gameState.currentQuizData.questions];
    }
}

function loadCurrentQuestion() {
    if (gameState.currentQuestionIndex >= activeQuestionsQueue.length) {
        finishGymBattle();
        return;
    }

    const q = activeQuestionsQueue[gameState.currentQuestionIndex];
    gameState.attemptsOnCurrent = 0;

    // HUD update
    updateHudPartner();

    // Wild encounter badge
    document.getElementById('wild-pokemon-badge').innerHTML = `⚡ Wild ${q.wildPokemon || 'Pokémon'}`;

    // Reading passage
    const passageContainer = document.getElementById('reading-passage-container');
    const passageText = document.getElementById('reading-passage-text');
    if (q.readingPassage) {
        passageContainer.style.display = 'block';
        passageText.innerText = q.readingPassage;
    } else {
        passageContainer.style.display = 'none';
    }

    document.getElementById('question-text').innerText = q.question;

    // Options
    const optionsGrid = document.getElementById('options-grid');
    optionsGrid.innerHTML = '';
    q.options.forEach((opt, idx) => {
        const btn = document.createElement('button');
        btn.className = 'option-btn';
        btn.innerText = opt;
        btn.onclick = () => handleAnswerClick(idx, btn);
        optionsGrid.appendChild(btn);
    });

    // Hide feedback
    document.getElementById('feedback-box').style.display = 'none';
    renderBottomTray();
}

function updateHudPartner() {
    const stageIndex = gameState.correctCount <= 2 ? 0 : (gameState.correctCount <= 5 ? 1 : 2);
    const currentForm = gameState.selectedStarter.stages[stageIndex];
    
    document.getElementById('hud-partner-svg').innerHTML = SVG_POKEMON[currentForm] || SVG_POKEMON['Pikachu'];
    document.getElementById('hud-partner-name').innerText = currentForm;
    document.getElementById('hud-partner-stage').innerText = `Etapa ${stageIndex + 1}`;

    const pct = Math.min(100, Math.round((gameState.correctCount / 6) * 100));
    document.getElementById('evolution-pct').innerText = `${pct}%`;
    document.getElementById('evolution-fill').style.width = `${pct}%`;
}

/* --- ANSWER HANDLING & GAME LOGIC --- */
function handleAnswerClick(selectedIndex, btnElement) {
    const q = activeQuestionsQueue[gameState.currentQuestionIndex];
    const feedbackBox = document.getElementById('feedback-box');
    const feedbackTitle = document.getElementById('feedback-title');
    const feedbackDesc = document.getElementById('feedback-desc');

    if (selectedIndex === q.answerIndex) {
        // 1st or 2nd attempt correct
        playSfx('catch');
        triggerPokeballThrow();
        btnElement.classList.add('correct');
        
        // Disable all options
        document.querySelectorAll('.option-btn').forEach(b => b.disabled = true);

        if (gameState.attemptsOnCurrent === 0) {
            gameState.correctCount++;
            gameState.score += 10;
        }

        gameState.capturedPokemon.push({ name: q.wildPokemon || 'Pokémon', status: 'caught' });
        
        feedbackTitle.innerText = "¡Atrapado con Éxito! 🎯";
        feedbackDesc.innerText = q.explanation;
        feedbackBox.style.display = 'flex';

        // Check evolution fanfare
        if (gameState.correctCount === 3 || gameState.correctCount === 6) {
            setTimeout(() => playSfx('evolve'), 600);
        }
        updateHudPartner();

    } else {
        // Wrong attempt
        gameState.attemptsOnCurrent++;
        playSfx('wrong');

        if (gameState.attemptsOnCurrent === 1) {
            // 1st Attempt Wrong: Gentle shake, disable button, show hint
            btnElement.classList.add('wrong');
            btnElement.disabled = true;
            
            feedbackTitle.innerText = "¡Casi! Pista del Pokédex 💡";
            feedbackDesc.innerText = q.hint;
            feedbackBox.style.display = 'flex';
            // Do not advance question yet, let them try again
        } else {
            // 2nd Attempt Wrong: Reveal correct, mark escaped
            btnElement.classList.add('wrong');
            document.querySelectorAll('.option-btn').forEach((b, idx) => {
                b.disabled = true;
                if (idx === q.answerIndex) b.classList.add('correct');
            });

            gameState.capturedPokemon.push({ name: q.wildPokemon || 'Pokémon', status: 'escaped' });
            gameState.escapedQuestions.push(q);

            feedbackTitle.innerText = "¡El Pokémon se escapó! 💨";
            feedbackDesc.innerText = q.explanation + " (Podrás reintentarlo al final)";
            feedbackBox.style.display = 'flex';
        }
    }
    renderBottomTray();
}

function nextQuestion() {
    gameState.currentQuestionIndex++;
    loadCurrentQuestion();
}

function triggerPokeballThrow() {
    const overlay = document.getElementById('fx-overlay');
    const ball = document.createElement('div');
    ball.className = 'pokeball-flying';
    ball.innerHTML = `<svg viewBox="0 0 100 100" width="100%" height="100%"><circle cx="50" cy="50" r="45" fill="#ef4444" stroke="#1e293b" stroke-width="5"/><path d="M 5 50 L 95 50" stroke="#1e293b" stroke-width="8"/><circle cx="50" cy="50" r="15" fill="#fff" stroke="#1e293b" stroke-width="6"/></svg>`;
    overlay.appendChild(ball);
    setTimeout(() => ball.remove(), 800);
}

function renderBottomTray() {
    const tray = document.getElementById('bottom-team-tray');
    tray.innerHTML = '';
    gameState.capturedPokemon.forEach(p => {
        const slot = document.createElement('div');
        slot.className = `tray-ball ${p.status}`;
        slot.title = `${p.name} (${p.status})`;
        slot.innerHTML = p.status === 'caught' ? '⭐' : '💨';
        tray.appendChild(slot);
    });
}

/* --- VICTORY & REMATCH --- */
function finishGymBattle() {
    playSfx('victory');
    triggerConfetti();

    const gym = gameState.currentQuizData;
    const total = activeQuestionsQueue.length;
    const caughtCount = gameState.capturedPokemon.filter(p => p.status === 'caught').length;
    const successRate = caughtCount / (total || 1);

    const wonBadge = successRate >= 0.6;
    if (wonBadge) {
        gameState.badgesEarned[gym.id] = true;
        localStorage.setItem('pk_badges_earned', JSON.stringify(gameState.badgesEarned));
    }

    document.getElementById('victory-badge-icon').style.background = gym.badgeColor || '#3b82f6';
    document.getElementById('victory-title').innerText = wonBadge ? `¡Medalla ${gym.badgeName} Ganada! 🏅` : `¡Buen Esfuerzo!`;
    document.getElementById('victory-subtitle').innerText = wonBadge 
        ? `Has demostrado un gran dominio en ${gym.subject}. ¡Sigue así campeón(a)!` 
        : `Atrapaste ${caughtCount} de ${total}. ¡Inténtalo de nuevo para ganar la medalla!`;

    // Victory tray
    const vTray = document.getElementById('victory-team-tray');
    vTray.innerHTML = '';
    gameState.capturedPokemon.forEach(p => {
        const slot = document.createElement('div');
        slot.className = `caught-slot ${p.status}`;
        slot.innerHTML = `<span style="font-size: 24px;">${p.status === 'caught' ? '🏆' : '💨'}</span>`;
        vTray.appendChild(slot);
    });

    // Rematch button visibility
    const rematchBtn = document.getElementById('btn-rematch');
    if (gameState.escapedQuestions.length > 0) {
        rematchBtn.style.display = 'block';
    } else {
        rematchBtn.style.display = 'none';
    }

    renderGymMap();
    showScreen('screen-victory');
}

function startRematch() {
    gameState.isRematchMode = true;
    gameState.currentQuestionIndex = 0;
    setupQuestionQueue();
    showScreen('screen-quiz');
    loadCurrentQuestion();
}

function returnToHome() {
    stopChiptuneLoop();
    gameState.musicEnabled = false;
    document.getElementById('music-status').innerText = 'OFF';
    renderGymMap();
    showScreen('screen-home');
}

function triggerConfetti() {
    const overlay = document.getElementById('fx-overlay');
    for (let i = 0; i < 60; i++) {
        const conf = document.createElement('div');
        conf.className = 'confetti';
        conf.style.left = `${Math.random() * 100}vw`;
        conf.style.top = `-20px`;
        conf.style.backgroundColor = ['#f59e0b', '#ef4444', '#3b82f6', '#10b981', '#ec4899'][Math.floor(Math.random() * 5)];
        conf.style.animationDuration = `${2 + Math.random() * 2}s`;
        conf.style.animationDelay = `${Math.random() * 1.5}s`;
        overlay.appendChild(conf);
        setTimeout(() => conf.remove(), 4000);
    }
}

/* --- KEYBOARD ACCESSIBILITY / TV REMOTE SUPPORT --- */
window.addEventListener('keydown', (e) => {
    const quizScreen = document.getElementById('screen-quiz');
    if (!quizScreen.classList.contains('active')) return;

    if (e.key === '1' || e.key === '2' || e.key === '3') {
        const index = parseInt(e.key) - 1;
        const buttons = document.querySelectorAll('.options-grid .option-btn');
        if (buttons[index] && !buttons[index].disabled) {
            buttons[index].click();
        }
    } else if (e.key === 'Enter' || e.key === ' ') {
        const feedbackBox = document.getElementById('feedback-box');
        if (feedbackBox.style.display === 'flex') {
            nextQuestion();
        }
    }
});