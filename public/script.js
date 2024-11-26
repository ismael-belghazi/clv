function fetchWinner() {
    fetch('../server/gagnant.php')
        .then(response => response.json())
        .then(data => {
            document.getElementById('winner-name').textContent = `${data.prenom} ${data.nom}`;
        })
        .catch(err => console.error("Erreur lors du chargement du gagnant :", err));
}

function fetchLot() {
    fetch('../server/lots.php')
        .then(response => response.json())
        .then(data => {
            document.getElementById('lot-name-display').textContent = `Lot du jour : ${data.nom}`;
        })
        .catch(err => console.error("Erreur lors du chargement du lot :", err));
}

window.onload = () => {
    fetchWinner();
    fetchLot();
    drawWheel();
};
