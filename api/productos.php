<?php
declare(strict_types=1);

require_once __DIR__ . '/../config/conexion.php';
session_start();

$metodo = $_SERVER['REQUEST_METHOD'] ?? 'GET';

if ($metodo === 'GET') {
    $categoria = trim($_GET['categoria'] ?? '');
    $buscar    = trim($_GET['buscar'] ?? '');

    $sql = "SELECT id_producto, nombre, categoria, caracteristicas, precio_compra, precio_venta, stock, activo, imagen_url
            FROM productos
            WHERE activo = 1";
    $params = [];
    $types  = '';

    $categoriasValidas = ['laptops', 'pcs', 'perifericos', 'soporte'];
    if ($categoria !== '' && in_array($categoria, $categoriasValidas, true)) {
        $sql .= " AND categoria = ?";
        $params[] = $categoria;
        $types .= 's';
    }

    if ($buscar !== '') {
        $sql .= " AND (nombre LIKE ? OR caracteristicas LIKE ?)";
        $like = '%' . $buscar . '%';
        $params[] = $like;
        $params[] = $like;
        $types .= 'ss';
    }

    $sql .= " ORDER BY id_producto DESC";

    try {
        $stmt = $conexion->prepare($sql);
        if ($types !== '') {
            $stmt->bind_param($types, ...$params);
        }
        $stmt->execute();
        $resultado = $stmt->get_result();
        $productos = $resultado->fetch_all(MYSQLI_ASSOC);

        http_response_code(200);
        echo json_encode([
            'ok' => true,
            'codigo_http' => 200,
            'total' => count($productos),
            'data' => $productos
        ], JSON_UNESCAPED_UNICODE);
    } catch (mysqli_sql_exception $e) {
        http_response_code(500);
        echo json_encode([
            'ok' => false,
            'codigo_http' => 500,
            'error' => 'Error al consultar productos'
        ], JSON_UNESCAPED_UNICODE);
    }
    exit;
}

if ($metodo === 'POST') {
    if (!isset($_SESSION['usuario'])) {
        http_response_code(401);
        echo json_encode(['ok' => false, 'codigo_http' => 401, 'error' => 'No autenticado'], JSON_UNESCAPED_UNICODE);
        exit;
    }

    if (($_SESSION['usuario']['rol'] ?? '') !== 'admin') {
        http_response_code(403);
        echo json_encode(['ok' => false, 'codigo_http' => 403, 'error' => 'Acceso denegado: requiere rol admin'], JSON_UNESCAPED_UNICODE);
        exit;
    }

    $input = json_decode(file_get_contents('php://input'), true);
    if (!is_array($input)) {
        http_response_code(400);
        echo json_encode(['ok' => false, 'codigo_http' => 400, 'error' => 'JSON invalido'], JSON_UNESCAPED_UNICODE);
        exit;
    }

    $nombre          = trim((string)($input['nombre'] ?? ''));
    $categoria       = trim((string)($input['categoria'] ?? ''));
    $caracteristicas = trim((string)($input['caracteristicas'] ?? ''));
    $precioCompra    = $input['precio_compra'] ?? null;
    $precioVenta     = $input['precio_venta'] ?? null;
    $stock           = $input['stock'] ?? 0;
    $imagenUrl       = trim((string)($input['imagen_url'] ?? 'assets/img/default.png'));

    $categoriasValidas = ['laptops', 'pcs', 'perifericos', 'soporte'];
    if (
        $nombre === '' ||
        !in_array($categoria, $categoriasValidas, true) ||
        $caracteristicas === '' ||
        !is_numeric($precioCompra) || (float)$precioCompra < 0 ||
        !is_numeric($precioVenta) || (float)$precioVenta <= 0 ||
        !is_numeric($stock) || (int)$stock < 0
    ) {
        http_response_code(400);
        echo json_encode([
            'ok' => false,
            'codigo_http' => 400,
            'error' => 'Datos de producto incompletos o invalidos'
        ], JSON_UNESCAPED_UNICODE);
        exit;
    }

    try {
        $stmt = $conexion->prepare(
            "INSERT INTO productos (nombre, categoria, caracteristicas, precio_compra, precio_venta, stock, imagen_url)
             VALUES (?, ?, ?, ?, ?, ?, ?)"
        );
        $pCompra = (float)$precioCompra;
        $pVenta  = (float)$precioVenta;
        $cant    = (int)$stock;
        $img     = $imagenUrl !== '' ? $imagenUrl : 'assets/img/default.png';

        $stmt->bind_param('sssddis', $nombre, $categoria, $caracteristicas, $pCompra, $pVenta, $cant, $img);
        $stmt->execute();

        http_response_code(201);
        echo json_encode([
            'ok' => true,
            'codigo_http' => 201,
            'id_producto' => $conexion->insert_id,
            'mensaje' => 'Producto creado correctamente'
        ], JSON_UNESCAPED_UNICODE);
    } catch (mysqli_sql_exception $e) {
        http_response_code(500);
        echo json_encode([
            'ok' => false,
            'codigo_http' => 500,
            'error' => 'Error al guardar el producto'
        ], JSON_UNESCAPED_UNICODE);
    }
    exit;
}

if ($metodo === 'PUT') {
    if (!isset($_SESSION['usuario'])) {
        http_response_code(401);
        echo json_encode(['ok' => false, 'codigo_http' => 401, 'error' => 'No autenticado'], JSON_UNESCAPED_UNICODE);
        exit;
    }

    if (($_SESSION['usuario']['rol'] ?? '') !== 'admin') {
        http_response_code(403);
        echo json_encode(['ok' => false, 'codigo_http' => 403, 'error' => 'Acceso denegado: requiere rol admin'], JSON_UNESCAPED_UNICODE);
        exit;
    }

    $input = json_decode(file_get_contents('php://input'), true);
    if (!is_array($input)) {
        http_response_code(400);
        echo json_encode(['ok' => false, 'codigo_http' => 400, 'error' => 'JSON invalido'], JSON_UNESCAPED_UNICODE);
        exit;
    }

    $idProducto      = (int)($input['id_producto'] ?? 0);
    $nombre          = trim((string)($input['nombre'] ?? ''));
    $categoria       = trim((string)($input['categoria'] ?? ''));
    $caracteristicas = trim((string)($input['caracteristicas'] ?? ''));
    $precioCompra    = $input['precio_compra'] ?? null;
    $precioVenta     = $input['precio_venta'] ?? null;
    $sumarStock      = (int)($input['sumar_stock'] ?? 0);
    $imagenUrl       = trim((string)($input['imagen_url'] ?? ''));

    $categoriasValidas = ['laptops', 'pcs', 'perifericos', 'soporte'];
    if (
        $idProducto <= 0 ||
        $nombre === '' ||
        !in_array($categoria, $categoriasValidas, true) ||
        $caracteristicas === '' ||
        !is_numeric($precioCompra) || (float)$precioCompra < 0 ||
        !is_numeric($precioVenta) || (float)$precioVenta <= 0 ||
        $sumarStock < 0
    ) {
        http_response_code(400);
        echo json_encode([
            'ok' => false,
            'codigo_http' => 400,
            'error' => 'Datos de actualizacion incompletos o invalidos'
        ], JSON_UNESCAPED_UNICODE);
        exit;
    }

    try {
        $stmtStock = $conexion->prepare("SELECT stock, imagen_url FROM productos WHERE id_producto = ? LIMIT 1");
        $stmtStock->bind_param('i', $idProducto);
        $stmtStock->execute();
        $actual = $stmtStock->get_result()->fetch_assoc();

        if (!$actual) {
            http_response_code(404);
            echo json_encode(['ok' => false, 'codigo_http' => 404, 'error' => 'Producto no encontrado'], JSON_UNESCAPED_UNICODE);
            exit;
        }

        $nuevoStock = (int)$actual['stock'] + $sumarStock;
        $imgFinal   = $imagenUrl !== '' ? $imagenUrl : (string)$actual['imagen_url'];
        $pCompra    = (float)$precioCompra;
        $pVenta     = (float)$precioVenta;

        $stmt = $conexion->prepare(
            "UPDATE productos
             SET nombre = ?, categoria = ?, caracteristicas = ?, precio_compra = ?, precio_venta = ?, stock = ?, imagen_url = ?
             WHERE id_producto = ?"
        );
        $stmt->bind_param('sssddisi', $nombre, $categoria, $caracteristicas, $pCompra, $pVenta, $nuevoStock, $imgFinal, $idProducto);
        $stmt->execute();

        http_response_code(200);
        echo json_encode([
            'ok' => true,
            'codigo_http' => 200,
            'stock_anterior' => (int)$actual['stock'],
            'stock_nuevo' => $nuevoStock,
            'mensaje' => 'Producto actualizado correctamente'
        ], JSON_UNESCAPED_UNICODE);
    } catch (mysqli_sql_exception $e) {
        http_response_code(500);
        echo json_encode([
            'ok' => false,
            'codigo_http' => 500,
            'error' => 'Error al actualizar el producto'
        ], JSON_UNESCAPED_UNICODE);
    }
    exit;
}

if ($metodo === 'DELETE') {
    if (!isset($_SESSION['usuario'])) {
        http_response_code(401);
        echo json_encode(['ok' => false, 'codigo_http' => 401, 'error' => 'No autenticado'], JSON_UNESCAPED_UNICODE);
        exit;
    }

    if (($_SESSION['usuario']['rol'] ?? '') !== 'admin') {
        http_response_code(403);
        echo json_encode(['ok' => false, 'codigo_http' => 403, 'error' => 'Acceso denegado: requiere rol admin'], JSON_UNESCAPED_UNICODE);
        exit;
    }

    $idProducto = (int)($_GET['id_producto'] ?? 0);
    if ($idProducto <= 0) {
        $input = json_decode(file_get_contents('php://input'), true);
        $idProducto = is_array($input) ? (int)($input['id_producto'] ?? 0) : 0;
    }

    if ($idProducto <= 0) {
        http_response_code(400);
        echo json_encode(['ok' => false, 'codigo_http' => 400, 'error' => 'id_producto invalido'], JSON_UNESCAPED_UNICODE);
        exit;
    }

    try {
        $stmt = $conexion->prepare("UPDATE productos SET activo = 0 WHERE id_producto = ?");
        $stmt->bind_param('i', $idProducto);
        $stmt->execute();

        if ($stmt->affected_rows === 0) {
            http_response_code(404);
            echo json_encode(['ok' => false, 'codigo_http' => 404, 'error' => 'Producto no encontrado'], JSON_UNESCAPED_UNICODE);
            exit;
        }

        http_response_code(200);
        echo json_encode([
            'ok' => true,
            'codigo_http' => 200,
            'mensaje' => 'Producto eliminado correctamente'
        ], JSON_UNESCAPED_UNICODE);
    } catch (mysqli_sql_exception $e) {
        http_response_code(500);
        echo json_encode([
            'ok' => false,
            'codigo_http' => 500,
            'error' => 'Error al eliminar el producto'
        ], JSON_UNESCAPED_UNICODE);
    }
    exit;
}

http_response_code(405);
echo json_encode(['ok' => false, 'codigo_http' => 405, 'error' => 'Metodo no permitido'], JSON_UNESCAPED_UNICODE);