====================================================================
NEWTECH - APLICACION WEB FULL-STACK (ACA DESARROLLO WEB - CUN)
====================================================================

1. DESCRIPCION GENERAL
----------------------
NewTech es una tienda virtual de tecnologia con mesa de soporte tecnico.

- Frontend: React 18 (assets/js/app.js), cargado desde CDN con Babel.
- Backend: API REST en PHP 8 + MySQLi.
- Base de datos: MySQL / MariaDB (base newtech_db).

Funciones principales:
- Catalogo por categorias (pcs, laptops, perifericos, soporte) con buscador.
- Carrito de compras con factura: valida stock, descuenta inventario y
  registra el movimiento, todo dentro de una transaccion.
- Agendamiento de soporte tecnico con asignacion automatica de tecnico.
- Inicio de sesion con roles (cliente / admin).
- Panel administrativo: crear, actualizar y eliminar productos, carga de
  imagenes por categoria, reporte de ventas y reporte de soportes con
  atajos diario / semanal / mensual y calculo de ganancia.


2. REQUISITOS
-------------
- WampServer (Apache + PHP 8.x con extension mysqli + MySQL o MariaDB).
- Navegador moderno con conexion a internet (React y Babel se cargan
  desde unpkg.com).


3. INSTALACION LOCAL (WAMP)
---------------------------
1) Copiar la carpeta del proyecto en C:\wamp64\www\newtech
2) Iniciar WampServer (icono en verde).
3) Abrir phpMyAdmin (http://localhost/phpmyadmin), crear la base de datos
   newtech_db (cotejamiento utf8mb4_unicode_ci) e importar en ella el
   archivo database/newtech_db.sql
4) Configurar las credenciales de MySQL:
   - Copiar config/credenciales.example.php como config/credenciales.php
   - Poner en credenciales.php el usuario y la clave de MySQL del equipo
     (en WAMP, por defecto: usuario root y clave vacia).
   - credenciales.php NO se sube a GitHub (esta en .gitignore).
5) Abrir http://localhost/newtech/ en el navegador.
   Despues de cambiar app.js, recargar con Ctrl + F5.

Usuarios de la base de datos de ejemplo:
- Administrador: admin@newtech.local
- Cliente:       cliente@newtech.local
Las contrasenas se guardan cifradas (password_hash) y no se publican en
el repositorio; el equipo las entrega para la demostracion.


4. ESTRUCTURA
-------------
index.html                     Pagina base: carga React, Babel y app.js
assets/js/app.js               Interfaz React: vistas, carrito, admin y reportes
assets/css/styles.css          Estilos
assets/img/                    Imagenes por categoria + default.png
config/conexion.php            Conexion a newtech_db (lee credenciales.php)
config/credenciales.example.php  Plantilla de credenciales
api/auth.php                   Inicio y cierre de sesion, sesion activa
api/productos.php              Catalogo y CRUD de productos
api/ordenes.php                Compra: orden, detalle, stock y factura
api/soporte.php                Solicitudes de soporte y asignacion de tecnico
api/upload_imagen.php          Listado y carga de imagenes (admin)
api/reportes_ventas.php        Reporte de ventas por rango de fechas (admin)
api/reportes_soporte.php       Reporte de soportes y ganancia (admin)
database/newtech_db.sql        Tablas, relaciones y datos de ejemplo


5. MODELO DE DATOS
------------------
usuarios (1) ---- (N) ordenes (1) ---- (N) detalle_ordenes (N) ---- (1) productos
usuarios (1) ---- (N) solicitudes_soporte (N) ---- (1) tecnicos
ordenes  (1) ---- (N) solicitudes_soporte (opcional)
productos (1) --- (N) movimientos_inventario (N) ---- (1) usuarios

Eliminar un producto lo desactiva (activo = 0) para conservar el
historial de ventas; deja de aparecer en el catalogo.


6. API REST
-----------
Todas las respuestas son JSON con la forma:
  { "ok": true|false, "codigo_http": 200, ... }   y   "error" cuando falla.

Metodo  Ruta                                   Acceso   Descripcion
GET     api/auth.php                           Publico  Sesion activa (401 si no hay)
POST    api/auth.php {accion:"login"}          Publico  Iniciar sesion (correo, password)
POST    api/auth.php {accion:"logout"}         Publico  Cerrar sesion
GET     api/productos.php?categoria=&buscar=   Publico  Listar productos activos
POST    api/productos.php                      Admin    Crear producto
PUT     api/productos.php                      Admin    Actualizar producto (suma stock)
DELETE  api/productos.php?id_producto=         Admin    Desactivar producto
POST    api/ordenes.php                        Publico  Registrar compra y factura
GET     api/soporte.php                        Admin    Listar tickets de soporte
POST    api/soporte.php                        Publico  Agendar soporte (fecha desde hoy)
GET     api/upload_imagen.php?categoria=       Admin    Listar imagenes de una categoria
POST    api/upload_imagen.php (multipart)      Admin    Subir imagen
GET     api/reportes_ventas.php?desde=&hasta=  Admin    Reporte de ventas (YYYY-MM-DD)
GET     api/reportes_soporte.php?desde=&hasta= Admin    Reporte de soportes (YYYY-MM-DD)

Codigos HTTP que maneja la API:
- 200 consulta o actualizacion correcta / 201 creacion correcta
- 400 datos invalidos, JSON mal formado, fecha pasada o stock insuficiente
- 401 sin sesion / 403 sesion sin rol admin
- 404 producto, orden o tecnico inexistente
- 405 metodo HTTP no permitido
- 500 error controlado de base de datos


7. PRUEBAS HTTP (QA)
--------------------
Casos minimos para Postman / Thunder Client / Insomnia:
- GET productos por categoria -> 200 con lista
- POST producto sin sesion -> 401; con sesion de cliente -> 403
- POST producto con datos validos (admin) -> 201
- POST producto con precio_venta 0 -> 400
- PUT producto inexistente (id 9999) -> 404
- DELETE producto existente -> 200; repetir con id inexistente -> 404
- POST orden con stock insuficiente -> 400
- POST soporte con fecha pasada -> 400
- GET soporte sin sesion -> 403
- Reporte de ventas con fecha invalida -> 400
- PATCH a api/productos.php -> 405


8. SEGURIDAD
------------
- Consultas preparadas (prepared statements) en toda la API.
- Contrasenas cifradas con password_hash / password_verify.
- Endpoints de administracion protegidos por sesion y rol.
- Credenciales de MySQL fuera del codigo (config/credenciales.php).
- La lista de tickets de soporte (datos de clientes) solo la ve el admin.
- Una compra no modifica los datos de un usuario ya registrado: los datos
  de facturacion quedan guardados en la orden.


9. DESPLIEGUE
-------------
La aplicacion se ejecuta en entorno local con WampServer. GitHub Pages no
ejecuta PHP ni MySQL, por eso la demostracion completa se hace en local.


10. ENTREGABLES ACA
-------------------
- Repositorio Git con historial de commits de los integrantes.
- Coleccion de pruebas (.json) + matriz de resultados con capturas.
- PDF con las 7 secciones solicitadas.
- Video de sustentacion en YouTube (maximo 5 minutos).
# NewTech-ACA-CUN
