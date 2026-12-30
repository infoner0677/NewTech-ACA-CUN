<?php
declare(strict_types=1);

require_once __DIR__ . '/../config/conexion.php';
session_start();

$metodo = $_SERVER['REQUEST_METHOD'] ?? 'GET';

if ($metodo !== 'POST') {
    http_response_code(405);
    echo json_encode([
        'ok' => false,
        'codigo_http' => 405,
        'error' => 'Metodo no permitido'
    ], JSON_UNESCAPED_UNICODE);
    exit;
}

$input = json_decode(file_get_contents('php://input'), true);
if (!is_array($input)) {
    http_response_code(400);
    echo json_encode([
        'ok' => false,
        'codigo_http' => 400,
        'error' => 'JSON invalido'
    ], JSON_UNESCAPED_UNICODE);
    exit;
}

$nombreCliente   = trim((string)($input['nombre_cliente'] ?? ''));
$apellidoCliente = trim((string)($input['apellido_cliente'] ?? ''));
$correoFactura   = strtolower(trim((string)($input['correo_factura'] ?? '')));
$telefono        = trim((string)($input['telefono_contacto'] ?? ''));
$direccion       = trim((string)($input['direccion_envio'] ?? ''));
$items           = $input['items'] ?? null;

if (
    $nombreCliente === '' ||
    $apellidoCliente === '' ||
    $correoFactura === '' || !filter_var($correoFactura, FILTER_VALIDATE_EMAIL) ||
    $telefono === '' ||
    $direccion === '' ||
    !is_array($items) || count($items) === 0
) {
    http_response_code(400);
    echo json_encode([
        'ok' => false,
        'codigo_http' => 400,
        'error' => 'Datos de facturacion incompletos o carrito vacio'
    ], JSON_UNESCAPED_UNICODE);
    exit;
}

$origen = 'web';
$idUsuarioSesion = null;
if (isset($_SESSION['usuario']['id_usuario'])) {
    $idUsuarioSesion = (int)$_SESSION['usuario']['id_usuario'];
    if (($_SESSION['usuario']['rol'] ?? '') === 'admin' && (($input['origen'] ?? '') === 'admin')) {
        $origen = 'admin';
    }
}

$conexion->begin_transaction();

try {
    // 1. Buscar o crear usuario por correo unico para la factura
    $stmtUser = $conexion->prepare("SELECT id_usuario FROM usuarios WHERE correo = ? LIMIT 1");
    $stmtUser->bind_param('s', $correoFactura);
    $stmtUser->execute();
    $filaUser = $stmtUser->get_result()->fetch_assoc();

    if ($filaUser) {
        // El usuario ya existe: se usa sin modificarlo. Los datos de esta compra quedan
        // guardados en la orden, asi nadie cambia los datos de otra cuenta escribiendo su correo.
        $idUsuarioFactura = (int)$filaUser['id_usuario'];
    } else {
        $rolDefault = 'cliente';
        $stmtInsUser = $conexion->prepare(
            "INSERT INTO usuarios (nombre, apellido, correo, telefono, direccion, rol) VALUES (?, ?, ?, ?, ?, ?)"
        );
        $stmtInsUser->bind_param('ssssss', $nombreCliente, $apellidoCliente, $correoFactura, $telefono, $direccion, $rolDefault);
        $stmtInsUser->execute();
        $idUsuarioFactura = (int)$conexion->insert_id;
    }

    $idUsuarioActor = $idUsuarioSesion ?? $idUsuarioFactura;

    // 2. Validar productos, stock y calcular total
    $detalleValidado = [];
    $totalOrden = 0.0;

    $stmtProd = $conexion->prepare(
        "SELECT id_producto, nombre, precio_venta, stock, activo FROM productos WHERE id_producto = ? FOR UPDATE"
    );

    foreach ($items as $item) {
        if (!is_array($item)) {
            $conexion->rollback();
            http_response_code(400);
            echo json_encode(['ok' => false, 'codigo_http' => 400, 'error' => 'Formato de item invalido'], JSON_UNESCAPED_UNICODE);
            exit;
        }

        $idProducto = (int)($item['id_producto'] ?? 0);
        $cantidad   = (int)($item['cantidad'] ?? 0);

        if ($idProducto <= 0 || $cantidad <= 0) {
            $conexion->rollback();
            http_response_code(400);
            echo json_encode(['ok' => false, 'codigo_http' => 400, 'error' => 'id_producto y cantidad deben ser mayores a 0'], JSON_UNESCAPED_UNICODE);
            exit;
        }

        $stmtProd->bind_param('i', $idProducto);
        $stmtProd->execute();
        $prod = $stmtProd->get_result()->fetch_assoc();

        if (!$prod || (int)$prod['activo'] !== 1) {
            $conexion->rollback();
            http_response_code(404);
            echo json_encode([
                'ok' => false,
                'codigo_http' => 404,
                'error' => "Producto {$idProducto} no encontrado o inactivo"
            ], JSON_UNESCAPED_UNICODE);
            exit;
        }

        $stockActual = (int)$prod['stock'];
        if ($stockActual < $cantidad) {
            $conexion->rollback();
            http_response_code(400);
            echo json_encode([
                'ok' => false,
                'codigo_http' => 400,
                'error' => "Stock insuficiente para {$prod['nombre']} (disponible: {$stockActual})"
            ], JSON_UNESCAPED_UNICODE);
            exit;
        }

        $precioUnitario = (float)$prod['precio_venta'];
        $subtotal = $precioUnitario * $cantidad;
        $totalOrden += $subtotal;

        $detalleValidado[] = [
            'id_producto'     => $idProducto,
            'nombre'          => $prod['nombre'],
            'cantidad'        => $cantidad,
            'precio_unitario' => $precioUnitario,
            'subtotal'        => $subtotal
        ];
    }

    // 3. Crear orden
    $stmtOrden = $conexion->prepare(
        "INSERT INTO ordenes (id_usuario, origen, nombre_cliente, apellido_cliente, correo_factura, telefono_contacto, direccion_envio, total, estado)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'confirmada')"
    );
    $stmtOrden->bind_param(
        'issssssd',
        $idUsuarioFactura,
        $origen,
        $nombreCliente,
        $apellidoCliente,
        $correoFactura,
        $telefono,
        $direccion,
        $totalOrden
    );
    $stmtOrden->execute();
    $idOrden = (int)$conexion->insert_id;

    // 4. Insertar detalle, descontar stock y registrar movimiento
    $stmtDet = $conexion->prepare(
        "INSERT INTO detalle_ordenes (id_orden, id_producto, cantidad, precio_unitario) VALUES (?, ?, ?, ?)"
    );
    $stmtStock = $conexion->prepare(
        "UPDATE productos SET stock = stock - ? WHERE id_producto = ?"
    );
    $stmtMov = $conexion->prepare(
        "INSERT INTO movimientos_inventario (id_producto, id_usuario, tipo, cantidad, motivo) VALUES (?, ?, 'venta', ?, ?)"
    );

    foreach ($detalleValidado as $det) {
        $stmtDet->bind_param('iiid', $idOrden, $det['id_producto'], $det['cantidad'], $det['precio_unitario']);
        $stmtDet->execute();

        $stmtStock->bind_param('ii', $det['cantidad'], $det['id_producto']);
        $stmtStock->execute();

        $motivo = "Orden #{$idOrden} ({$origen})";
        $stmtMov->bind_param('iiis', $det['id_producto'], $idUsuarioActor, $det['cantidad'], $motivo);
        $stmtMov->execute();
    }

    $conexion->commit();

    http_response_code(201);
    echo json_encode([
        'ok' => true,
        'codigo_http' => 201,
        'mensaje' => 'Orden y factura generadas correctamente',
        'factura' => [
            'id_orden'         => $idOrden,
            'origen'           => $origen,
            'cliente'          => $nombreCliente . ' ' . $apellidoCliente,
            'correo_factura'   => $correoFactura,
            'telefono'         => $telefono,
            'direccion_envio'  => $direccion,
            'total'            => round($totalOrden, 2),
            'items'            => $detalleValidado
        ]
    ], JSON_UNESCAPED_UNICODE);
} catch (mysqli_sql_exception $e) {
    $conexion->rollback();
    http_response_code(500);
    echo json_encode([
        'ok' => false,
        'codigo_http' => 500,
        'error' => 'Error al procesar la orden'
    ], JSON_UNESCAPED_UNICODE);
}