<?php
declare(strict_types=1);

header('Content-Type: application/json; charset=utf-8');
date_default_timezone_set('America/Bogota');

mysqli_report(MYSQLI_REPORT_ERROR | MYSQLI_REPORT_STRICT);

// Las credenciales NO se escriben aqui: se leen de config/credenciales.php,
// que no se sube a GitHub. Copie credenciales.example.php como credenciales.php.
$credenciales = [
    'host'     => '127.0.0.1',
    'usuario'  => 'root',
    'password' => '',
    'base'     => 'newtech_db',
    'puerto'   => 3306,
];
$archivoCredenciales = __DIR__ . '/credenciales.php';
if (is_file($archivoCredenciales)) {
    $credenciales = array_merge($credenciales, require $archivoCredenciales);
}

$dbHost = (string)$credenciales['host'];
$dbUser = (string)$credenciales['usuario'];
$dbPass = (string)$credenciales['password'];
$dbName = (string)$credenciales['base'];
$dbPort = (int)$credenciales['puerto'];

try {
    $conexion = new mysqli($dbHost, $dbUser, $dbPass, $dbName, $dbPort);
    $conexion->set_charset('utf8mb4');
} catch (mysqli_sql_exception $e) {
    http_response_code(500);
    echo json_encode([
        'ok' => false,
        'error' => 'Error de conexion a la base de datos',
        'codigo_http' => 500
    ], JSON_UNESCAPED_UNICODE);
    exit;
}