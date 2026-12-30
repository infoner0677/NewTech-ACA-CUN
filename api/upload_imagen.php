<?php
declare(strict_types=1);

require_once __DIR__ . '/../config/conexion.php';
session_start();

$metodo = $_SERVER['REQUEST_METHOD'] ?? 'GET';

if (!isset($_SESSION['usuario']) || ($_SESSION['usuario']['rol'] ?? '') !== 'admin') {
    http_response_code(403);
    echo json_encode(['ok' => false, 'codigo_http' => 403, 'error' => 'Acceso denegado'], JSON_UNESCAPED_UNICODE);
    exit;
}

$categoriasPermitidas = ['pcs', 'laptops', 'perifericos', 'soporte'];
$cat = strtolower(trim((string)($_REQUEST['categoria'] ?? '')));
if (!in_array($cat, $categoriasPermitidas, true)) {
    http_response_code(400);
    echo json_encode(['ok' => false, 'codigo_http' => 400, 'error' => 'Categoria no valida'], JSON_UNESCAPED_UNICODE);
    exit;
}

$baseDir = realpath(__DIR__ . '/../assets/img');
if ($baseDir === false) {
    http_response_code(500);
    echo json_encode(['ok' => false, 'codigo_http' => 500, 'error' => 'Carpeta assets/img no encontrada'], JSON_UNESCAPED_UNICODE);
    exit;
}

$targetDir = $baseDir . DIRECTORY_SEPARATOR . $cat;
if (!is_dir($targetDir) && !mkdir($targetDir, 0775, true)) {
    http_response_code(500);
    echo json_encode(['ok' => false, 'codigo_http' => 500, 'error' => 'No se pudo crear la carpeta de categoria'], JSON_UNESCAPED_UNICODE);
    exit;
}

if ($metodo === 'GET') {
    $imagenes = [];
    foreach (scandir($targetDir) as $archivo) {
        if ($archivo === '.' || $archivo === '..') continue;
        $rutaFisica = $targetDir . DIRECTORY_SEPARATOR . $archivo;
        if (!is_file($rutaFisica)) continue;
        $ext = strtolower(pathinfo($archivo, PATHINFO_EXTENSION));
        if (in_array($ext, ['png', 'jpg', 'jpeg', 'webp', 'gif'], true)) {
            $imagenes[] = "assets/img/{$cat}/{$archivo}";
        }
    }
    echo json_encode(['ok' => true, 'codigo_http' => 200, 'imagenes' => $imagenes], JSON_UNESCAPED_UNICODE);
    exit;
}

if ($metodo === 'POST') {
    if (!isset($_FILES['imagen']) || (int)$_FILES['imagen']['error'] !== UPLOAD_ERR_OK) {
        http_response_code(400);
        echo json_encode(['ok' => false, 'codigo_http' => 400, 'error' => 'Archivo de imagen invalido'], JSON_UNESCAPED_UNICODE);
        exit;
    }

    $ext = strtolower(pathinfo((string)$_FILES['imagen']['name'], PATHINFO_EXTENSION));
    $extPermitidas = ['png', 'jpg', 'jpeg', 'webp', 'gif'];
    if (!in_array($ext, $extPermitidas, true)) {
        http_response_code(400);
        echo json_encode(['ok' => false, 'codigo_http' => 400, 'error' => 'Formato de imagen no permitido'], JSON_UNESCAPED_UNICODE);
        exit;
    }

    $nombreBase = preg_replace('/[^a-zA-Z0-9_-]/', '_', pathinfo((string)$_FILES['imagen']['name'], PATHINFO_FILENAME));
    $nombreFinal = ($nombreBase !== '' ? $nombreBase : 'img') . '_' . time() . '.' . $ext;
    $destino = $targetDir . DIRECTORY_SEPARATOR . $nombreFinal;

    if (!move_uploaded_file((string)$_FILES['imagen']['tmp_name'], $destino)) {
        http_response_code(500);
        echo json_encode(['ok' => false, 'codigo_http' => 500, 'error' => 'No se pudo guardar la imagen'], JSON_UNESCAPED_UNICODE);
        exit;
    }

    http_response_code(201);
    echo json_encode([
        'ok' => true,
        'codigo_http' => 201,
        'ruta' => "assets/img/{$cat}/{$nombreFinal}"
    ], JSON_UNESCAPED_UNICODE);
    exit;
}

http_response_code(405);
echo json_encode(['ok' => false, 'codigo_http' => 405, 'error' => 'Metodo no permitido'], JSON_UNESCAPED_UNICODE);