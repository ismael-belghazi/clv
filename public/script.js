document.addEventListener('DOMContentLoaded', function() {
    const canvas = document.getElementById('wheel');
    const ctx = canvas.getContext('2d');
    const lotNameDisplay = document.getElementById('lot-name');
    const winnerNameDisplay = document.getElementById('winner-name');
    const testButton = document.getElementById('test-button'); // Bouton temporaire pour tester a suprimée avant le 1 decembre les bebou

    let participants = [];
    let lot = {};
    let currentAngle = 0;
    let isSpinning = false;
    let winners = [];


    function loadParticipants() {
        return fetch('../server/gagnant.php')  
            .then(response => response.json())  
            .then(data => {
                if (Array.isArray(data)) {
                    participants = data;
                } else {
                    console.error("Les données récupérées ne sont pas un tableau.", data);
                    participants = [];  
                }
                drawWheel();  
            })
            .catch(error => {
                console.error('Erreur lors du chargement des participants:', error);
                participants = [];  
            });
    }
    
    

    function loadLot() {
        return fetch('../server/lots.php')
            .then(response => response.json())
            .then(data => {
                lot = data;
                lotNameDisplay.textContent = `Lot du jour: ${lot.nom} (${lot.Nbr_gagnants} gagnant(s))`;
            })
            .catch(error => console.error('Erreur lors du chargement du lot:', error));
    }

    function drawWheel() {
        const numParticipants = participants.filter(p => p.aGagne === false).length; 
        const arcSize = (2 * Math.PI) / numParticipants;
        const radius = canvas.width / 2;

        ctx.clearRect(0, 0, canvas.width, canvas.height);

        participants.forEach((participant, i) => {
            if (participant.aGagne) return; 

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
            ctx.font = "16px Arial";
            ctx.fillStyle = "#fff";
            ctx.fillText(`${participant.prenom} ${participant.nom}`, radius - 20, 10);
            ctx.restore();
        });

        drawArrow();
    }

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

    function startAutomaticSpin() {
        const now = new Date();
        const nextSpinTime = new Date();
        nextSpinTime.setHours(16, 0, 0, 0);  // Fixer l'heure de lancement à 16h

        if (now >= nextSpinTime) {
            spinWheel();  // Si l'heure actuelle est déjà 16h ou après, lancer immédiatement la roue
        }

        const delay = nextSpinTime - now;

        setTimeout(() => {
            spinWheel();  // Lancer la roue à 16h
            setInterval(spinWheel, 24 * 60 * 60 * 1000);  //heure demarrage roue
        }, delay);
    }


    function spinWheel() {
        if (isSpinning || participants.length === 0) return;

        isSpinning = true;
        let numWinners = lot.Nbr_gagnants;
        winners = [];  

        const spinTime = 3000;  
        const startTime = Date.now();

        function animate() {
            const elapsed = Date.now() - startTime;
            if (elapsed >= spinTime) {
                isSpinning = false;
                determineWinners(numWinners);
                return;
            }

            currentAngle += 0.05;  
            drawWheel();
            requestAnimationFrame(animate);
        }

        requestAnimationFrame(animate);
    }

    function determineWinners(numWinners) {
        const numParticipants = participants.filter(p => p.aGagne === false).length;

        while (winners.length < numWinners) {
            const winnerIndex = Math.floor(Math.random() * numParticipants);
            const winner = participants[winnerIndex];
            if (!winners.includes(winner) && winner.aGagne === false) {
                winners.push(winner);
                participants[participants.indexOf(winner)].aGagne = true;  
            }
        }

        fetch('../server/gagnant.php', {
            method: 'POST',
            body: JSON.stringify({ ids: winners.map(w => w.id) }),
            headers: {
                'Content-Type': 'application/json',
            }
        })
        .then(() => {
            winnerNameDisplay.textContent = `Gagnants: ${winners.map(w => `${w.prenom} ${w.nom}`).join(', ')}`;
            drawWheel();  
        })
        .catch(error => console.error('Erreur lors de l\'enregistrement des gagnants:', error));
    }

    testButton.addEventListener('click', function() {
        spinWheel();
    });

    loadParticipants();
    loadLot();
    startAutomaticSpin();
});
