<?php
$participants = json_decode(file_get_contents("../data/participants.json"), true);
$winnersFile = "../data/gagnant.json";

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $data = json_decode(file_get_contents("php://input"), true);
    $winnerIds = $data['ids']; 

    foreach ($participants as &$participant) {
        if (in_array($participant['id'], $winnerIds)) {
            $participant['aGagne'] = true;
        }
    }

    file_put_contents("../data/participants.json", json_encode($participants, JSON_PRETTY_PRINT));

    $today = date("Y-m-d");
    $winners = file_exists($winnersFile) ? json_decode(file_get_contents($winnersFile), true) : [];
    $winners[$today] = $winnerIds;
    file_put_contents($winnersFile, json_encode($winners, JSON_PRETTY_PRINT));
}

header("Content-Type: application/json");
echo json_encode($participants); 
?>
