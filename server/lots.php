<?php
$lots = json_decode(file_get_contents("../data/lots.json"), true);

$dayIndex = date("z") % count($lots);
$lot = $lots[$dayIndex];

header("Content-Type: application/json");
echo json_encode($lot);
?>
