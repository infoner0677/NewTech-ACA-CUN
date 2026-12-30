<?php
declare(strict_types=1);

require_once __DIR__ . '/../config/conexion.php';
session_start();

$metodo = $_SERVER['REQUEST_METHOD'] ?? 'GET';

if ($metodo === 'GET') {
    if (!isset($_SESSION['usuario'])) {
        http_response_code(401);
        echo json_encode([
            'ok' => false,
            'codigo_http' => 401,
            'autenticado' => false,
            'error' => 'Sin sesion activa'
        ], JSON_UNESCAPED_UNICODE);
        exit;
    }

    http_response_code(200);
    echo json_encode([
        'ok' => true,
        'codigo_http' => 200,
        'autenticado' => true,
        'usuario' => $_SESSION['usuario']
    ], JSON_UNESCAPED_UNICODE);
    exit;
}

if ($metodo === 'POST') {
    $input = json_decode(file_get_contents('php://input'), true);
    if (!is_array($input)) {
        $input = $_POST;
    }

    $accion = trim((string)($input['accion'] ?? 'login'));

    if ($accion === 'logout') {
        $_SESSION = [];
        if (ini_get('session.use_cookies')) {
            $params = session_get_cookie_params();
            setcookie(
                session_name(),
                '',
                time() - 42000,
                $params['path'],
                $params['domain'],
                $params['secure'],
                $params['httponly']
            );
        }
        session_destroy();

        http_response_code(200);
        echo json_encode([
            'ok' => true,
            'codigo_http' => 200,
            'mensaje' => 'Sesion cerrada correctamente'
        ], JSON_UNESCAPED_UNICODE);
        exit;
    }

    $correo   = strtolower(trim((string)($input['correo'] ?? '')));
    $password = (string)($input['password'] ?? '');

    if ($correo === '' || !filter_var($correo, FILTER_VALIDATE_EMAIL) || $password === '') {
        http_response_code(400);
        echo json_encode([
            'ok' => false,
            'codigo_http' => 400,
            'error' => 'Correo y contrasena obligatorios'
        ], JSON_UNESCAPED_UNICODE);
        exit;
    }

    try {
        $stmt = $conexion->prepare(
            "SELECT id_usuario, nombre, apellido, correo, telefono, direccion, password_hash, rol
             FROM usuarios
             WHERE correo = ?
             LIMIT 1"
        );
        $stmt->bind_param('s', $correo);
        $stmt->execute();
        $usuario = $stmt->get_result()->fetch_assoc();

        if (!$usuario || empty($usuario['password_hash'])) {
            http_response_code(401);
            echo json_encode([
                'ok' => false,
                'codigo_http' => 401,
                'error' => 'Credenciales invalidas'
            ], JSON_UNESCAPED_UNICODE);
            exit;
        }

        $hash = (string)$usuario['password_hash'];
        $passwordValida = password_verify($password, $hash);

        if (!$passwordValida) {
            http_response_code(401);
            echo json_encode([
                'ok' => false,
                'codigo_http' => 401,
                'error' => 'Credenciales invalidas'
            ], JSON_UNESCAPED_UNICODE);
            exit;
        }

        session_regenerate_id(true);
        $_SESSION['usuario'] = [
            'id_usuario' => (int)$usuario['id_usuario'],
            'nombre'     => $usuario['nombre'],
            'apellido'   => $usuario['apellido'],
            'correo'     => $usuario['correo'],
            'rol'        => $usuario['rol']
        ];

        http_response_code(200);
        echo json_encode([
            'ok' => true,
            'codigo_http' => 200,
            'mensaje' => 'Inicio de sesion exitoso',
            'usuario' => $_SESSION['usuario']
        ], JSON_UNESCAPED_UNICODE);
    } catch (mysqli_sql_exception $e) {
        http_response_code(500);
        echo json_encode([
            'ok' => false,
            'codigo_http' => 500,
            'error' => 'Error al verificar credenciales'
        ], JSON_UNESCAPED_UNICODE);
    }
    exit;
}

http_response_code(405);
echo json_encode(['ok' => false, 'codigo_http' => 405, 'error' => 'Metodo no permitido'], JSON_UNESCAPED_UNICODE);
