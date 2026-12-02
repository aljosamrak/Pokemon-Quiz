/* --- MANIFEST LOADING --- */
// Module-level flag: true when quizzes/index.json could not be loaded.
let manifestLoadFailed = false;

async function loadExternalManifest() {
    // Reveal the manual loader if the manifest cannot be fetched.
    updateFileLoaderVisibility(); // called once on load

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
                try {
                    const qRes = await fetch(filePath);
                    if (!qRes.ok) throw new Error(`HTTP ${qRes.status}`);
                    const qData = await qRes.json();
                    gameState.loadedQuizzes[qData.id] = qData;
                } catch (e) {
                    // A bad entry in the manifest must not kill the whole manifest.
                    console.error(`Error cargando ${filePath}:`, e);
                    showToast(`No se pudo cargar el cuestionario "${q.title || q.id}".`, 'err');
                }
            }));
        }
    } catch (e) {
        console.error('Error cargando quizzes/index.json:', e);
        manifestLoadFailed = true;
        document.getElementById('gym-grid').innerHTML = `
            <p style="text-align:center; padding: 20px;">
                ⚠️ No se pudo cargar <strong>quizzes/index.json</strong>.<br>
                Si abriste el archivo directamente (<code>file://</code>), usa un servidor local (como Live Server) o carga los JSON abajo.
            </p>`;
        showToast('No se pudo cargar quizzes/index.json.', 'err');
        updateFileLoaderVisibility();
    }
}

/* Show the manual file loader only when actually needed. */
function updateFileLoaderVisibility() {
    const bar = document.querySelector('.file-loader-bar');
    if (!bar) return;
    const show = location.protocol === 'file:' || manifestLoadFailed;
    bar.hidden = !show;
    bar.classList.toggle('hidden', !show);
}


function handleManualJsonLoad(event) {
    // Multi-file: add every selected JSON, one toast per file.
    const files = Array.from(event.target.files || []);
    if (!files.length) return;

    files.forEach(file => {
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
                    showToast(`¡Cuestionario "${quizData.title}" cargado con éxito!`, 'ok');
                } else {
                    showToast('El archivo JSON no tiene el formato correcto.', 'err');
                }
            } catch(err) {
                showToast('Error al parsear el archivo JSON.', 'err');
            }
        };
        reader.readAsText(file);
    });
}
