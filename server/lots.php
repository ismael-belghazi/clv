<?php
header('Content-Type: application/json');

$lotFile = '../data/lots.json';

if (!file_exists($lotFile)) {
    echo json_encode(['error' => 'Fichier lots.json introuvable']);
    exit;
}

$lots = json_decode(file_get_contents($lotFile), true);

//Verif prcq je suis debile
if ($lots === null) {
    echo json_encode(['error' => 'Erreur lors du décodage des données JSON']);
    exit;
}

//A partir de la c pour la date etc
$jourDuMois = (int)date('d');


$lotDuJour = null;
foreach ($lots as $lot) {
    if ($lot['numero'] === $jourDuMois) {
        $lotDuJour = $lot;
        break;
    }
}

if ($lotDuJour === null) {
    echo json_encode(['error' => 'Aucun lot disponible pour aujourd\'hui']);
    exit;
}

echo json_encode(['lot' => $lotDuJour], JSON_PRETTY_PRINT);
?>
