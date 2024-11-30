document.addEventListener('DOMContentLoaded', function () {
    const canvas = document.getElementById('wheel');
    const ctx = canvas.getContext('2d');

    let participants = [];
    let lot = {};
    let currentAngle = 0;
    let isSpinning = false;

    // Charger les participants
    async function loadParticipants() {
        try {
            const response = await fetch('../server/gagnant.php');
            const data = await response.json();
            participants = data.participants || [];
            drawWheel();
        } catch (error) {
            console.error('Erreur de chargement des participants :', error);
        }
    }

    // Charger les informations du lot
    async function loadLot() {
        try {
            const response = await fetch('../server/lots.php');
            const data = await response.json();
            lot = data.lot || {};
            drawWheel();  // Re-dessiner la roue après avoir chargé le lot
        } catch (error) {
            console.error('Erreur de chargement du lot :', error);
        }
    }

    // Dessiner la roue
    // Filtrage des participants dans la fonction drawWheel
function drawWheel() {
    const validParticipants = participants.filter(participant => 
        !participant.aGagne && participant.categorie.includes(lot.categorie)); // Vérification si la catégorie du lot est incluse dans la liste des catégories du participant
    const numParticipants = validParticipants.length;
    const arcSize = (2 * Math.PI) / numParticipants;
    const radius = canvas.width / 2;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    validParticipants.forEach((participant, i) => {
        const startAngle = currentAngle + i * arcSize;
        const endAngle = startAngle + arcSize;

        // Couleurs alternées
        ctx.beginPath();
        ctx.moveTo(radius, radius);
        ctx.arc(radius, radius, radius, startAngle, endAngle);
        ctx.fillStyle = i % 3 === 0 ? '#FFD700' : (i % 3 === 1 ? '#FF4500' : '#32CD32');
        ctx.fill();
        ctx.stroke();

        // Affichage des ID
        ctx.save();
        ctx.translate(radius, radius);
        ctx.rotate(startAngle + arcSize / 2);
        ctx.textAlign = 'right';
        ctx.font = '14px Arial';
        ctx.fillStyle = '#fff';
        ctx.fillText(participant.id, radius - 10, 5);
        ctx.restore();
    });
}

// Filtrage des participants dans la fonction spinWheel
function spinWheel() {
    if (isSpinning || participants.length === 0) return;

    isSpinning = true;
    const spinDuration = 3000;
    const startTime = Date.now();
    const validParticipants = participants.filter(participant => 
        !participant.aGagne && participant.categorie.includes(lot.categorie)); // Vérification si la catégorie du lot est incluse dans la liste des catégories du participant
    const randomIndex = Math.floor(Math.random() * validParticipants.length);
    const winner = validParticipants[randomIndex];
    const arcSize = (2 * Math.PI) / validParticipants.length;
    const targetAngle = (2 * Math.PI) - randomIndex * arcSize + arcSize / 2 + 3 * 2 * Math.PI;

    function animate() {
        const elapsed = Date.now() - startTime;
        const progress = Math.min(elapsed / spinDuration, 1);
        const easing = progress < 0.5 ? 2 * progress ** 2 : -1 + (4 - 2 * progress) * progress;
        currentAngle = easing * targetAngle;

        drawWheel();

        if (progress < 1) {
            requestAnimationFrame(animate);
        } else {
            finalizeSpin(winner);
            isSpinning = false;
        }
    }

    requestAnimationFrame(animate);
}


    // Finaliser le tirage
    function finalizeSpin(winner) {
        showWinnerPopup(winner);

        const participant = participants.find(p => p.id === winner.id);
        if (participant) participant.aGagne = true;

        saveWinner(winner);
    }

    // Sauvegarder le gagnant
    async function saveWinner(winner) {
        try {
            await fetch('../server/gagnant.php', {
                method: 'POST',
                body: JSON.stringify({ gagnants: [{ id: winner.id }] }),
                headers: { 'Content-Type': 'application/json' },
            });
        } catch (error) {
            console.error('Erreur lors de la sauvegarde du gagnant :', error);
        }
        drawWheel();
    }

    // Pop-up du gagnant
    function showWinnerPopup(winner) {
        console.log('Affichage de la pop-up pour le gagnant :', winner);
        const popup = document.createElement('div');
        popup.classList.add('winner-popup');
        popup.innerHTML = `
            <div class="popup-content">
                <h2>🎉 Félicitations ! 🎉</h2>
                <p>Nom Gagnant : ${winner.nom}</p>
                <p>Prénom Gagnant : ${winner.prenom}</p>
                <p>Rendez-vous à 18h pour récupérer votre lot !</p>
                <button class="close-popup">Fermer</button>
            </div>
        `;
        document.body.appendChild(popup);

        const closeButton = popup.querySelector('.close-popup');
        closeButton.addEventListener('click', () => {
            console.log('Pop-up fermée');
            popup.remove();
        });
    }

    // Charger les données initiales
    loadParticipants();
    loadLot();

    document.getElementById('BtnUrgence').addEventListener('click', spinWheel);

    // Effet de neige
    const snowflakes = [];
    const snowCanvas = document.createElement('canvas');
    snowCanvas.width = window.innerWidth;
    snowCanvas.height = window.innerHeight;
    snowCanvas.style.position = 'fixed';
    snowCanvas.style.top = '0';
    snowCanvas.style.left = '0';
    snowCanvas.style.pointerEvents = 'none';
    document.body.appendChild(snowCanvas);
    const snowCtx = snowCanvas.getContext('2d');

    function createSnowflake() {
        snowflakes.push({
            x: Math.random() * snowCanvas.width,
            y: -10,
            size: Math.random() * 5 + 2,
            speed: Math.random() * 3 + 1,
            opacity: Math.random(),
        });
    }

    function updateSnowflakes() {
        snowCtx.clearRect(0, 0, snowCanvas.width, snowCanvas.height);
        snowflakes.forEach((flake, i) => {
            flake.y += flake.speed;
            if (flake.y > snowCanvas.height) snowflakes.splice(i, 1);
            snowCtx.globalAlpha = flake.opacity;
            snowCtx.fillStyle = '#fff';
            snowCtx.beginPath();
            snowCtx.arc(flake.x, flake.y, flake.size, 0, 2 * Math.PI);
            snowCtx.fill();
        });
    }

    setInterval(createSnowflake, 100);
    setInterval(updateSnowflakes, 30);
});
