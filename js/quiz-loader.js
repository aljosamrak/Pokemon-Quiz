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
                showToast(`¡Cuestionario "${quizData.title}" cargado con éxido!`, 'success');
            } else {
                showToast('El archivo JSON no tiene el formato correcto.', 'error');
            }
        } catch(err) {
            showToast('Error al parsear el archivo JSON.', 'error');
        }
    };
    reader.readAsText(file);
}