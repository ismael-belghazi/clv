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
                loadParticipants(); // Charger aussi les participants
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

        if (validParticipants.length === 0) {
            console.warn('Aucun participant valide pour cette catégorie.');
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            winnerNameDisplay.textContent = "Aucun participant pour ce lot.";
            return;
        }

        const numParticipants = validParticipants.length;
        const arcSize = (2 * Math.PI) / numParticipants;
        const radius = canvas.width / 2;

        ctx.clearRect(0, 0, canvas.width, canvas.height);

        validParticipants.forEach((participant, i) => {
            const startAngle = currentAngle + i * arcSize;
            const endAngle = startAngle + arcSize;

            ctx.beginPath();
            ctx.moveTo(radius, radius);
            ctx.arc(radius, radius, radius, startAngle, endAngle);
            ctx.fillStyle = i % 2 === 0 ? '#f0a' : '#0af';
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
        const spinDuration = 3000; // Temps de rotation en millisecondes
        const startTime = Date.now();
        let targetAngle = 0; // Angle où la roue s'arrêtera

        // Sélectionner un gagnant et calculer l'angle cible
        const validParticipants = participants.filter(p => !p.aGagne && p.categorie.includes(lot.categorie));
        if (validParticipants.length === 0) {
            console.error("Aucun participant valide pour la catégorie.");
            isSpinning = false;
            return;
        }

        // Choisir un gagnant au hasard
        const randomIndex = Math.floor(Math.random() * validParticipants.length);
        const winner = validParticipants[randomIndex];

        // Calculer l'angle cible
        const arcSize = (2 * Math.PI) / validParticipants.length;
        targetAngle = (2 * Math.PI) - (randomIndex * arcSize) + arcSize / 2;

        // Ajouter quelques tours complets pour un effet visuel
        const extraRotations = 3; // Tours complets supplémentaires
        targetAngle += extraRotations * 2 * Math.PI;

        // Animation de la rotation
        function animate() {
            const elapsed = Date.now() - startTime;
            const progress = Math.min(elapsed / spinDuration, 1); // Progression de 0 à 1
            const easing = progress < 0.5 ? 2 * progress ** 2 : -1 + (4 - 2 * progress) * progress; // Accélération/décélération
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

    // Finaliser le tirage et afficher le gagnant
    // Finaliser le tirage et afficher le gagnant
// Finaliser le tirage et afficher le gagnant
// Finaliser le tirage et afficher le gagnant
function finalizeSpin(winner) {
    // Afficher le gagnant
    winnerNameDisplay.textContent = `Gagnant : ${winner.prenom} ${winner.nom}`;

    // Marquer le gagnant comme ayant gagné
    const participant = participants.find(p => p.id === winner.id);
    if (participant) participant.aGagne = true;

    // Sauvegarder le gagnant
    saveWinners([winner]);
}

// Sauvegarder les gagnants dans gagnant.json
async function saveWinners(newWinners) {
    try {
        await fetch('../server/gagnant.php', {
            method: 'POST',
            body: JSON.stringify({ gagnants: newWinners.map(w => ({ id: w.id })) }), // Envoyer seulement l'ID
            headers: { 'Content-Type': 'application/json' }
        });
        console.log("Gagnants sauvegardés avec succès");
    } catch (error) {
        console.error("Erreur lors de la sauvegarde des gagnants :", error);
    }
}




    loadGagnants();
    loadLot();

    document.getElementById('BtnUrgence').addEventListener('click', spinWheel);
});
