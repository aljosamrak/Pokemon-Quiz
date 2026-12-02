/* Reduced-motion preference (Task 9): skip JS-driven animation when requested. */
const REDUCED_MOTION = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* --- GAME STATE --- */
function loadBadgesEarned() {
    // Safe storage read: corrupt JSON / unavailable storage must never crash startup.
    try {
        const parsed = JSON.parse(localStorage.getItem('pk_badges_earned') || '{}');
        if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) return parsed;
        return {};
    } catch (e) {
        return {};
    }
}

let gameState = {
    quizzesManifest: [],
    loadedQuizzes: {},
    currentQuizId: null,
    currentQuizData: null,
    currentQuestionIndex: 0,
    selectedStarter: typeof STARTER_PRESETS !== 'undefined' ? STARTER_PRESETS[0] : null,

    correctCount: 0,
    currentQuestionResolved: false,
    capturedPokemon: [],
    escapedQuestions: [],
    isRematchMode: false,
    attemptsOnCurrent: 0,
    runCaughtCount: 0,
    runLength: 0,
    musicEnabled: false,
    sfxEnabled: true,
    badgesEarned: loadBadgesEarned()
};

/* --- INITIALIZATION & ROUTING --- */
window.addEventListener('DOMContentLoaded', () => {
    loadExternalManifest();
    bindResetBadges();
});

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
                <div class="gym-badge-icon">${badgeSvg(gym.badgeColor || '#3b82f6')}</div>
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

    // Home progress counter: earned vs. total badges (recomputed on every render).
    const totalGyms = gameState.quizzesManifest.length;
    const earnedBadges = gameState.quizzesManifest.reduce(
        (n, gym) => n + (gameState.badgesEarned[gym.id] ? 1 : 0), 0
    );
    const counter = document.getElementById('home-badge-counter');
    if (counter) counter.textContent = `Medallas: ${earnedBadges} de ${totalGyms}`;
}

/* --- STARTER SELECTION --- */
async function openStarterSelection(quizId) {
    initAudio();
    gameState.currentQuizId = quizId;

    // Fetch on-demand if not already cached
    if (!gameState.loadedQuizzes[quizId]) {
        const manifestItem = gameState.quizzesManifest.find(q => q.id === quizId);
        const filePath = manifestItem?.file || `quizzes/${quizId}.json`;
        try {
            const res = await fetch(filePath);
            if (!res.ok) throw new Error('Error al cargar');
            gameState.loadedQuizzes[quizId] = await res.json();
        } catch (err) {
            showToast('No se pudo cargar este gimnasio.', 'err');
            return;
        }
    }

    gameState.currentQuizData = gameState.loadedQuizzes[quizId];
    document.getElementById('starter-gym-title').innerText = gameState.currentQuizData.gymName;
    
    
    const grid = document.getElementById('starters-grid');
    grid.innerHTML = '';

    STARTER_PRESETS.forEach((starter, idx) => {
        const card = document.createElement('div');
        card.className = `starter-card ${idx === 0 ? 'selected' : ''}`;
        card.onclick = () => selectStarter(starter, card);

        card.innerHTML = `
            <div class="starter-svg-wrap">${renderPokemonVisual(starter.stages[0], 'starter-img')}</div>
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

    gameState.correctCount = 0;
    gameState.capturedPokemon = [];
    gameState.escapedQuestions = [];
    gameState.isRematchMode = false;
    
    setupQuestionQueue();
    gameState.runCaughtCount = 0;
    gameState.runLength = activeQuestionsQueue.length;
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
    gameState.runLength = activeQuestionsQueue.length;
}

function loadCurrentQuestion() {
    // Stop read-aloud from the previous question first.
    stopSpeaking();

    // Reset per-question state
    gameState.currentQuestionResolved = false;
    const btnNext = document.querySelector('.btn-next');
    if (btnNext) btnNext.hidden = false;

    if (gameState.currentQuestionIndex >= activeQuestionsQueue.length) {
        finishGymBattle();
        return;
    }

    const q = activeQuestionsQueue[gameState.currentQuestionIndex];
    gameState.attemptsOnCurrent = 0;

    // HUD update
    updateHudPartner();

    // Question type: optional `type` field; default 'capture'. Presentation only —
    // the capture/catch mechanic runs for every type.
    const QTYPES = ['capture', 'math', 'vocab', 'reading'];
    const qType = QTYPES.includes(q.type) ? q.type : 'capture';

    // qtype-<type> accent class on the question box.
    const questionBox = document.querySelector('.question-box');
    if (questionBox) {
        questionBox.classList.remove('qtype-capture', 'qtype-math', 'qtype-vocab', 'qtype-reading');
        questionBox.classList.add(`qtype-${qType}`);
    }

    // Badge label per type (textContent — data, never markup).
    const wildBadge = document.getElementById('wild-pokemon-badge');
    if (qType === 'math') {
        wildBadge.textContent = '🧮 Desafío de Matemáticas';
    } else if (qType === 'vocab') {
        wildBadge.textContent = '📖 Vocabulario';
    } else if (qType === 'reading') {
        wildBadge.textContent = '📖 Lectura';
    } else {
        wildBadge.textContent = `⚡ Wild ${q.wildPokemon || 'Pokémon'}`;
    }

    // Wild sprite
    document.getElementById('wild-sprite').innerHTML = renderPokemonVisual(q.wildPokemon, 'wild-img');

    // Battle progress: label + one dot per queued question
    renderBattleProgress();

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
        // Key badge (1/2/3) + text node; textContent construction keeps escaping safe.
        const key = document.createElement('span');
        key.className = 'option-key';
        key.textContent = String(idx + 1);
        btn.appendChild(key);
        btn.appendChild(document.createTextNode(opt));
        btn.onclick = () => handleAnswerClick(idx, btn);
        optionsGrid.appendChild(btn);
    });

    // Read-aloud wiring. Hide the button entirely when speech synthesis is unsupported.
    const btnSpeak = document.getElementById('btn-speak');
    if (btnSpeak) {
        const speechSupported = 'speechSynthesis' in window;
        btnSpeak.hidden = !speechSupported;
        btnSpeak.onclick = () => {
            speakText(
                [q.readingPassage, q.question, ...q.options.map((o, i) => 'Opción ' + (i + 1) + ': ' + o)]
                    .filter(Boolean)
                    .join('. ')
            );
        };
    }

    // Hide feedback
    document.getElementById('feedback-box').style.display = 'none';
    renderBottomTray();
}

// Update progress label + dots: `done` < current, `current` active, `pending` rest.
function renderBattleProgress() {
    const total = activeQuestionsQueue.length;
    const current = gameState.currentQuestionIndex;

    const label = document.getElementById('hud-progress-label');
    if (label) label.innerText = `Pregunta ${current + 1} de ${total}`;

    const dots = document.getElementById('hud-progress-dots');
    if (!dots) return;
    dots.innerHTML = '';
    for (let i = 0; i < total; i++) {
        const dot = document.createElement('span');
        if (i < current) dot.className = 'done';
        else if (i === current) dot.className = 'current';
        else dot.className = 'pending';
        dots.appendChild(dot);
    }
}

// Inline pokéball SVG (same markup as the app's pokéball logo; scaled by CSS).
const POKEBALL_SVG = `<svg viewBox="0 0 100 100" width="100%" height="100%" aria-hidden="true"><circle cx="50" cy="50" r="45" fill="#ef4444" stroke="#1e293b" stroke-width="5"/><path d="M 5 50 L 95 50" stroke="#1e293b" stroke-width="8"/><circle cx="50" cy="50" r="15" fill="#fff" stroke="#1e293b" stroke-width="6"/></svg>`;

// Escape & < > " ' so values can't break out of HTML attributes or inject markup.
function escapeHtml(value) {
    return String(value == null ? '' : value)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

// 1. Helper function to render either a remote sprite or a fallback inline SVG.
// `extraClass` is added to the <img>'s class. Remote images carry
// onerror="handleSpriteError(this)" so offline use degrades gracefully.
function renderPokemonVisual(pokemonName, extraClass) {
    const visualData = SVG_POKEMON[pokemonName] || SVG_POKEMON['Pikachu'];
    if (!visualData || !String(visualData).startsWith('http')) {
        return visualData || POKEBALL_SVG;
    }
    const safeName = escapeHtml(pokemonName || 'Pokémon');
    const src = escapeHtml(visualData);
    const cls = extraClass ? ` class="${escapeHtml(extraClass)}"` : '';
    return `<img src="${src}" alt="${safeName}"${cls} onerror="handleSpriteError(this)" />`;
}

// Replace a broken <img> with a pokéball + name fallback. Idempotent.
function handleSpriteError(img) {
    if (!img || !img.parentNode) return; // already replaced / detached
    if (img.dataset && img.dataset.spriteFallbackApplied === 'true') return;

    const fallback = document.createElement('div');
    fallback.className = 'sprite-fallback';
    fallback.innerHTML = POKEBALL_SVG; // pokéball scaled by CSS

    const label = document.createElement('span');
    label.className = 'sprite-fallback-name';
    label.textContent = img.alt || '';
    fallback.appendChild(label);

    if (img.dataset) img.dataset.spriteFallbackApplied = 'true';
    img.parentNode.replaceChild(fallback, img);
}

// Run-length-relative evolution thresholds (Ruling 6).
// runLength = activeQuestionsQueue.length (tracked in gameState.runLength).
function evolutionThresholds(runLength) {
    const len = runLength == null ? gameState.runLength : runLength;
    const t1 = Math.max(1, Math.ceil(len / 3));
    const t2 = Math.max(t1 + 1, Math.ceil((2 * len) / 3));
    return { t1, t2 };
}

// 2. Updated HUD function
function updateHudPartner() {
    const runLength = gameState.runLength || activeQuestionsQueue.length;
    const { t1, t2 } = evolutionThresholds(runLength);
    const stage = gameState.correctCount >= t2 ? 2 : (gameState.correctCount >= t1 ? 1 : 0);
    const currentForm = gameState.selectedStarter.stages[stage];

    document.getElementById('hud-partner-svg').innerHTML = renderPokemonVisual(currentForm);
    document.getElementById('hud-partner-name').innerText = currentForm;
    document.getElementById('hud-partner-stage').innerText = `Etapa ${stage + 1}`;

    const pct = runLength > 0 ? Math.min(100, Math.round((gameState.correctCount / runLength) * 100)) : 0;
    document.getElementById('evolution-pct').innerText = `${pct}%`;
    document.getElementById('evolution-fill').style.width = `${pct}%`;

    // Position the two evolution pips at the two thresholds.
    const pips = document.querySelectorAll('.evolution-pip');
    if (pips[0]) pips[0].style.left = `${(t1 / runLength) * 100}%`;
    if (pips[1]) pips[1].style.left = `${(t2 / runLength) * 100}%`;
}


/* --- ANSWER HANDLING & GAME LOGIC --- */
function handleAnswerClick(selectedIndex, btnElement) {
    const q = activeQuestionsQueue[gameState.currentQuestionIndex];
    const feedbackBox = document.getElementById('feedback-box');
    const feedbackTitle = document.getElementById('feedback-title');
    const feedbackDesc = document.getElementById('feedback-desc');
    const btnNext = document.querySelector('.btn-next');

    if (selectedIndex === q.answerIndex) {
        // 1st or 2nd attempt correct
        playSfx('catch');
        triggerPokeballThrow();
        btnElement.classList.add('correct');
        
        // Disable all options
        document.querySelectorAll('.option-btn').forEach(b => b.disabled = true);

        if (gameState.attemptsOnCurrent === 0) {
            gameState.correctCount++;

        }

        gameState.capturedPokemon.push({ name: q.wildPokemon || 'Pokémon', status: 'caught' });
        gameState.runCaughtCount++;
        gameState.currentQuestionResolved = true;

        feedbackTitle.innerText = "¡Atrapado con Éxito! 🎯";
        feedbackDesc.innerText = q.explanation;
        feedbackBox.style.display = 'flex';
        if (btnNext) btnNext.hidden = false;

        // Shift focus to feedback box to keep remote in D-pad mode
        if (feedbackBox) {
            if (btnNext) {
                btnNext.focus();
            } else {
                feedbackBox.tabIndex = 0;
                feedbackBox.focus();
            }
        }

        // Check evolution fanfare on crossing t1 / t2 (run-length-relative)
        const { t1, t2 } = evolutionThresholds(gameState.runLength);
        if (gameState.correctCount === t1 || gameState.correctCount === t2) {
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
            // Hint state is not resolved: hide Siguiente, keep trying
            if (btnNext) btnNext.hidden = true;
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
            gameState.currentQuestionResolved = true;

            feedbackTitle.innerText = "¡El Pokémon se escapó! 💨";
            feedbackDesc.innerText = q.explanation + " (Podrás reintentarlo al final)";
            feedbackBox.style.display = 'flex';
            if (btnNext) btnNext.hidden = false;
        }
    }
    renderBottomTray();
}

function nextQuestion() {
    gameState.currentQuestionIndex++;
    loadCurrentQuestion();
}

function triggerPokeballThrow() {
    if (REDUCED_MOTION) return;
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
    const wonBadge = gameState.runLength > 0 && gameState.runCaughtCount / gameState.runLength >= 0.6;
    if (wonBadge) {
        gameState.badgesEarned[gym.id] = true;
        try {
            localStorage.setItem('pk_badges_earned', JSON.stringify(gameState.badgesEarned));
            showToast('Medalla guardada correctamente', 'ok');
        } catch (e) {
            console.error('Error al guardar badges', e);
            showToast('Error al guardar medalla', 'err');
        }
    }

    // Victory medal: tinted badge SVG (no inline background; CSS supplies the backdrop).
    const victoryBadge = document.getElementById('victory-badge-icon');
    victoryBadge.style.background = '';
    victoryBadge.innerHTML = badgeSvg(gym.badgeColor || '#3b82f6');
    document.getElementById('victory-title').innerText = wonBadge ? `¡${gym.badgeName} Ganada! 🏅` : `¡Buen Esfuerzo!`;
    document.getElementById('victory-subtitle').innerText = wonBadge
        ? `Has demostrado un gran dominio en ${gym.subject}. ¡Sigue así campeón(a)!`
        : `¡Casi! Inténtalo de nuevo para ganar la medalla.`;
    document.getElementById('victory-score').innerText = `Atrapaste ${gameState.runCaughtCount} de ${gameState.runLength} en este combate.`;

    // Run progress bar + label (no constant denominator).
    const progressPct = gameState.runLength > 0
        ? Math.round((gameState.runCaughtCount / gameState.runLength) * 100) : 0;
    const vProgressFill = document.getElementById('victory-progress-fill');
    if (vProgressFill) vProgressFill.style.width = `${progressPct}%`;
    const vProgressLabel = document.getElementById('victory-progress-label');
    if (vProgressLabel) vProgressLabel.textContent = `${progressPct}%`;

    // Victory tray
    const vTray = document.getElementById('victory-team-tray');
    vTray.innerHTML = '';
    gameState.capturedPokemon.forEach(p => {
        const slot = document.createElement('div');
        slot.className = `caught-slot ${p.status}`;
        slot.title = `${p.name} (${p.status})`;
        // Caught slots show the actual Pokémon caught; escaped slots keep 💨.
        slot.innerHTML = p.status === 'caught'
            ? renderPokemonVisual(p.name, 'caught-img')
            : `<span style="font-size: 24px;">💨</span>`;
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
    // Tray dedupe: keep only caught pokemon from previous runs
    gameState.capturedPokemon = gameState.capturedPokemon.filter(p => p.status === 'caught');
    gameState.isRematchMode = true;
    gameState.currentQuestionIndex = 0;
    setupQuestionQueue();
    gameState.runCaughtCount = 0;
    gameState.runLength = activeQuestionsQueue.length;
    showScreen('screen-quiz');
    loadCurrentQuestion();
}

function returnToHome() {
    stopSpeaking();
    stopChiptuneLoop();
    gameState.musicEnabled = false;
    document.getElementById('music-status').innerText = 'OFF';
    renderGymMap();
    showScreen('screen-home');
}

function triggerConfetti() {
    if (REDUCED_MOTION) return;
    const overlay = document.getElementById('fx-overlay');
    for (let i = 0; i < 60; i++) {
        const conf = document.createElement('div');
        conf.className = 'confetti';
        conf.style.left = `${Math.random() * 100}vw`;
        conf.style.top = `-20px`;
        conf.style.backgroundColor = ['#f59e0b', '#ef4444', '#3b82f6', '#10b981', '#ec4899'][Math.floor(Math.random() * 5)];
        conf.style.animationDuration = `${2 + Math.random() * 1.5}s`;
        conf.style.animationDelay = `${Math.random() * 0.8}s`;
        overlay.appendChild(conf);
        // Remove only after the piece has fully fallen.
        setTimeout(() => conf.remove(), 5000);
    }
}

/* --- KEYBOARD ACCESSIBILITY / TV REMOTE SUPPORT --- */
window.addEventListener('keydown', (e) => {
    const quizScreen = document.getElementById('screen-quiz');
    if (!quizScreen || !quizScreen.classList.contains('active')) return;

    // Handle number keys 1-3 for option selection
    if (['1', '2', '3', 'Digit1', 'Digit2', 'Digit3'].includes(e.key)) {
        const index = parseInt(e.key.replace('Digit', '')) - 1;
        const buttons = document.querySelectorAll('.options-grid .option-btn');
        if (buttons[index] && !buttons[index].disabled) {
            buttons[index].click();
        }
    }
    // Handle Enter or Space for next question when feedback is visible
    else if (e.key === 'Enter' || e.key === ' ' || e.key === 'Spacebar') {
        // Native click handles buttons; avoid double nextQuestion()
        if (document.activeElement instanceof HTMLButtonElement) return;
        if (gameState.currentQuestionResolved) {
            nextQuestion();
        }
    }
});

// --- TOAST AND BADGE FUNCTIONS ---
/**
 * Append a transient toast to #toast-container.
 * @param {string} message
 * @param {'ok'|'err'} [kind] default 'ok'; legacy 'success'/'error' are mapped.
 * @returns {void}
 */
function showToast(message, kind) {
    const container = document.getElementById('toast-container');
    if (!container) return;
    let k = kind || 'ok';
    if (k === 'success') k = 'ok';
    if (k === 'error') k = 'err';
    const toast = document.createElement('div');
    toast.className = 'toast' + (k === 'err' ? ' toast-err' : '');
    toast.setAttribute('role', 'status');
    toast.textContent = message;
    container.appendChild(toast);
    // Auto-remove after 3.5 s
    setTimeout(() => { toast.remove(); }, 3500);
}

function resetBadges() {
    if (!confirm('¿Reiniciar todas las medallas ganadas?')) return;
    gameState.badgesEarned = {};
    // Safe storage handling: never let storage failures break the reset
    try {
        localStorage.removeItem('pk_badges_earned');
    } catch (e) {
        console.error('Error al borrar medallas guardadas', e);
    }
    // Re-render home gym map to update badge status
    renderGymMap();
    showToast('Medallas reiniciadas.');
}

function bindResetBadges() {
    const btn = document.getElementById('btn-reset-badges');
    if (!btn) return;
    if (btn.dataset.resetBound === 'true') return;
    btn.dataset.resetBound = 'true';
    // Markup uses inline onclick="resetBadges()"; remove it to avoid double handling
    btn.removeAttribute('onclick');
    btn.addEventListener('click', resetBadges);
}
