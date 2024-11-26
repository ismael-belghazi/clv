document.addEventListener('DOMContentLoaded', function() {
    const canvas = document.getElementById('wheel');
    const ctx = canvas.getContext('2d');
    const lotNameDisplay = document.getElementById('lot-name');
    const winnerNameDisplay = document.getElementById('winner-name');
    const spinButton = document.getElementById('emergency-button');

    let participants = [];
    let lot = {};
    let currentAngle = 0;
    let isSpinning = false;
    let winners = [];

    // Charger les participants depuis un fichier JSON
    function loadParticipants() {
        return fetch('../data/participants.json')
            .then(response => response.json())
            .then(data => {
                participants = data;
                drawWheel();  // Redessiner la roue après avoir chargé les participants
            })
            .catch(error => console.error('Erreur lors du chargement des participants:', error));
    }

    // Charger le lot depuis un fichier JSON
    function loadLot() {
        return fetch('../data/lots.json')
            .then(response => response.json())
            .then(data => {
                lot = data[0];  // Supposons qu'il n'y a qu'un lot pour simplifier
                lotNameDisplay.textContent = `Lot du jour: ${lot.nom} (${lot.Nbr_gagnants} gagnant(s))`;
            })
            .catch(error => console.error('Erreur lors du chargement du lot:', error));
    }

    // Dessiner la roue avec les participants
    function drawWheel() {
        const numParticipants = participants.length;
        const arcSize = (2 * Math.PI) / numParticipants;
        const radius = canvas.width / 2;

        ctx.clearRect(0, 0, canvas.width, canvas.height);

        // Dessiner les segments
        participants.forEach((participant, i) => {
            const startAngle = currentAngle + i * arcSize;
            const endAngle = startAngle + arcSize;

            ctx.beginPath();
            ctx.moveTo(radius, radius);
            ctx.arc(radius, radius, radius, startAngle, endAngle);
            ctx.fillStyle = i % 2 === 0 ? '#f0a' : '#0af';  // Couleurs alternées
            ctx.fill();
            ctx.stroke();

            // Ajouter le texte pour chaque participant
            ctx.save();
            ctx.translate(radius, radius);
            ctx.rotate(startAngle + arcSize / 2);
            ctx.textAlign = "right";
            ctx.font = "16px Arial";
            ctx.fillStyle = "#fff";
            ctx.fillText(`${participant.prenom} ${participant.nom}`, radius - 20, 10);
            ctx.restore();
        });

        // Dessiner la flèche de la roue
        drawArrow();
    }

    // Dessiner la flèche pointant vers le bas
    function drawArrow() {
        ctx.save();
        ctx.translate(canvas.width / 2, 20);  // Positionner la flèche en haut de la roue
        ctx.rotate(Math.PI);  // Faire pointer la flèche vers le bas
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(0, -30);  // Longueur de la flèche
        ctx.lineWidth = 4;
        ctx.strokeStyle = 'red';
        ctx.stroke();
        ctx.restore();
    }

    // Lancer la roue
    function spinWheel() {
        if (isSpinning) return;

        isSpinning = true;
        let numWinners = lot.Nbr_gagnants;
        winners = [];  // Réinitialiser les gagnants

        const spinTime = 3000;  // Durée de l'animation (3 secondes)
        const startTime = Date.now();

        function animate() {
            const elapsed = Date.now() - startTime;
            if (elapsed >= spinTime) {
                isSpinning = false;
                determineWinners(numWinners);
                return;
            }

            currentAngle += 0.05;  // Vitesse de rotation
            drawWheel();
            requestAnimationFrame(animate);
        }

        requestAnimationFrame(animate);
    }

    // Déterminer les gagnants
    function determineWinners(numWinners) {
        const numParticipants = participants.length;

        // Sélectionner aléatoirement les gagnants
        while (winners.length < numWinners) {
            const winnerIndex = Math.floor(Math.random() * numParticipants);
            const winner = participants[winnerIndex];
            if (!winners.includes(winner)) {
                winners.push(winner);
            }
        }

        displayWinners();
    }

    // Afficher les gagnants
    function displayWinners() {
        const winnerNames = winners.map(winner => `${winner.prenom} ${winner.nom}`).join(', ');
        winnerNameDisplay.textContent = `Gagnant(s): ${winnerNames}`;
    }

    // Écouter le clic du bouton pour lancer la roue
    spinButton.addEventListener('click', spinWheel);

    // Charger les données (participants et lot)
    Promise.all([loadParticipants(), loadLot()])
        .then(() => {
            console.log('Données chargées avec succès');
        })
        .catch(error => {
            console.error('Erreur lors du chargement des données:', error);
        });
});
