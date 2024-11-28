document.addEventListener('DOMContentLoaded', function () {
    const canvas = document.getElementById('wheel');
    const ctx = canvas.getContext('2d');
    const lotNameDisplay = document.getElementById('lot-name');
    const winnerNameDisplay = document.getElementById('winner-name');

    let participants = [];
    let lot = {};
    let winners = [];
    let currentAngle = 0;
    let isSpinning = false;


    function loadParticipants() {
        return fetch('../server/gagnant.php')
            .then(response => {
                if (!response.ok) {
                    throw new Error(`Erreur HTTP: ${response.status}`);
                }
                return response.text();
            })
            .then(data => {
                try {
                    const jsonData = JSON.parse(data);
                    participants = jsonData.participants || [];
                    drawWheel();
                } catch (e) {
                    console.error("Erreur lors du parsing JSON:", e);
                    participants = [];
                }
            })
            .catch(error => {
                console.error('Erreur lors du chargement des participants:', error);
                participants = [];
            });
    }
    

    function loadLot() {
        return fetch('../server/lots.php')
            .then(response => {
                if (!response.ok) {
                    throw new Error(`Erreur HTTP: ${response.status}`);
                }
                return response.text();
            })
            .then(data => {
                try {
                    const jsonData = JSON.parse(data);
                    lot = jsonData.lot || {};
                    drawLot();
                } catch (e) {
                    console.error("Erreur lors du parsing JSON:", e);
                }
            })
            .catch(error => {
                console.error('Erreur lors du chargement du lot:', error);
            });
    }

    //Dessin de la roue
    function drawWheel() {
        const validParticipants = participants.filter(p => !p.aGagne);
        const numParticipants = validParticipants.length;
        if (numParticipants === 0) return;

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

    //Dessin de la flèche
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

    //Ecrire le lot
    function drawLot() {
        lotNameDisplay.textContent = `Lot du jour: ${lot.nom || 'Inconnu'}`;
    }

    // Lancer la roue
    function spinWheel() {
        if (isSpinning || participants.length === 0) return;

        isSpinning = true;
        const spinDuration = 3000; // Durée en ms
        const startTime = Date.now();

        function animate() {
            const elapsed = Date.now() - startTime;
            if (elapsed >= spinDuration) {
                isSpinning = false;
                selectWinners();
                return;
            }

            currentAngle += 0.05;
            drawWheel();
            requestAnimationFrame(animate);
        }

        requestAnimationFrame(animate);
    }

    // Sélection des gagnants (marche moyen voir pas du tt a refaire)
    async function selectWinners() {
        const validParticipants = participants.filter(p => !p.aGagne && lot.categorie.includes(p.categorie[0]));
        if (validParticipants.length === 0) {
            console.error("Aucun participant valide pour le lot du jour.");
            return;
        }

        winners = [];
        while (winners.length < lot.Nbr_gagnants) {
            const randomIndex = Math.floor(Math.random() * validParticipants.length);
            const winner = validParticipants[randomIndex];
            if (!winners.includes(winner)) winners.push(winner);
        }

        winners.forEach(winner => {
            const participant = participants.find(p => p.id === winner.id);
            if (participant) participant.aGagne = true;
        });

        await saveWinners();
        drawWheel();

        winnerNameDisplay.textContent = `Gagnants : ${winners.map(w => `${w.prenom} ${w.nom}`).join(', ')}`;
    }

    // Sauvegarder les gagnants (vu que les gagnants sont encore mal choisi a voir si cette partie marche)
    async function saveWinners() {
        try {
            await fetch('../server/gagnant.php', {
                method: 'POST',
                body: JSON.stringify({ ids: winners.map(w => w.id) }),
                headers: { 'Content-Type': 'application/json' }
            });
        } catch (error) {
            console.error("Erreur lors de l'enregistrement des gagnants :", error);
        }
    }

    //Spin auto a 16h
    function startAutomaticSpin() {
        const now = new Date();
        const nextSpinTime = new Date();
        nextSpinTime.setHours(16, 0, 0, 0);

        const delay = Math.max(nextSpinTime - now, 0);
        setTimeout(() => {
            spinWheel();
            setInterval(spinWheel, 24 * 60 * 60 * 1000); // Relancer tous les jours à 16h
        }, delay);
    }

    
    
    
    // Init en gros pas touche
    loadParticipants();
    loadLot();
    startAutomaticSpin();

    document.getElementById('BtnUrgence').addEventListener('click', spinWheel); // Bouton pour tester
});
