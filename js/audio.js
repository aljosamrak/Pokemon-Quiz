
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

/* --- WEB SPEECH (read-aloud) --- */

// Retain the utterance in a module-level variable so GC can't cancel speech (Firefox).
let currentUtterance = null;

// Speak text in Peruvian Spanish. Cancels any current utterance first.
// No-op when speech synthesis is unsupported; synthesis failures fail silently.
function speakText(text) {
    if (!('speechSynthesis' in window)) return;
    const synth = window.speechSynthesis;
    try { synth.cancel(); } catch (e) {}
    const utterance = new SpeechSynthesisUtterance(String(text == null ? '' : text));
    utterance.lang = 'es-PE';
    utterance.rate = 0.9;
    // Fallback: if the voice list is loaded and contains no es-PE voice, use es-ES.
    // Empty voice list (async loading) keeps es-PE.
    try {
        const voices = (typeof synth.getVoices === 'function') ? synth.getVoices() : [];
        if (voices && voices.length > 0) {
            const hasEsPe = voices.some(v => String((v && v.lang) || '').replace(/_/g, '-').toLowerCase() === 'es-pe');
            if (!hasEsPe) utterance.lang = 'es-ES';
        }
    } catch (e) {}
    currentUtterance = utterance;
    try { synth.speak(utterance); } catch (e) {}
}

// Stop any current utterance. No-op when speech synthesis is unsupported.
function stopSpeaking() {
    if (!('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
}
