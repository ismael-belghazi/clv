<?php
$participants = json_decode(file_get_contents("../data/participants.json"), true);

$today = date("Y-m-d");

$winnersFile = "../data/gagnant.json";

if (file_exists($winnersFile)) {
    $winners = json_decode(file_get_contents($winnersFile), true);
} else {
    $winners = [];
}

if (isset($winners[$today])) {
    $winnerId = $winners[$today];
} else {
    $dayIndex = date("z") % count($participants);
    $winner = $participants[$dayIndex];

    while ($winner["aGagne"]) {
        $dayIndex = ($dayIndex + 1) % count($participants);
        $winner = $participants[$dayIndex];
    }

    $participants[$dayIndex]["aGagne"] = true;
    file_put_contents("../data/participants.json", json_encode($participants, JSON_PRETTY_PRINT));

    $winners[$today] = $winner["id"];
    file_put_contents($winnersFile, json_encode($winners, JSON_PRETTY_PRINT));
    $winnerId = $winner["id"];
}

header("Content-Type: application/json");
echo json_encode($participants[$winnerId - 1]);
?>
