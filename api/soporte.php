<?php
declare(strict_types=1);

require_once __DIR__ . '/../config/conexion.php';
session_start();

$metodo = $_SERVER['REQUEST_METHOD'] ?? 'GET';

if ($metodo === 'GET') {
    // La lista de tickets tiene datos personales de clientes: solo el administrador la ve
    if (!isset($_SESSION['usuario']) || ($_SESSION['usuario']['rol'] ?? '') !== 'admin') {
        http_response_code(403);
        echo json_encode(['ok' => false, 'codigo_http' => 403, 'error' => 'Acceso denegado: requiere rol admin'], JSON_UNESCAPED_UNICODE);
        exit;
    }

    try {
        $sql = "SELECT s.id_ticket, s.id_usuario, s.id_orden, s.id_tecnico, s.asunto, s.descripcion,
                       s.fecha_atencion, s.franja_horaria, s.estado, s.creado_en,
                       t.nombre AS tecnico_nombre, t.apellido AS tecnico_apellido, t.especialidad,
                       u.nombre AS cliente_nombre, u.apellido AS cliente_apellido, u.correo AS cliente_correo
                FROM solicitudes_soporte s
                INNER JOIN tecnicos t ON t.id_tecnico = s.id_tecnico
                INNER JOIN usuarios u ON u.id_usuario = s.id_usuario
                ORDER BY s.id_ticket DESC";

        $resultado = $conexion->query($sql);
        $tickets = $resultado->fetch_all(MYSQLI_ASSOC);

        http_response_code(200);
        echo json_encode([
            'ok' => true,
            'codigo_http' => 200,
            'total' => count($tickets),
            'data' => $tickets
        ], JSON_UNESCAPED_UNICODE);
    } catch (mysqli_sql_exception $e) {
        http_response_code(500);
        echo json_encode([
            'ok' => false,
            'codigo_http' => 500,
            'error' => 'Error al consultar solicitudes de soporte'
        ], JSON_UNESCAPED_UNICODE);
    }
    exit;
}

if ($metodo === 'POST') {
    $input = json_decode(file_get_contents('php://input'), true);
    if (!is_array($input)) {
        http_response_code(400);
        echo json_encode(['ok' => false, 'codigo_http' => 400, 'error' => 'JSON invalido'], JSON_UNESCAPED_UNICODE);
        exit;
    }

    $asunto        = trim((string)($input['asunto'] ?? ''));
    $descripcion   = trim((string)($input['descripcion'] ?? ''));
    $fechaAtencion = trim((string)($input['fecha_atencion'] ?? ''));
    $franja        = trim((string)($input['franja_horaria'] ?? 'manana'));
    $correoCliente = strtolower(trim((string)($input['correo'] ?? '')));
    $nombreCliente = trim((string)($input['nombre'] ?? 'Cliente'));
    $idOrden       = isset($input['id_orden']) && $input['id_orden'] !== '' ? (int)$input['id_orden'] : null;

    // Fecha real (YYYY-MM-DD) y desde hoy en adelante; no se agenda soporte en el pasado
    $fechaValida = preg_match('/^\d{4}-\d{2}-\d{2}$/', $fechaAtencion) === 1
        && checkdate((int)substr($fechaAtencion, 5, 2), (int)substr($fechaAtencion, 8, 2), (int)substr($fechaAtencion, 0, 4))
        && $fechaAtencion >= date('Y-m-d');
    $franjasValidas = ['manana', 'tarde'];

    if (
        $asunto === '' ||
        $descripcion === '' ||
        !$fechaValida ||
        !in_array($franja, $franjasValidas, true)
    ) {
        http_response_code(400);
        echo json_encode([
            'ok' => false,
            'codigo_http' => 400,
            'error' => 'Datos de soporte incompletos o invalidos (fecha YYYY-MM-DD desde hoy, franja manana/tarde)'
        ], JSON_UNESCAPED_UNICODE);
        exit;
    }

    try {
        // Determinar id_usuario (sesion activa o correo indicado)
        $idUsuario = null;
        if (isset($_SESSION['usuario']['id_usuario'])) {
            $idUsuario = (int)$_SESSION['usuario']['id_usuario'];
        } elseif ($correoCliente !== '' && filter_var($correoCliente, FILTER_VALIDATE_EMAIL)) {
            $stmtU = $conexion->prepare("SELECT id_usuario FROM usuarios WHERE correo = ? LIMIT 1");
            $stmtU->bind_param('s', $correoCliente);
            $stmtU->execute();
            $filaU = $stmtU->get_result()->fetch_assoc();

            if ($filaU) {
                $idUsuario = (int)$filaU['id_usuario'];
            } else {
                $rolDefault = 'cliente';
                $stmtInsU = $conexion->prepare(
                    "INSERT INTO usuarios (nombre, apellido, correo, rol) VALUES (?, '', ?, ?)"
                );
                $stmtInsU->bind_param('sss', $nombreCliente, $correoCliente, $rolDefault);
                $stmtInsU->execute();
                $idUsuario = (int)$conexion->insert_id;
            }
        } else {
            http_response_code(400);
            echo json_encode([
                'ok' => false,
                'codigo_http' => 400,
                'error' => 'Debes iniciar sesion o indicar un correo valido'
            ], JSON_UNESCAPED_UNICODE);
            exit;
        }

        // Validar orden opcional
        if ($idOrden !== null && $idOrden > 0) {
            $stmtO = $conexion->prepare("SELECT id_orden FROM ordenes WHERE id_orden = ? LIMIT 1");
            $stmtO->bind_param('i', $idOrden);
            $stmtO->execute();
            if (!$stmtO->get_result()->fetch_assoc()) {
                http_response_code(404);
                echo json_encode([
                    'ok' => false,
                    'codigo_http' => 404,
                    'error' => 'La orden indicada no existe'
                ], JSON_UNESCAPED_UNICODE);
                exit;
            }
        } else {
            $idOrden = null;
        }

        // Asignacion automatica al azar de un tecnico activo
        $resTec = $conexion->query(
            "SELECT id_tecnico, nombre, apellido, especialidad, telefono
             FROM tecnicos
             WHERE activo = 1
             ORDER BY RAND()
             LIMIT 1"
        );
        $tecnico = $resTec->fetch_assoc();

        if (!$tecnico) {
            http_response_code(404);
            echo json_encode([
                'ok' => false,
                'codigo_http' => 404,
                'error' => 'No hay tecnicos activos disponibles'
            ], JSON_UNESCAPED_UNICODE);
            exit;
        }

        $idTecnico = (int)$tecnico['id_tecnico'];

        $stmt = $conexion->prepare(
            "INSERT INTO solicitudes_soporte
                (id_usuario, id_orden, id_tecnico, asunto, descripcion, fecha_atencion, franja_horaria, estado)
             VALUES (?, ?, ?, ?, ?, ?, ?, 'asignado')"
        );
        $stmt->bind_param(
            'iiissss',
            $idUsuario,
            $idOrden,
            $idTecnico,
            $asunto,
            $descripcion,
            $fechaAtencion,
            $franja
        );
        $stmt->execute();
        $idTicket = (int)$conexion->insert_id;

        http_response_code(201);
        echo json_encode([
            'ok' => true,
            'codigo_http' => 201,
            'mensaje' => 'Solicitud de soporte registrada y tecnico asignado',
            'ticket' => [
                'id_ticket'       => $idTicket,
                'asunto'          => $asunto,
                'fecha_atencion'  => $fechaAtencion,
                'franja_horaria'  => $franja,
                'estado'          => 'asignado',
                'tecnico_asignado'=> $tecnico
            ]
        ], JSON_UNESCAPED_UNICODE);
    } catch (mysqli_sql_exception $e) {
        http_response_code(500);
        echo json_encode([
            'ok' => false,
            'codigo_http' => 500,
            'error' => 'Error al registrar la solicitud de soporte'
        ], JSON_UNESCAPED_UNICODE);
    }
    exit;
}

http_response_code(405);
echo json_encode(['ok' => false, 'codigo_http' => 405, 'error' => 'Metodo no permitido'], JSON_UNESCAPED_UNICODE);