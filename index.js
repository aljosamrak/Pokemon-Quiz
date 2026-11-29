/* --- SVG POKÉMON & BADGE ASSETS (Inline Crisp Vectors) --- */



/* --- BUILT-IN DEFAULT QUIZZES (Ensures 100% offline instant functionality) --- */
const DEFAULT_MANIFEST = [
    {
        id: "matematica-soles",
        title: "Compras en el Mercado",
        subject: "Matemática",
        gymName: "Gimnasio Ciudad Lima",
        badgeName: "Medalla Sol",
        badgeColor: "#F59E0B"
    },
    {
        id: "comunicacion-lectura",
        title: "Aventuras en la Lonchera",
        subject: "Comunicación",
        gymName: "Gimnasio Valle Verde",
        badgeName: "Medalla Hoja",
        badgeColor: "#10B981"
    }
];

const DEFAULT_QUIZZES = {
    "matematica-soles": {
        id: "matematica-soles",
        title: "Compras en el Mercado",
        subject: "Matemática",
        gymName: "Gimnasio Ciudad Lima",
        badgeName: "Medalla Sol",
        badgeColor: "#F59E0B",
        questions: [
            { id: "q1", wildPokemon: "Pikachu", readingPassage: null, question: "Mateo tiene S/ 14 y compra una chompa de S/ 9. ¿Cuántos soles le quedan?", options: ["S/ 4", "S/ 5", "S/ 6"], answerIndex: 1, hint: "Cuenta cuánto le falta al 9 para llegar al 14.", explanation: "¡Excelente! 14 menos 9 es 5. ¡Atrapaste a Pikachu!" },
            { id: "q2", wildPokemon: "Charmander", readingPassage: null, question: "En la bodega de doña Rosa hay 28 papas y venden 12. ¿Cuántas papas quedan?", options: ["16 papas", "18 papas", "14 papas"], answerIndex: 0, hint: "Resta las unidades: 8 - 2 y las decenas: 2 - 1.", explanation: "¡Muy bien! 28 - 12 = 16. ¡Atrapaste a Charmander!" },
            { id: "q3", wildPokemon: "Squirtle", readingPassage: null, question: "Lucía ahorró S/ 35 en su alcancía y su abuelita le regaló S/ 10 más. ¿Cuánto tiene ahora?", options: ["S/ 40", "S/ 45", "S/ 50"], answerIndex: 1, hint: "Suma las decenas: 30 + 10 y añade 5.", explanation: "¡Perfecto! 35 + 10 = 45 soles. ¡Atrapaste a Squirtle!" },
            { id: "q4", wildPokemon: "Bulbasaur", readingPassage: null, question: "¿Cuánto es el resultado de sumar 4 decenas y 7 unidades?", options: ["47", "74", "407"], answerIndex: 0, hint: "4 decenas son 40 unidades.", explanation: "¡Así es! 40 + 7 = 47. ¡Atrapaste a Bulbasaur!" },
            { id: "q5", wildPokemon: "Pidgey", readingPassage: null, question: "Carlos reparte 18 caramelos entre sus 2 bolsillos en partes iguales. ¿Cuántos van en cada bolsillo?", options: ["8 caramelos", "9 caramelos", "10 caramelos"], answerIndex: 1, hint: "Busca qué número sumado consigo mismo da 18.", explanation: "¡Genial! 9 + 9 = 18. ¡Atrapaste a Pidgey!" },
            { id: "q6", wildPokemon: "Caterpie", readingPassage: null, question: "Un microbús (combi) trae 23 pasajeros y bajan 5 en el paradero. ¿Cuántos quedan a bordo?", options: ["17 pasajeros", "18 pasajeros", "19 pasajeros"], answerIndex: 1, hint: "Resta 5 a 23.", explanation: "¡Correcto! 23 - 5 = 18 pasajeros. ¡Atrapaste a Caterpie!" },
            { id: "q7", wildPokemon: "Rattata", readingPassage: null, question: "¿Qué número continúa en la secuencia: 10, 15, 20, 25, ...?", options: ["28", "30", "35"], answerIndex: 1, hint: "Los números van sumando de 5 en 5.", explanation: "¡Excelente! Después del 25 sigue el 30. ¡Atrapaste a Rattata!" },
            { id: "q8", wildPokemon: "Zubat", readingPassage: null, question: "Mamá compra 3 paquetes de galletas a S/ 4 cada uno. ¿Cuánto paga en total?", options: ["S/ 10", "S/ 12", "S/ 14"], answerIndex: 1, hint: "Suma 4 tres veces: 4 + 4 + 4.", explanation: "¡Muy bien! 3 x 4 = 12 soles. ¡Atrapaste a Zubat!" }
        ]
    },
    "comunicacion-lectura": {
        id: "comunicacion-lectura",
        title: "Aventuras en la Lonchera",
        subject: "Comunicación",
        gymName: "Gimnasio Valle Verde",
        badgeName: "Medalla Hoja",
        badgeColor: "#10B981",
        questions: [
            { id: "qc1", wildPokemon: "Bulbasaur", readingPassage: "El zorrito RUN RUN sale temprano al mercado de la sierra con su mochila de cuero. Compra papas nativas y choclo tierno para preparar un rico almuerzo.", question: "¿Qué lleva el zorrito Run Run en su viaje?", options: ["Una mochila de cuero", "Una bicicleta rápida", "Un sombrero de lana"], answerIndex: 0, hint: "Busca en la primera línea del texto lo que lleva.", explanation: "¡Correcto! El texto dice que lleva una mochila de cuero. ¡Atrapaste a Bulbasaur!" },
            { id: "qc2", wildPokemon: "Squirtle", readingPassage: "Anita preparó su lonchera escolar con un jugoso durazno, un pan con palta y una botella de agua fresca para tomar en el recreo con sus amigas.", question: "¿Qué fruta llevó Anita en su lonchera?", options: ["Una manzana", "Un durazno", "Una pera"], answerIndex: 1, hint: "Lee atentamente qué fruta menciona el texto.", explanation: "¡Excelente! Llevó un jugoso durazno. ¡Atrapaste a Squirtle!" },
            { id: "qc3", wildPokemon: "Pikachu", readingPassage: "El cóndor Kuntur vuela alto sobre los nevados del Cusco. Desde el cielo cuida los bosques de polylepis y avisa cuando llega la lluvia.", question: "¿Quién cuida los bosques desde el cielo?", options: ["El zorro", "El cóndor Kuntur", "El gallito de las rocas"], answerIndex: 1, hint: "Busca el nombre del ave grande que vuela en el Cusco.", explanation: "¡Así es! El cóndor Kuntur cuida los bosques. ¡Atrapaste a Pikachu!" },
            { id: "qc4", wildPokemon: "Charmander", readingPassage: "Los niños de segundo grado plantaron arbolitos de molle en el jardín del colegio. Cada tarde se turnan para regar con mucho cariño la tierra.", question: "¿Qué planta sembraron los niños?", options: ["Molles", "Rosas", "Pinos"], answerIndex: 0, hint: "Busca la palabra que empieza con 'm' en el texto.", explanation: "¡Muy bien! Sembraron arbolitos de molle. ¡Atrapaste a Charmander!" },
            { id: "qc5", wildPokemon: "Pidgey", readingPassage: "En la caleta de pescadores, el pelícano Pipo estira sus alas al sol. Espera que los botes regresen con pescado fresco del mar peruano.", question: "¿Dónde espera el pelícano Pipo?", options: ["En la montaña", "En la caleta de pescadores", "En la plaza de armas"], answerIndex: 1, hint: "El texto menciona de dónde son los botes y el mar.", explanation: "¡Perfecto! Espera en la caleta de pescadores. ¡Atrapaste a Pidgey!" },
            { id: "qc6", wildPokemon: "Caterpie", readingPassage: "Doña Juana teje chompas abrigadoras con lana de alpaca de colores rojo, amarillo y azul para protegerse del frío viento de Puno.", question: "¿De qué material están hechas las chompas?", options: ["Lana de alpaca", "Algodón suave", "Seda fina"], answerIndex: 0, hint: "Busca con qué animal se teje en Puno según el texto.", explanation: "¡Genial! Están hechas con lana de alpaca. ¡Atrapaste a Caterpie!" },
            { id: "qc7", wildPokemon: "Rattata", readingPassage: "El gallito de las rocas es el ave nacional del Perú. Tiene un hermoso plumaje de color rojo anaranjado muy brillante y vive en la selva alta.", question: "¿De qué color es el plumaje del gallito de las rocas?", options: ["Verde brillante", "Rojo anaranjado", "Azul marino"], answerIndex: 1, hint: "Busca los dos colores juntos en la lectura.", explanation: "¡Correcto! Su plumaje es rojo anaranjado. ¡Atrapaste a Rattata!" },
            { id: "qc8", wildPokemon: "Zubat", readingPassage: "Por las tardes, la pequeña vicuña vicuñita corre libre por los pajonales dorados de Ayacucho comiendo ichu tierno y fresco.", question: "¿Qué come la vicuña en los pajonales?", options: ["Ichu tierno", "Zanahorias", "Hojas de eucalipto"], answerIndex: 0, hint: "Busca al final de la oración lo que come.", explanation: "¡Excelente! Come ichu tierno y fresco. ¡Atrapaste a Zubat!" }
        ]
    }
};

/* --- GAME STATE --- */
let gameState = {
    quizzesManifest: [...DEFAULT_MANIFEST],
    loadedQuizzes: {...DEFAULT_QUIZZES},
    currentQuizId: null,
    currentQuizData: null,
    currentQuestionIndex: 0,
    selectedStarter: STARTER_PRESETS[0],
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