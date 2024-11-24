<<<<<<< HEAD
<div id="blou"></div>
=======
<?php
define('LOTS_FILE', 'lots.json');
define('PARTICIPANTS_FILE', 'participants.json');

function chargerJSON($fichier) {
    if (!file_exists($fichier)) {
        echo "Fichier {$fichier} introuvable. Création d'une structure vide.\n";
        return [];
    }

    $contenu = file_get_contents($fichier);
    $data = json_decode($contenu, true);

    if (json_last_error() !== JSON_ERROR_NONE) {
        echo "Erreur de décodage JSON dans le fichier {$fichier}: " . json_last_error_msg() . "\n";
        return [];
    }

    echo "Fichier {$fichier} chargé avec succès.\n";
    return $data;
}

function sauvegarderJSON($fichier, $data) {
    $contenu = json_encode($data, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE);
    
    if ($contenu === false) {
        echo "Erreur d'encodage JSON: " . json_last_error_msg() . "\n";
        return false;
    }

    file_put_contents($fichier, $contenu);
    echo "Données sauvegardées dans {$fichier}.\n";
    return true;
}

function initialiserFichiers() {
    $lots = chargerJSON(LOTS_FILE);
    $participants = chargerJSON(PARTICIPANTS_FILE);
    return [$lots, $participants];
}

list($lots, $participants) = initialiserFichiers();

echo "Lots chargés :\n";
print_r($lots);

echo "Participants chargés :\n";
print_r($participants);
>>>>>>> 13de78e45c93d01bc469c024723c57f74854c5cf
