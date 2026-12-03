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

/* --- GAMIFICATION: points, streaks, achievements (Batch H) --- */

// Scoring (keep exactly these numbers).
const POINTS_FIRST_TRY = 10;      // correct on first attempt
const POINTS_AFTER_HINT = 5;      // correct after the hint (second attempt)
const POINTS_ESCAPED = 0;         // two wrong answers
const POINTS_BADGE_BONUS = 25;    // gym badge earned (once per badge, only when finishGymBattle awards it)

// Fixed achievement ids + Spanish labels (never rename).
const ACHIEVEMENTS = [
    { id: 'first-catch', label: 'Primera captura', icon: '🎯' },
    { id: 'streak-3', label: 'Racha de 3', icon: '🔥' },
    { id: 'streak-5', label: 'Racha de 5', icon: '🔥' },
    { id: 'perfect-run', label: 'Gimnasio perfecto', icon: '🌟' },
    { id: 'first-badge', label: 'Primera medalla', icon: '🏅' },
    { id: 'points-100', label: '100 puntos', icon: '⭐' },
    { id: 'all-badges', label: 'Maestro de la Liga', icon: '👑' }
];
const ACHIEVEMENT_LABELS = ACHIEVEMENTS.reduce((m, a) => { m[a.id] = a.label; return m; }, {});

// Persistent stats in localStorage['pk_stats']: { totalPoints, bestStreak, achievements: { id: true } }.
// Read defensively (try/catch, same pattern as badges); corrupt/missing data -> empty stats.
function loadStats() {
    const empty = { totalPoints: 0, bestStreak: 0, achievements: {} };
    try {
        const parsed = JSON.parse(localStorage.getItem('pk_stats') || 'null');
        if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return empty;
        const totalPoints = Number.isFinite(parsed.totalPoints) ? Math.max(0, parsed.totalPoints) : 0;
        const bestStreak = Number.isFinite(parsed.bestStreak) ? Math.max(0, parsed.bestStreak) : 0;
        let achievements = {};
        if (parsed.achievements && typeof parsed.achievements === 'object' && !Array.isArray(parsed.achievements)) {
            achievements = parsed.achievements;
        }
        return { totalPoints, bestStreak, achievements };
    } catch (e) {
        return empty;
    }
}

function saveStats() {
    // Safe storage write: storage failures must never break gameplay.
    try {
        localStorage.setItem('pk_stats', JSON.stringify(gameState.stats));
    } catch (e) {
        console.error('Error al guardar estadísticas', e);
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
    badgesEarned: loadBadgesEarned(),

    // Batch H gamification
    stats: loadStats(),       // persisted { totalPoints, bestStreak, achievements }
    streak: 0,                // current-run streak (first-try-correct chain); not persisted
    runPoints: 0,             // points earned in current run; not persisted
    runAchievements: [],      // achievement ids unlocked during current run

    // Batch I: screen to return to when closing the help screen
    helpReturnScreen: 'screen-home'
};

/* Add points to totalPoints + current-run tally, persist, refresh HUD. */
function addPoints(n) {
    if (!n) return;
    gameState.stats.totalPoints += n;
    gameState.runPoints += n;
    saveStats();
    updateHudStats();
    if (gameState.stats.totalPoints >= 100) unlockAchievement('points-100');
}

/* Unlock an achievement once: record in pk_stats, toast, re-render strips. Never twice. */
function unlockAchievement(id) {
    if (!ACHIEVEMENT_LABELS[id]) return;
    if (gameState.stats.achievements[id]) return;
    gameState.stats.achievements[id] = true;
    if (gameState.runAchievements.indexOf(id) === -1) gameState.runAchievements.push(id);
    saveStats();
    showToast(`¡Logro desbloqueado: ${ACHIEVEMENT_LABELS[id]}! 🏆`);
    renderAchievements();
}

/* Reset per-run gamification (new run / rematch). */
function resetRunStats() {
    gameState.streak = 0;
    gameState.runPoints = 0;
    gameState.runAchievements = [];
    updateHudStats();
}

/* Battle HUD readout: ⭐ <points> (current run) + 🔥 x<streak> (current run). */
function updateHudStats() {
    const pts = document.getElementById('hud-points');
    const stk = document.getElementById('hud-streak');
    if (pts) pts.textContent = `⭐ ${gameState.runPoints}`;
    if (stk) stk.textContent = `🔥 x${gameState.streak}`;
}

/* Home achievements strip: total points + one chip per achievement (✓ / 🔒 + label). */
function renderAchievements() {
    const strip = document.getElementById('achievements-strip');
    if (!strip) return;
    strip.innerHTML = '';

    const total = document.createElement('div');
    total.className = 'achievements-total';
    total.textContent = `⭐ ${gameState.stats.totalPoints} puntos`;
    strip.appendChild(total);

    const chips = document.createElement('div');
    chips.className = 'achievements-chips';
    ACHIEVEMENTS.forEach(a => {
        const unlocked = !!gameState.stats.achievements[a.id];
        const chip = document.createElement('span');
        chip.className = 'achievement-chip ' + (unlocked ? 'unlocked' : 'locked');
        const icon = document.createElement('span');
        icon.className = 'achievement-icon';
        icon.setAttribute('aria-hidden', 'true');
        icon.textContent = unlocked ? '✓' : '🔒';
        const label = document.createElement('span');
        label.className = 'achievement-label';
        label.textContent = a.label;
        chip.appendChild(icon);
        chip.appendChild(label);
        chips.appendChild(chip);
    });
    strip.appendChild(chips);
}

/* Victory screen: run points, total points, best streak. */
function renderVictoryStats() {
    const el = document.getElementById('victory-stats');
    if (!el) return;
    el.innerHTML = '';
    const rows = [
        { key: 'victory-run-points', text: `Puntos esta ronda: +${gameState.runPoints}` },
        { key: 'victory-total-points', text: `Puntos totales: ${gameState.stats.totalPoints}` },
        { key: 'victory-best-streak', text: `Mejor racha: 🔥 x${gameState.stats.bestStreak}` }
    ];
    rows.forEach(r => {
        const span = document.createElement('span');
        span.className = 'victory-stat';
        span.id = r.key;
        span.textContent = r.text;
        el.appendChild(span);
    });
}

/* Victory screen: every achievement; those unlocked in this run highlighted, locked greyed. */
function renderVictoryAchievements() {
    const el = document.getElementById('victory-achievements');
    if (!el) return;
    el.innerHTML = '';

    const heading = document.createElement('h3');
    heading.className = 'victory-achievements-title';
    heading.textContent = 'Logros';
    el.appendChild(heading);

    const list = document.createElement('div');
    list.className = 'achievements-chips';
    const runSet = gameState.runAchievements || [];
    ACHIEVEMENTS.forEach(a => {
        const unlocked = !!gameState.stats.achievements[a.id];
        const inThisRun = runSet.indexOf(a.id) !== -1;
        const chip = document.createElement('span');
        chip.className = 'achievement-chip'
            + (unlocked ? ' unlocked' : ' locked')
            + (inThisRun ? ' new' : '');
        const icon = document.createElement('span');
        icon.className = 'achievement-icon';
        icon.setAttribute('aria-hidden', 'true');
        icon.textContent = unlocked ? '✓' : '🔒';
        const label = document.createElement('span');
        label.className = 'achievement-label';
        label.textContent = a.label;
        chip.appendChild(icon);
        chip.appendChild(label);
        list.appendChild(chip);
    });
    el.appendChild(list);
}

/* --- INITIALIZATION & ROUTING --- */
window.addEventListener('DOMContentLoaded', () => {
    loadExternalManifest();
    bindResetBadges();
});

function showScreen(screenId) {
    document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
    const target = document.getElementById(screenId);
    if (!target) return;
    target.classList.add('active');
    // Screen-entry focus: give the D-pad a starting point on the active screen.
    // Skipped when the user is mid-typing (there are no text inputs today).
    focusFirstControl(target);
}

/* --- RENDER HOME GYM MAP --- */
function renderGymMap() {
    const grid = document.getElementById('gym-grid');
    grid.innerHTML = '';

    // Scrollable grid is itself a focusable control for D-pad / TV remote nav.
    grid.tabIndex = 0;

    gameState.quizzesManifest.forEach(gym => {
        const isWon = gameState.badgesEarned[gym.id];
        const card = document.createElement('div');
        card.className = 'gym-card';
        // D-pad spatial navigation target (ledger E6); :focus-visible ring already in css.
        card.tabIndex = 0;
        // Build with DOM APIs: manifest strings are data, never HTML or event-handler source.
        const inner = document.createElement('div');

        const badgeIcon = document.createElement('div');
        badgeIcon.className = 'gym-badge-icon';
        badgeIcon.innerHTML = badgeSvg(gym.badgeColor || '#3b82f6');
        inner.appendChild(badgeIcon);

        const info = document.createElement('div');
        info.className = 'gym-info';

        const subjectTag = document.createElement('span');
        subjectTag.className = 'subject-tag';
        subjectTag.textContent = gym.subject;
        info.appendChild(subjectTag);

        const nameEl = document.createElement('h3');
        nameEl.textContent = gym.gymName;
        info.appendChild(nameEl);

        const titleEl = document.createElement('p');
        titleEl.textContent = gym.title;
        info.appendChild(titleEl);

        inner.appendChild(info);
        card.appendChild(inner);

        const footer = document.createElement('div');
        footer.className = 'gym-footer';

        const badgeStatus = document.createElement('span');
        badgeStatus.className = 'badge-status' + (isWon ? ' won' : '');
        badgeStatus.textContent = isWon ? '✓ ' + gym.badgeName : 'Pendiente';
        footer.appendChild(badgeStatus);

        const btnPlay = document.createElement('button');
        btnPlay.className = 'btn-play';
        btnPlay.textContent = 'Desafiar ⚔️';
        const gymId = gym.id;
        btnPlay.addEventListener('click', () => openStarterSelection(gymId));
        footer.appendChild(btnPlay);

        card.appendChild(footer);
        grid.appendChild(card);
    });

    // Home progress counter: earned vs. total badges (recomputed on every render).
    const totalGyms = gameState.quizzesManifest.length;
    const earnedBadges = gameState.quizzesManifest.reduce(
        (n, gym) => n + (gameState.badgesEarned[gym.id] ? 1 : 0), 0
    );
    const counter = document.getElementById('home-badge-counter');
    if (counter) counter.textContent = `Medallas: ${earnedBadges} de ${totalGyms}`;

    // On the initial home render, give the D-pad a starting point — but never
    // steal focus from something already focused or mid-typing.
    const homeScreen = document.getElementById('screen-home');
    if (homeScreen && homeScreen.classList.contains('active')
        && !isMidTyping(document.activeElement)
        && (document.activeElement === document.body || !document.activeElement)) {
        focusFirstControl(homeScreen);
    }

    // Batch H: home achievements strip + total points.
    renderAchievements();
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
        // D-pad spatial navigation target (ledger D6); :focus-visible ring already in css.
        card.tabIndex = 0;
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
    resetRunStats(); // Batch H: fresh streak / run points / run achievements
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
    const stages = gameState.selectedStarter.stages || [];
    const currentForm = stages[Math.min(stage, Math.max(0, stages.length - 1))] || stages[0] || '';

    document.getElementById('hud-partner-svg').innerHTML = renderPokemonVisual(currentForm);
    document.getElementById('hud-partner-name').innerText = currentForm;
    document.getElementById('hud-partner-stage').innerText = `Etapa ${stage + 1}`;

    const pct = runLength > 0 ? Math.min(100, Math.round((gameState.correctCount / runLength) * 100)) : 0;
    document.getElementById('evolution-pct').innerText = `${pct}%`;
    document.getElementById('evolution-fill').style.width = `${pct}%`;

    // Position the two evolution pips at the two thresholds.
    const pips = document.querySelectorAll('.evolution-pip');
    if (pips[0]) pips[0].style.left = `${(Math.min(t1, runLength) / runLength) * 100}%`;
    if (pips[1]) pips[1].style.left = `${(Math.min(t2, runLength) / runLength) * 100}%`;

    // Batch H: live points + streak readout.
    updateHudStats();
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

        const firstTry = gameState.attemptsOnCurrent === 0;
        if (firstTry) {
            gameState.correctCount++;
        }

        // Batch H scoring + streak.
        if (firstTry) {
            // Correct on first attempt: +10 points, streak += 1.
            gameState.streak += 1;
            addPoints(POINTS_FIRST_TRY);
            if (gameState.streak > gameState.stats.bestStreak) {
                gameState.stats.bestStreak = gameState.streak;
                saveStats();
            }
            if (gameState.streak >= 3) unlockAchievement('streak-3');
            if (gameState.streak >= 5) unlockAchievement('streak-5');
        } else {
            // Correct after hint (second attempt): +5 points, streak = 0.
            gameState.streak = 0;
            addPoints(POINTS_AFTER_HINT);
        }
        // First question answered correctly in any run.
        unlockAchievement('first-catch');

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

            // Batch H: question escaped (two wrong): 0 points, streak = 0.
            gameState.streak = 0;
            updateHudStats();

            feedbackTitle.innerText = "¡El Pokémon se escapó! 💨";
            feedbackDesc.innerText = q.explanation + " — Podrás reintentarlo en la Revancha (Falladas).";
            feedbackBox.style.display = 'flex';
            if (btnNext) btnNext.hidden = false;
            // Resolved: move focus to Siguiente so Enter advances exactly once
            // (native click + existing HTMLButtonElement guard; scrolled into view).
            if (btnNext) btnNext.focus();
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
    const alreadyHadBadge = !!gameState.badgesEarned[gym.id];
    if (wonBadge) {
        gameState.badgesEarned[gym.id] = true;
        try {
            localStorage.setItem('pk_badges_earned', JSON.stringify(gameState.badgesEarned));
            showToast('Medalla guardada correctamente', 'ok');
        } catch (e) {
            console.error('Error al guardar badges', e);
            showToast('Error al guardar medalla', 'err');
        }

        // Batch H: +25 bonus once per earned badge; only when finishGymBattle actually awards it.
        if (!alreadyHadBadge) addPoints(POINTS_BADGE_BONUS);
        // First badge earned.
        unlockAchievement('first-badge');
        // Every gym in quizzesManifest has a badge.
        if (gameState.quizzesManifest.length > 0 &&
            gameState.quizzesManifest.every(g => gameState.badgesEarned[g.id])) {
            unlockAchievement('all-badges');
        }
    }

    // Batch H: perfect run — runCaughtCount === runLength at the end of a run.
    if (gameState.runLength > 0 && gameState.runCaughtCount === gameState.runLength) {
        unlockAchievement('perfect-run');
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

    // Batch H: run points, total points, best streak + achievements unlocked this run.
    renderVictoryStats();
    renderVictoryAchievements();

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
    gameState.correctCount = 0;
    gameState.runCaughtCount = 0;
    gameState.runLength = activeQuestionsQueue.length;
    resetRunStats(); // Batch H: fresh streak / run points / run achievements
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
/* Google TV remote: ArrowUp/Down/Left/Right + Enter + Escape (GoBack/BrowserBack) + digits.
   Fully playable with no pointer. Single integrated listener (no competing handlers). */

// Focusable controls per requirement: buttons, [tabindex]:not([tabindex="-1"]), links,
// and the scrollable gym grid (#gym-grid has tabindex=0 once rendered).
const NAV_FOCUSABLE_SELECTOR = [
    'button:not([disabled])',
    'a[href]',
    '[tabindex]:not([tabindex="-1"]):not([disabled])'
].join(', ');
const NAV_ARROW_KEYS = ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'];
const NAV_BACK_KEYS = ['Escape', 'GoBack', 'BrowserBack'];
const NAV_ACTIVATE_KEYS = ['Enter', ' ', 'Spacebar'];

function isArrowKey(key) { return NAV_ARROW_KEYS.includes(key); }
function isBackKey(key) { return NAV_BACK_KEYS.includes(key); }
function isActivateKey(key) { return NAV_ACTIVATE_KEYS.includes(key); }

function getActiveScreen() { return document.querySelector('.screen.active'); }

// Never hijack typing; there are no text inputs today, kept for safety.
function isMidTyping(el) {
    if (!(el instanceof HTMLElement)) return false;
    return el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || el.tagName === 'SELECT' || el.isContentEditable;
}

// Visible, enabled, on-screen element that can receive focus.
function isNavigable(el) {
    if (!(el instanceof HTMLElement)) return false;
    if (el.hasAttribute('disabled')) return false;
    if (el.getAttribute('aria-hidden') === 'true') return false;
    if (el.hidden || el.closest('[hidden]')) return false;
    if (!el.isConnected) return false;
    const style = window.getComputedStyle(el);
    if (style.display === 'none' || style.visibility === 'hidden' || style.visibility === 'collapse') return false;
    const rect = el.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return false;
    return true;
}

// All focusable controls inside the active screen, in DOM order;
// bare scrollable containers (e.g. #gym-grid) are kept last so real controls win ties.
function getFocusables(screen) {
    if (!screen) return [];
    const els = Array.from(screen.querySelectorAll(NAV_FOCUSABLE_SELECTOR)).filter(isNavigable);
    const containers = [];
    const rest = [];
    els.forEach(el => {
        if (el.id === 'gym-grid' || el.classList.contains('gym-grid')) containers.push(el);
        else rest.push(el);
    });
    return rest.concat(containers);
}

function centerOf(el) {
    const r = el.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
}

function inDirection(dx, dy, dir) {
    switch (dir) {
        case 'ArrowRight': return dx > 0;
        case 'ArrowLeft': return dx < 0;
        case 'ArrowDown': return dy > 0;
        case 'ArrowUp': return dy < 0;
    }
    return false;
}

// Standard spatial-nav heuristic: among candidates whose CENTRE is in the pressed
// direction, pick the one with the smallest distance (not DOM order).
function pickSpatialTarget(key, current, candidates) {
    const cur = centerOf(current);
    const inDir = candidates.filter(el => {
        const c = centerOf(el);
        return inDirection(c.x - cur.x, c.y - cur.y, key);
    });
    if (!inDir.length) return null;
    let best = null;
    let bestDist = Infinity;
    for (const el of inDir) {
        const c = centerOf(el);
        const d = Math.hypot(c.x - cur.x, c.y - cur.y);
        if (d < bestDist) { bestDist = d; best = el; }
    }
    return best;
}

// Scroll the focused card/button into view. `prefers-reduced-motion` -> 'auto'.
function revealElement(el) {
    if (!(el instanceof Element) || !el.isConnected) return;
    const behavior = REDUCED_MOTION ? 'auto' : 'smooth';
    try {
        el.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior });
    } catch (e) { /* older engines: ignore */ }
}

// Focus without native pre-scroll, then reveal (via explicit call + global focusin hook).
function focusAndReveal(el) {
    if (!(el instanceof HTMLElement)) return;
    try { el.focus({ preventScroll: true }); } catch (e) { el.focus(); }
    revealElement(el);
}

// Requirement 1. D-pad spatial navigation on the active screen.
function spatialNavigate(key, screen) {
    const focusables = getFocusables(screen);
    if (!focusables.length) return;
    const current = document.activeElement;
    // Nothing focused yet -> start at the first meaningful control.
    if (!(current instanceof HTMLElement) || current === document.body || !isNavigable(current)) {
        focusAndReveal(focusables[0]);
        return;
    }
    // Exclude the current element itself; for card-like focusables, exclude their
    // own inner controls so D-pad moves between cards (inner buttons stay Tab-reachable).
    const candidates = focusables.filter(el =>
        el !== current &&
        !(current.classList.contains('gym-card') && current.contains(el)) &&
        !(current.classList.contains('starter-card') && current.contains(el))
    );
    if (!candidates.length) return;
    const best = pickSpatialTarget(key, current, candidates);
    if (best) focusAndReveal(best);
}

// Requirement 4. Screen-entry focus: first meaningful control, skip when mid-typing.
function focusFirstControl(screen) {
    if (!screen || isMidTyping(document.activeElement)) return;
    const focusables = getFocusables(screen);
    if (!focusables.length) return;
    const preferred = focusables.find(el =>
        el.tagName === 'BUTTON' ||
        el.tagName === 'A' ||
        el.classList.contains('gym-card') ||
        el.classList.contains('starter-card')
    ) || focusables[0];
    focusAndReveal(preferred);
}

// Requirement 2. Enter/Space activation for non-button focusables.
// Buttons keep NATIVE activation; caller checks `activeElement instanceof HTMLButtonElement`.
function activateElement(el) {
    if (!(el instanceof HTMLElement)) return;
    if (el instanceof HTMLButtonElement) return; // native click handles it
    if (el.tagName === 'A') { el.click(); return; }
    // Card-like focusables: activate their inner primary button when present.
    if (el.classList.contains('gym-card')) {
        const inner = el.querySelector('.btn-play:not(:disabled)');
        if (inner) { inner.click(); return; }
    }
    el.click();
}

// Requirement 3. Back: Escape / GoBack / BrowserBack.
const BACK_CONFIRM_MESSAGE = '¿Salir del combate? Perderás este intento.';

function isHelpScreen(screen) { return !!screen && /help/i.test(screen.id || ''); }

// Quiz back policy (documented): if the question is already resolved, exit freely;
// mid-question, require confirm('¿Salir del combate? Perderás este intento.').
function backFromQuiz() {
    if (!gameState.currentQuestionResolved) {
        let ok = false;
        try { ok = confirm(BACK_CONFIRM_MESSAGE); } catch (e) { ok = false; }
        if (!ok) return;
    }
    returnToHome();
}

/* --- HELP SCREEN (Batch I) --- */

// Open `#screen-help`; remember where we came from to return on close (Escape/back).
function openHelp() {
    stopSpeaking();
    const active = getActiveScreen();
    if (active && active.id && active.id !== 'screen-help') {
        gameState.helpReturnScreen = active.id;
    }
    showScreen('screen-help');
}

// Close help; return to the previous screen when possible, else the gym map.
function closeHelpScreen(screen) {
    const help = screen || document.getElementById('screen-help');
    if (help) help.classList.remove('active');
    const targetId = gameState.helpReturnScreen && gameState.helpReturnScreen !== 'screen-help'
        ? gameState.helpReturnScreen
        : 'screen-home';
    const target = document.getElementById(targetId);
    showScreen(target ? targetId : 'screen-home');
}

function handleBackNavigation(screen) {
    const id = screen ? screen.id : '';
    if (id === 'screen-starter') { showScreen('screen-home'); return; }       // starter -> gym map
    if (id === 'screen-quiz') { backFromQuiz(); return; }                    // quiz -> map
    if (id === 'screen-victory') { returnToHome(); return; }                 // victory -> map
    if (isHelpScreen(screen)) { closeHelpScreen(screen); return; }           // help -> close
    // gym map (screen-home) or unknown: nothing to go back to.
}

window.addEventListener('keydown', (e) => {
    // Never hijack typing: text inputs, textareas, selects and contentEditable
    // keep native behavior; NO key branch below may fire while mid-typing.
    if (isMidTyping(document.activeElement)) return;

    const screen = getActiveScreen();

    /* 3. Back keys on every screen */
    if (isBackKey(e.key)) {
        e.preventDefault();
        handleBackNavigation(screen);
        return;
    }

    /* 1. D-pad spatial navigation on every screen */
    if (isArrowKey(e.key)) {
        if (isMidTyping(document.activeElement)) return; // don't hijack typing
        e.preventDefault(); // stop native scrolling; we move focus ourselves
        spatialNavigate(e.key, screen);
        return;
    }

    const quizScreen = document.getElementById('screen-quiz');
    const quizActive = !!quizScreen && quizScreen.classList.contains('active');
    const activeElement = document.activeElement;

    if (quizActive) {
        // Handle number keys 1-3 for option selection
        if (['1', '2', '3', 'Digit1', 'Digit2', 'Digit3'].includes(e.key)) {
            const index = parseInt(e.key.replace('Digit', '')) - 1;
            const buttons = document.querySelectorAll('.options-grid .option-btn');
            if (buttons[index] && !buttons[index].disabled) {
                buttons[index].click();
            }
        }
        // Handle Enter or Space for next question when feedback is visible
        else if (isActivateKey(e.key)) {
            // Native click handles buttons; avoid double nextQuestion()
            if (activeElement instanceof HTMLButtonElement) return;
            // Only known-focusable controls may activate (not any natively-focusable element).
            if (!(activeElement instanceof HTMLElement) || !activeElement.matches(NAV_FOCUSABLE_SELECTOR)) return;
            if (gameState.currentQuestionResolved) {
                e.preventDefault();
                nextQuestion();
            }
            // Hint state (not resolved): Enter does nothing — never skips a question.
        }
        return;
    }

    /* 2. Enter/Space activates the focused element (non-quiz screens). Never double-fire. */
    if (isActivateKey(e.key)) {
        // Native click handles buttons; avoid double activation.
        if (activeElement instanceof HTMLButtonElement) return;
        // Only activate elements listed in NAV_FOCUSABLE_SELECTOR (not any natively-focusable element).
        if (activeElement instanceof HTMLElement &&
            activeElement.matches(NAV_FOCUSABLE_SELECTOR) &&
            isNavigable(activeElement)) {
            e.preventDefault();
            activateElement(activeElement);
        }
    }
});

/* Any card/button gaining focus is scrolled into view (covers native Tab, clicks,
   my D-pad nav, and the existing .focus() calls in handleAnswerClick). */
window.addEventListener('focusin', (e) => revealElement(e.target));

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
