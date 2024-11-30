document.addEventListener('DOMContentLoaded', function () {
    const canvas = document.getElementById('wheel');
    const ctx = canvas.getContext('2d');
    const lotNameDisplay = document.getElementById('lot-name');
    const winnerNameDisplay = document.getElementById('winner-name');

    let participants = [];
    let lot = {};
    let currentAngle = 0;
    let isSpinning = false;
    let gagnants = [];
    let jour = 1;  // ID du jour (par défaut, 1, à modifier selon votre logique)

    // Charger les gagnants précédents à partir de gagnant.json
    function loadGagnants() {
        return fetch('../data/gagnants.json')
            .then(response => response.json())
            .then(data => {
                gagnants = data.gagnants || [];
                jour = data.jour || 1; // Assigner l'ID du jour à partir du fichier
                loadParticipants();
            })
            .catch(() => gagnants = []);
    }

    // Charger les participants depuis le fichier PHP
    function loadParticipants() {
        return fetch('../server/gagnant.php')
            .then(response => response.json())
            .then(data => {
                participants = data.participants || [];
                drawWheel();
            })
            .catch(() => participants = []);
    }

    // Charger les informations du lot
    function loadLot() {
        return fetch('../server/lots.php')
            .then(response => response.json())
            .then(data => {
                lot = data.lot || {};
                drawLot();
                drawWheel();
            })
            .catch(() => lot = {});
    }

    // Dessiner la roue avec les participants valides
    function drawWheel() {
        const validParticipants = participants.filter(participant =>
            !participant.aGagne && participant.categorie.includes(lot.categorie)
        );

        const numParticipants = validParticipants.length;
        const arcSize = (2 * Math.PI) / numParticipants;
        const radius = canvas.width / 2;

        ctx.clearRect(0, 0, canvas.width, canvas.height);

        validParticipants.forEach((participant, i) => {
            const startAngle = currentAngle + i * arcSize;
            const endAngle = startAngle + arcSize;

            const colors = ['#d32f2f', '#388e3c', '#d4af37'];
            ctx.beginPath();
            ctx.moveTo(radius, radius);
            ctx.arc(radius, radius, radius, startAngle, endAngle);
            ctx.fillStyle = colors[i % colors.length];
            ctx.fill();
            ctx.stroke();

            ctx.save();
            ctx.translate(radius, radius);
            ctx.rotate(startAngle + arcSize / 2);
            ctx.textAlign = "right";
            ctx.font = "14px Arial";
            ctx.fillStyle = "#fff";
            ctx.fillText(`${participant.prenom} ${participant.nom}`, radius - 10, 10);
            ctx.restore();
        });

        drawArrow();
    }

    // Dessiner la flèche
    function drawArrow() {
        ctx.save();
        ctx.translate(canvas.width / 2, 20);
        ctx.rotate(Math.PI);
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(0, -30);
        ctx.lineWidth = 4;
        ctx.strokeStyle = 'red';
        ctx.stroke();
        ctx.restore();
    }

    // Afficher le nom du lot
    function drawLot() {
        lotNameDisplay.textContent = `Lot du jour: ${lot.nom || 'Inconnu'}`;
    }

    // Nouvelle fonction spinWheel avec animation et logique modifiée
    function spinWheel() {
        if (isSpinning || participants.length === 0) return;

        isSpinning = true;
        const spinDuration = 3000;
        const startTime = Date.now();
        let targetAngle = 0;

        const validParticipants = participants.filter(p => !p.aGagne && p.categorie.includes(lot.categorie));
        if (validParticipants.length === 0) {
            console.error("Aucun participant valide pour la catégorie.");
            isSpinning = false;
            return;
        }

        const randomIndex = Math.floor(Math.random() * validParticipants.length);
        const winner = validParticipants[randomIndex];

        const arcSize = (2 * Math.PI) / validParticipants.length;
        targetAngle = (2 * Math.PI) - (randomIndex * arcSize) + arcSize / 2;

        const extraRotations = 3;
        targetAngle += extraRotations * 2 * Math.PI;

        function animate() {
            const elapsed = Date.now() - startTime;
            const progress = Math.min(elapsed / spinDuration, 1);
            const easing = progress < 0.5 ? 2 * progress ** 2 : -1 + (4 - 2 * progress) * progress;
            currentAngle = easing * targetAngle;

            drawWheel();

            if (progress < 1) {
                requestAnimationFrame(animate);
            } else {
                isSpinning = false;
                finalizeSpin(winner);
            }
        }

        requestAnimationFrame(animate);
    }

    function finalizeSpin(winner) {
        winnerNameDisplay.textContent = `Gagnant : ${winner.prenom} ${winner.nom}`;
        const participant = participants.find(p => p.id === winner.id);
        if (participant) participant.aGagne = true;
        saveWinners([winner]);
    }

    async function saveWinners(newWinners) {
        try {
            await fetch('../server/gagnant.php', {
                method: 'POST',
                body: JSON.stringify({ gagnants: newWinners.map(w => ({ id: w.id })) }),
                headers: { 'Content-Type': 'application/json' }
            });
        } catch (error) {
            console.error("Erreur lors de la sauvegarde des gagnants :", error);
        }
    }

    loadGagnants();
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
