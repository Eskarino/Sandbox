<?php
header('Content-Type: application/json');
echo json_encode(['heure' => date('H:i:s')]);
