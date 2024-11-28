<?php
header('Content-Type: application/json');

$participantsFile = '../data/participants.json';
$gagnantsFile = '../data/gagnants.json';

// Charger les participants depuis participants.json
if (!file_exists($participantsFile)) {
    echo json_encode(['error' => 'Fichier participants.json introuvable']);
    exit;
}

$participants = json_decode(file_get_contents($participantsFile), true);

if ($participants === null) {
    echo json_encode(['error' => 'Erreur lors du décodage des données JSON']);
    exit;
}

// Si une requête POST est envoyée pour sauvegarder les gagnants
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    // Récupérer les données envoyées en POST
    $inputData = json_decode(file_get_contents('php://input'), true);

    if (isset($inputData['gagnants']) && is_array($inputData['gagnants'])) {
        // Charger les anciens gagnants depuis gagnants.json
        $gagnants = [];
        if (file_exists($gagnantsFile)) {
            $gagnants = json_decode(file_get_contents($gagnantsFile), true);
            if ($gagnants === null) {
                $gagnants = [];
            }
        }

        // Calculer le numéro du jour (par exemple, basé sur le jour actuel du mois)
        $dayOfMonth = date('j'); // Numéro du jour du mois (1 à 31)

        // Trouver le numéro du gagnant du jour
        $dayWinners = array_filter($gagnants, function($winner) use ($dayOfMonth) {
            return $winner['jour'] == $dayOfMonth;
        });
        $dayWinnerCount = count($dayWinners);

        // Mettre à jour les participants et ajouter les nouveaux gagnants
        foreach ($inputData['gagnants'] as $newWinner) {
            // Mettre à jour le participant dans participants.json
            foreach ($participants as &$participant) {
                if ($participant['id'] === $newWinner['id']) {
                    $participant['aGagne'] = true; // Marquer le participant comme ayant gagné
                    break;
                }
            }

            // Ajouter un numéro de gagnant du jour
            $newWinnerData = [
                'jour' => $dayOfMonth,
                'numero' => $dayWinnerCount + 1, // Numéro du gagnant du jour
                'participant_id' => $newWinner['id'] // Ajouter uniquement l'ID du participant
            ];

            // Ajouter le gagnant à la liste des gagnants
            $gagnants[] = $newWinnerData;
            $dayWinnerCount++; // Incrémenter le numéro du gagnant pour le jour
        }

        // Sauvegarder les participants mis à jour dans participants.json
        file_put_contents($participantsFile, json_encode($participants, JSON_PRETTY_PRINT));

        // Sauvegarder les gagnants mis à jour dans gagnants.json
        if (file_put_contents($gagnantsFile, json_encode($gagnants, JSON_PRETTY_PRINT))) {
            echo json_encode(['success' => 'Gagnants sauvegardés avec succès']);
        } else {
            echo json_encode(['error' => 'Erreur lors de la sauvegarde des gagnants']);
        }

        exit;
    } else {
        echo json_encode(['error' => 'Aucune donnée de gagnants reçue']);
        exit;
    }
}

// Si la requête est une requête GET, envoyer les participants sans ceux qui ont gagné
$validParticipants = array_filter($participants, function($participant) {
    return !$participant['aGagne']; // Exclure ceux qui ont gagné
});

echo json_encode(['participants' => array_values($validParticipants)], JSON_PRETTY_PRINT);
?>
