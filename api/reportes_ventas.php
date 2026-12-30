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
    $sql = "SELECT
                p.nombre AS producto,
                SUM(d.cantidad) AS cantidad,
                COALESCE(SUM(d.cantidad * p.precio_compra), 0) AS valor_compra,
                COALESCE(SUM(d.cantidad * d.precio_unitario), 0) AS valor_venta,
                COALESCE(SUM(d.cantidad * (d.precio_unitario - p.precio_compra)), 0) AS ganancia
            FROM detalle_ordenes d
            INNER JOIN ordenes o ON o.id_orden = d.id_orden
            INNER JOIN productos p ON p.id_producto = d.id_producto
            WHERE DATE(o.fecha_orden) BETWEEN ? AND ?
              AND o.estado <> 'cancelada'
            GROUP BY p.id_producto, p.nombre
            ORDER BY ganancia DESC, cantidad DESC";

    $stmt = $conexion->prepare($sql);
    $stmt->bind_param('ss', $desde, $hasta);
    $stmt->execute();
    $filas = $stmt->get_result()->fetch_all(MYSQLI_ASSOC);

    http_response_code(200);
    echo json_encode(['ok' => true, 'codigo_http' => 200, 'data' => $filas], JSON_UNESCAPED_UNICODE);
} catch (mysqli_sql_exception $e) {
    http_response_code(500);
    echo json_encode([
        'ok' => false,
        'codigo_http' => 500,
        'error' => 'Error al consultar reporte de ventas'
    ], JSON_UNESCAPED_UNICODE);
}