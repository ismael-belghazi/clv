<?php
header('Content-Type: application/json');

$participantsFile = '../data/participants.json';

if (!file_exists($participantsFile)) {
    echo json_encode(['error' => 'Fichier participants.json introuvable']);
    exit;
}

$participants = json_decode(file_get_contents($participantsFile), true);

if ($participants === null) {
    echo json_encode(['error' => 'Erreur lors du décodage des données JSON']);
    exit;
}

echo json_encode(['participants' => $participants], JSON_PRETTY_PRINT);
?>
