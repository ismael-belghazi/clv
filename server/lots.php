<?php
$filePath = "../data/lots.json";
if (!file_exists($filePath)) {
    http_response_code(500);
    echo json_encode(["error" => "Le fichier lots.json est introuvable."]);
    exit;
}

$lots = json_decode(file_get_contents($filePath), true);
if (json_last_error() !== JSON_ERROR_NONE) {
    http_response_code(500);
    echo json_encode(["error" => "Erreur de décodage JSON : " . json_last_error_msg()]);
    exit;
}

$dayIndex = date("z") % count($lots);
$lot = $lots[$dayIndex];

header("Content-Type: application/json");
echo json_encode($lot);
