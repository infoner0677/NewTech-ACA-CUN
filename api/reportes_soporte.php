<?php
declare(strict_types=1);

require_once __DIR__ . '/../config/conexion.php';
session_start();

if (($_SERVER['REQUEST_METHOD'] ?? 'GET') !== 'GET') {
    http_response_code(405);
    echo json_encode(['ok' => false, 'codigo_http' => 405, 'error' => 'Metodo no permitido'], JSON_UNESCAPED_UNICODE);
    exit;
}

if (!isset($_SESSION['usuario']) || ($_SESSION['usuario']['rol'] ?? '') !== 'admin') {
    http_response_code(403);
    echo json_encode(['ok' => false, 'codigo_http' => 403, 'error' => 'Acceso denegado'], JSON_UNESCAPED_UNICODE);
    exit;
}

$desde = trim((string)($_GET['desde'] ?? ''));
$hasta = trim((string)($_GET['hasta'] ?? ''));
if (preg_match('/^\d{4}-\d{2}-\d{2}$/', $desde) !== 1 || preg_match('/^\d{4}-\d{2}-\d{2}$/', $hasta) !== 1) {
    http_response_code(400);
    echo json_encode(['ok' => false, 'codigo_http' => 400, 'error' => 'Rango de fechas invalido (YYYY-MM-DD)'], JSON_UNESCAPED_UNICODE);
    exit;
}

try {
    $sqlTarifa = "SELECT precio_venta
                  FROM productos
                  WHERE categoria = 'soporte' AND activo = 1
                  ORDER BY id_producto ASC
                  LIMIT 1";
    $resTarifa = $conexion->query($sqlTarifa);
    $filaTarifa = $resTarifa ? $resTarifa->fetch_assoc() : null;
    $tarifaSoporte = $filaTarifa ? (float)$filaTarifa['precio_venta'] : 0.0;

    $sql = "SELECT
                TRIM(CONCAT(COALESCE(t.nombre, ''), ' ', COALESCE(t.apellido, ''))) AS tecnico,
                COUNT(*) AS cantidad_soportes,
                COUNT(*) * ? AS ganancia
            FROM solicitudes_soporte s
            INNER JOIN tecnicos t ON t.id_tecnico = s.id_tecnico
            WHERE s.fecha_atencion BETWEEN ? AND ?
            GROUP BY s.id_tecnico, t.nombre, t.apellido
            ORDER BY cantidad_soportes DESC, tecnico ASC";

    $stmt = $conexion->prepare($sql);
    $stmt->bind_param('dss', $tarifaSoporte, $desde, $hasta);
    $stmt->execute();
    $items = $stmt->get_result()->fetch_all(MYSQLI_ASSOC);

    $totalSoportes = 0;
    $gananciaTotal = 0.0;
    foreach ($items as &$row) {
        $row['tecnico'] = $row['tecnico'] !== '' ? $row['tecnico'] : 'Sin asignar';
        $row['cantidad_soportes'] = (int)$row['cantidad_soportes'];
        $row['ganancia'] = (float)$row['ganancia'];
        $totalSoportes += $row['cantidad_soportes'];
        $gananciaTotal += $row['ganancia'];
    }
    unset($row);

    echo json_encode([
        'ok' => true,
        'codigo_http' => 200,
        'tarifa_soporte' => $tarifaSoporte,
        'items' => $items,
        'total_soportes' => $totalSoportes,
        'ganancia_total' => $gananciaTotal
    ], JSON_UNESCAPED_UNICODE);
} catch (mysqli_sql_exception $e) {
    http_response_code(500);
    echo json_encode(['ok' => false, 'codigo_http' => 500, 'error' => 'Error al consultar reporte de soportes'], JSON_UNESCAPED_UNICODE);
}