-- phpMyAdmin SQL Dump
-- version 5.2.3
-- https://www.phpmyadmin.net/
--
-- Host: 127.0.0.1
-- Generation Time: Dec 26, 2026 at 03:49 PM
-- Server version: 10.11.19-MariaDB
-- PHP Version: 8.5.13

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `newtech_db`
--

-- --------------------------------------------------------

--
-- Table structure for table `detalle_ordenes`
--

CREATE TABLE `detalle_ordenes` (
  `id_detalle` int(11) NOT NULL,
  `id_orden` int(11) NOT NULL,
  `id_producto` int(11) NOT NULL,
  `cantidad` int(11) NOT NULL,
  `precio_unitario` decimal(12,2) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `detalle_ordenes`
--

INSERT INTO `detalle_ordenes` (`id_detalle`, `id_orden`, `id_producto`, `cantidad`, `precio_unitario`) VALUES
(1, 1, 23, 1, 3850000.00),
(2, 1, 17, 1, 2080000.00),
(3, 1, 28, 1, 179000.00),
(4, 1, 29, 1, 195000.00),
(5, 2, 22, 1, 4980000.00),
(6, 2, 23, 1, 3850000.00),
(7, 3, 12, 1, 9650000.00),
(8, 3, 27, 1, 1290000.00),
(9, 3, 28, 1, 179000.00),
(10, 3, 29, 1, 195000.00),
(11, 4, 31, 1, 125000.00),
(12, 4, 30, 1, 168000.00),
(13, 5, 18, 1, 5450000.00),
(14, 6, 22, 1, 4980000.00),
(15, 6, 28, 1, 179000.00),
(16, 6, 29, 1, 195000.00),
(17, 6, 3, 1, 115000.00),
(18, 7, 11, 1, 2320000.00),
(19, 7, 27, 1, 1290000.00),
(20, 7, 24, 1, 110000.00),
(21, 7, 25, 1, 245000.00),
(22, 8, 35, 1, 2500000.00),
(23, 9, 11, 1, 2320000.00),
(24, 9, 25, 1, 245000.00),
(25, 9, 24, 1, 110000.00);

-- --------------------------------------------------------

--
-- Table structure for table `movimientos_inventario`
--

CREATE TABLE `movimientos_inventario` (
  `id_movimiento` int(11) NOT NULL,
  `id_producto` int(11) NOT NULL,
  `id_usuario` int(11) NOT NULL,
  `tipo` enum('compra','venta','ajuste') NOT NULL,
  `cantidad` int(11) NOT NULL,
  `motivo` varchar(180) DEFAULT NULL,
  `creado_en` datetime NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `movimientos_inventario`
--

INSERT INTO `movimientos_inventario` (`id_movimiento`, `id_producto`, `id_usuario`, `tipo`, `cantidad`, `motivo`, `creado_en`) VALUES
(1, 23, 3, 'venta', 1, 'Orden #1 (web)', '2026-12-23 18:03:51'),
(2, 17, 3, 'venta', 1, 'Orden #1 (web)', '2026-12-23 18:03:51'),
(3, 28, 3, 'venta', 1, 'Orden #1 (web)', '2026-12-23 18:03:51'),
(4, 29, 3, 'venta', 1, 'Orden #1 (web)', '2026-12-23 18:03:51'),
(5, 22, 4, 'venta', 1, 'Orden #2 (web)', '2026-12-23 18:37:51'),
(6, 23, 4, 'venta', 1, 'Orden #2 (web)', '2026-12-23 18:37:51'),
(7, 12, 5, 'venta', 1, 'Orden #3 (web)', '2026-12-23 18:38:57'),
(8, 27, 5, 'venta', 1, 'Orden #3 (web)', '2026-12-23 18:38:57'),
(9, 28, 5, 'venta', 1, 'Orden #3 (web)', '2026-12-23 18:38:57'),
(10, 29, 5, 'venta', 1, 'Orden #3 (web)', '2026-12-23 18:38:57'),
(11, 31, 6, 'venta', 1, 'Orden #4 (web)', '2026-12-23 19:15:32'),
(12, 30, 6, 'venta', 1, 'Orden #4 (web)', '2026-12-23 19:15:32'),
(13, 18, 8, 'venta', 1, 'Orden #5 (web)', '2026-12-23 21:02:11'),
(14, 22, 1, 'venta', 1, 'Orden #6 (web)', '2026-12-25 18:49:00'),
(15, 28, 1, 'venta', 1, 'Orden #6 (web)', '2026-12-25 18:49:00'),
(16, 29, 1, 'venta', 1, 'Orden #6 (web)', '2026-12-25 18:49:00'),
(17, 3, 1, 'venta', 1, 'Orden #6 (web)', '2026-12-25 18:49:00'),
(18, 11, 1, 'venta', 1, 'Orden #7 (web)', '2026-12-25 20:05:57'),
(19, 27, 1, 'venta', 1, 'Orden #7 (web)', '2026-12-25 20:05:57'),
(20, 24, 1, 'venta', 1, 'Orden #7 (web)', '2026-12-25 20:05:57'),
(21, 25, 1, 'venta', 1, 'Orden #7 (web)', '2026-12-25 20:05:57'),
(22, 35, 1, 'venta', 1, 'Orden #8 (web)', '2026-12-25 20:17:00'),
(23, 11, 12, 'venta', 1, 'Orden #9 (web)', '2026-12-26 09:13:40'),
(24, 25, 12, 'venta', 1, 'Orden #9 (web)', '2026-12-26 09:13:40'),
(25, 24, 12, 'venta', 1, 'Orden #9 (web)', '2026-12-26 09:13:40');

-- --------------------------------------------------------

--
-- Table structure for table `ordenes`
--

CREATE TABLE `ordenes` (
  `id_orden` int(11) NOT NULL,
  `id_usuario` int(11) NOT NULL,
  `origen` enum('web','admin') NOT NULL DEFAULT 'web',
  `nombre_cliente` varchar(100) NOT NULL,
  `apellido_cliente` varchar(100) NOT NULL,
  `correo_factura` varchar(120) NOT NULL,
  `telefono_contacto` varchar(30) NOT NULL,
  `direccion_envio` varchar(200) NOT NULL,
  `total` decimal(12,2) NOT NULL,
  `estado` enum('confirmada','cancelada') NOT NULL DEFAULT 'confirmada',
  `fecha_orden` datetime NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `ordenes`
--

INSERT INTO `ordenes` (`id_orden`, `id_usuario`, `origen`, `nombre_cliente`, `apellido_cliente`, `correo_factura`, `telefono_contacto`, `direccion_envio`, `total`, `estado`, `fecha_orden`) VALUES
(1, 3, 'web', 'Kikin', 'Pedroza Santana', 'kikpedsan@gmail.com', '3181232445', 'Carre 5 # 13 - 52', 6304000.00, 'confirmada', '2026-12-23 18:03:51'),
(2, 4, 'web', 'Jaimito', 'Cartero', 'jaicar@gmail.com', '3154987526', 'Calle 98 # 55 - 01', 8830000.00, 'confirmada', '2026-12-23 18:37:51'),
(3, 5, 'web', 'Chavo', 'Gutierrez', 'chavgut@gmail.com', '3249875984', 'Calle 100 # 54 - 07', 11314000.00, 'confirmada', '2026-12-23 18:38:57'),
(4, 6, 'web', 'Florinda', 'Mesa', 'flomes@gmail.com', '3204568219', 'Av. 15 # 97 - 49', 293000.00, 'confirmada', '2026-12-23 19:15:32'),
(5, 8, 'web', 'Chapuin', 'Colorado', 'chapcol@gmail.com', '3154879560', 'Calle 0 # 13 - 14', 5450000.00, 'confirmada', '2026-12-23 21:02:11'),
(6, 9, 'web', 'Popis', 'Popina', 'popin@gmail.com', '3214566897', 'Calle 15 # 5 - 48', 5469000.00, 'confirmada', '2026-12-25 18:49:00'),
(7, 10, 'web', 'Gugu', 'Gutierrez', 'gugtie@gmail.com', '3215687946', 'Cra 45 # 89 - 72', 3965000.00, 'confirmada', '2026-12-25 20:05:57'),
(8, 11, 'web', 'Coca', 'Cola', 'coc@gmail.com', '3124569785', 'Av, perdida # 1232', 2500000.00, 'confirmada', '2026-12-25 20:17:00'),
(9, 12, 'web', 'Pepito', 'Perez', 'pepit@gmail.com', '3124587961', 'Av perdida # 154', 2675000.00, 'confirmada', '2026-12-26 09:13:40');

-- --------------------------------------------------------

--
-- Table structure for table `productos`
--

CREATE TABLE `productos` (
  `id_producto` int(11) NOT NULL,
  `nombre` varchar(120) NOT NULL,
  `categoria` enum('laptops','pcs','perifericos','soporte') NOT NULL,
  `caracteristicas` text NOT NULL,
  `precio_compra` decimal(12,2) NOT NULL DEFAULT 0.00,
  `precio_venta` decimal(12,2) NOT NULL,
  `stock` int(11) NOT NULL DEFAULT 0,
  `activo` tinyint(1) NOT NULL DEFAULT 1,
  `imagen_url` varchar(255) DEFAULT 'assets/img/default.png',
  `actualizado_en` timestamp NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `productos`
--

INSERT INTO `productos` (`id_producto`, `nombre`, `categoria`, `caracteristicas`, `precio_compra`, `precio_venta`, `stock`, `activo`, `imagen_url`, `actualizado_en`) VALUES
(1, 'Laptop Pro 15', 'laptops', 'Ryzen 7, 16GB RAM, 512GB NVMe, FHD 144Hz', 2900000.00, 3450000.00, 6, 1, 'assets/img/laptops/laptop.png', '2026-12-23 19:44:10'),
(2, 'PC Torre Workstation', 'pcs', 'Core i5, 32GB RAM, 1TB SSD, Fuente 600W', 3450000.00, 4100000.00, 4, 1, 'assets/img/pcs/pc-01.png', '2026-12-23 18:02:13'),
(3, 'Mouse Inalambrico Ergonomico', 'perifericos', '2400 DPI, USB-C recargable, silencioso', 75000.00, 115000.00, 14, 1, 'assets/img/perifericos/mouse.png', '2026-12-25 23:49:00'),
(4, 'Mantenimiento Preventivo + Diagnostico', 'soporte', 'Limpieza interna, cambio pasta termica, reporte tecnico', 0.00, 140000.00, 20, 1, 'assets/img/soportes/soporte.png', '2026-12-26 00:51:42'),
(5, 'PC Gamer Ryzen 5', 'pcs', 'Ryzen 5 5600, RTX 3060 12GB, 16GB RAM, NVMe 1TB', 3200000.00, 3950000.00, 6, 1, 'assets/img/pcs/pc-02.png', '2026-12-23 17:47:13'),
(6, 'PC Oficina Compacta SFF', 'pcs', 'Core i3-13100, 16GB RAM, SSD 240GB, Wi-Fi 6', 1450000.00, 1890000.00, 12, 1, 'assets/img/pcs/pc-03.png', '2026-12-23 18:07:00'),
(7, 'PC Diseño CAD Pro', 'pcs', 'Core i7-14700, 64GB RAM, RTX 4070, SSD 2TB', 6500000.00, 7800000.00, 3, 1, 'assets/img/pcs/pc-04.png', '2026-12-23 17:47:13'),
(8, 'PC Contabilidad Express', 'pcs', 'Ryzen 3 5300G, 8GB RAM, SSD 240GB, HDMI/VGA', 1100000.00, 1420000.00, 15, 1, 'assets/img/pcs/pc-05.png', '2026-12-23 18:11:21'),
(9, 'PC Streaming Creator', 'pcs', 'Ryzen 7 7700, 32GB RAM, RTX 4060 Ti, NVMe 1TB', 4900000.00, 5850000.00, 5, 1, 'assets/img/pcs/pc-06.png', '2026-12-23 17:47:13'),
(10, 'PC Servidor Local Rack', 'pcs', 'Xeon E-2336, 32GB ECC, 2x SSD 960GB RAID 1', 5400000.00, 6700000.00, 6, 1, 'assets/img/pcs/pc-07.png', '2026-12-25 23:42:14'),
(11, 'PC Estudiante Full HD', 'pcs', 'Core i5-12400, 16GB RAM, SSD 512GB, Fuente 500W', 1850000.00, 2320000.00, 7, 1, 'assets/img/pcs/pc-08.png', '2026-12-26 14:13:40'),
(12, 'PC Workstation AI Entry', 'pcs', 'Ryzen 9 7900, 64GB RAM, RTX 4080, NVMe 2TB', 8200000.00, 9650000.00, 1, 1, 'assets/img/pcs/pc-09.png', '2026-12-23 23:38:57'),
(13, 'PC Punto de Venta POS', 'pcs', 'Celeron/N100, 8GB RAM, SSD 512GB, 6x USB', 850000.00, 1150000.00, 14, 1, 'assets/img/pcs/pc-10.png', '2026-12-23 18:17:51'),
(14, 'Laptop Ultrabook 14\"', 'laptops', 'Core i5-1335U, 16GB RAM, SSD 512GB, 1.3 kg', 2500000.00, 3150000.00, 8, 1, 'assets/img/laptops/lap-01.png', '2026-12-23 17:47:13'),
(15, 'Laptop Gaming 15.6\" 144Hz', 'laptops', 'Ryzen 7 7435HS, RTX 4060, 16GB RAM, SSD 1TB', 4300000.00, 5200000.00, 5, 1, 'assets/img/laptops/lap-02.png', '2026-12-23 17:47:13'),
(16, 'Laptop Corporativa 14\" Pro', 'laptops', 'Core Ultra 7, 32GB RAM, SSD 1TB, Lector huella', 4800000.00, 5890000.00, 6, 1, 'assets/img/laptops/lap-03.png', '2026-12-23 17:47:13'),
(17, 'Laptop Estudiante 15.6\"', 'laptops', 'Ryzen 5 7520U, 16GB RAM, SSD 512GB, FHD IPS', 1650000.00, 2080000.00, 10, 1, 'assets/img/laptops/lap-04.png', '2026-12-23 23:03:51'),
(18, 'Laptop Creador 16\" OLED', 'laptops', 'Core i7-13700H, 16GB RAM, RTX 4050, SSD 1TB', 4500000.00, 5450000.00, 3, 1, 'assets/img/laptops/lap-05.png', '2026-12-24 02:02:11'),
(19, 'Laptop Convertible 2 en 1', 'laptops', 'Core Ultra 5 táctil, 16GB RAM, SSD 512GB, Lápiz', 2950000.00, 3620000.00, 7, 1, 'assets/img/laptops/lap-06.png', '2026-12-23 19:30:47'),
(20, 'Laptop Entrada Oficina', 'laptops', 'Core i3-1215U, 8GB RAM, SSD 512GB, Windows 11', 1380000.00, 1740000.00, 13, 1, 'assets/img/laptops/lap-07.png', '2026-12-23 17:47:13'),
(21, 'Laptop Gaming 16\" QHD', 'laptops', 'Ryzen 9 8945HS, RTX 4070, 40GB RAM, SSD 1TB', 5900000.00, 7100000.00, 3, 1, 'assets/img/laptops/lap-08.png', '2026-12-23 19:34:08'),
(22, 'Laptop Ingeniería Reforzada', 'laptops', 'Core i7-1355U, 32GB RAM, SSD 1TB, MIL-STD', 4100000.00, 4980000.00, 3, 1, 'assets/img/laptops/lap-09.png', '2026-12-25 23:49:00'),
(23, 'Laptop Ligera Viajera 13\"', 'laptops', 'Ryzen 7 7840U, 16GB RAM, SSD 512GB, RTX 4050', 3100000.00, 3850000.00, 4, 1, 'assets/img/laptops/lap-10.png', '2026-12-23 23:37:51'),
(24, 'Mouse Inalámbrico Ergonómico', 'perifericos', 'DPI ajustable, receptor 2.4 GHz + Bluetooth', 65000.00, 110000.00, 23, 1, 'assets/img/perifericos/per-01.png', '2026-12-26 14:13:40'),
(25, 'Teclado Mecánico TKL', 'perifericos', 'Switches táctiles, chasis aluminio, cable USB-C', 165000.00, 245000.00, 16, 1, 'assets/img/perifericos/per-02.png', '2026-12-26 14:13:40'),
(26, 'Monitor IPS 24\" 100Hz', 'perifericos', 'Full HD, HDMI/DP, VESA, bordes delgados', 480000.00, 640000.00, 10, 1, 'assets/img/perifericos/per-03.png', '2026-12-23 17:47:13'),
(27, 'Monitor QHD 27\" 180Hz', 'perifericos', '2560x1440, Adaptive-Sync, DisplayPort 1.4', 980000.00, 1290000.00, 5, 1, 'assets/img/perifericos/per-04.png', '2026-12-26 01:05:57'),
(28, 'Diadema Gamer USB', 'perifericos', 'Micrófono cancelación ruido, almohadillas tela', 115000.00, 179000.00, 13, 1, 'assets/img/perifericos/per-05.png', '2026-12-25 23:49:00'),
(29, 'Webcam Full HD 60fps', 'perifericos', 'Enfoque automático, doble micrófono, clip trípode', 130000.00, 195000.00, 11, 1, 'assets/img/perifericos/per-06.png', '2026-12-25 23:49:00'),
(30, 'Hub USB-C 7 en 1', 'perifericos', 'HDMI 4K, PD 100W, Gigabit Ethernet, SD', 110000.00, 168000.00, 19, 1, 'assets/img/perifericos/per-07.png', '2026-12-24 00:15:32'),
(31, 'Base Refrigerante Laptop', 'perifericos', 'Doble ventilador silencioso, 5 ángulos', 75000.00, 125000.00, 21, 1, 'assets/img/perifericos/per-08.png', '2026-12-24 00:15:32'),
(32, 'Pad XXL Antideslizante', 'perifericos', '900x400 mm, borde cosido, base caucho', 38000.00, 69000.00, 30, 1, 'assets/img/perifericos/per-09.png', '2026-12-23 17:47:13'),
(33, 'Cámara / Lector Código Barras', 'perifericos', 'USB plug & play para inventario y caja', 145000.00, 220000.00, 15, 1, 'assets/img/perifericos/per-10.png', '2026-12-26 14:20:43'),
(34, 'Periférico de prueba', 'perifericos', 'Es un periférico de prueba', 10000.00, 15000.00, 5, 0, 'assets/img/perifericos/per-01_1798242240.png', '2026-12-25 23:44:56'),
(35, 'Prueba laptop 2', 'laptops', 'Es una laptop muy rapido de ryzen 5 con 1 tb ssd y 16 de ram', 1900000.00, 2700000.00, 7, 0, 'assets/img/laptops/lap-06_1798247711.png', '2026-12-26 01:19:16'),
(36, 'Computador de gama alta RGB', 'pcs', 'INTEL ULTRA 9 RAM 32 SSD 2TB', 2000000.00, 2600000.00, 8, 0, 'assets/img/pcs/pc-09_1798294598.png', '2026-12-26 14:21:45');

-- --------------------------------------------------------

--
-- Table structure for table `solicitudes_soporte`
--

CREATE TABLE `solicitudes_soporte` (
  `id_ticket` int(11) NOT NULL,
  `id_usuario` int(11) NOT NULL,
  `id_orden` int(11) DEFAULT NULL,
  `id_tecnico` int(11) NOT NULL,
  `asunto` varchar(140) NOT NULL,
  `descripcion` text NOT NULL,
  `fecha_atencion` date NOT NULL,
  `franja_horaria` enum('manana','tarde') NOT NULL DEFAULT 'manana',
  `estado` enum('asignado','en_proceso','resuelto') NOT NULL DEFAULT 'asignado',
  `creado_en` datetime NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `solicitudes_soporte`
--

INSERT INTO `solicitudes_soporte` (`id_ticket`, `id_usuario`, `id_orden`, `id_tecnico`, `asunto`, `descripcion`, `fecha_atencion`, `franja_horaria`, `estado`, `creado_en`) VALUES
(1, 7, NULL, 1, 'No da señal', 'El monitor no emite señal a los Hz que decia en la compra.', '2026-11-02', 'tarde', 'asignado', '2026-12-23 20:10:54'),
(2, 7, NULL, 3, 'No da señal', 'Aun sigo sin dar señal', '2026-12-24', 'manana', 'asignado', '2026-12-23 20:35:08'),
(3, 7, NULL, 2, 'No da señal', 'Sigo sin señal', '2026-12-24', 'manana', 'asignado', '2026-12-23 20:45:22'),
(4, 7, NULL, 2, 'No da señal', 'No he resivido al tecnico', '2026-12-25', 'tarde', 'asignado', '2026-12-23 20:51:15'),
(5, 7, NULL, 1, 'No responden', 'Me estan mamando gallo para no venir?', '2026-12-26', 'manana', 'asignado', '2026-12-23 21:03:29'),
(6, 1, NULL, 1, 'No enciende el monitor', 'Sale un punto azul, help me.', '2026-12-25', 'manana', 'asignado', '2026-12-25 20:11:55'),
(7, 1, NULL, 3, 'la pc no enciende', 'No se conectar el equipo', '2026-12-26', 'manana', 'asignado', '2026-12-26 09:24:45');

-- --------------------------------------------------------

--
-- Table structure for table `tecnicos`
--

CREATE TABLE `tecnicos` (
  `id_tecnico` int(11) NOT NULL,
  `nombre` varchar(100) NOT NULL,
  `apellido` varchar(100) NOT NULL,
  `correo` varchar(120) NOT NULL,
  `telefono` varchar(30) NOT NULL,
  `especialidad` varchar(120) NOT NULL,
  `activo` tinyint(1) NOT NULL DEFAULT 1
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `tecnicos`
--

INSERT INTO `tecnicos` (`id_tecnico`, `nombre`, `apellido`, `correo`, `telefono`, `especialidad`, `activo`) VALUES
(1, 'Carlos', 'Mendoza', 'c.mendoza@newtech.local', '3152201101', 'Hardware y Laptops', 1),
(2, 'Valeria', 'Rojas', 'v.rojas@newtech.local', '3152201102', 'Redes y Diagnostico', 1),
(3, 'Andres', 'Suarez', 'a.suarez@newtech.local', '3152201103', 'Mantenimiento y SO', 1);

-- --------------------------------------------------------

--
-- Table structure for table `usuarios`
--

CREATE TABLE `usuarios` (
  `id_usuario` int(11) NOT NULL,
  `nombre` varchar(100) NOT NULL,
  `apellido` varchar(100) NOT NULL DEFAULT '',
  `correo` varchar(120) NOT NULL,
  `telefono` varchar(30) DEFAULT NULL,
  `direccion` varchar(200) DEFAULT NULL,
  `password_hash` varchar(255) DEFAULT NULL,
  `rol` enum('cliente','admin') NOT NULL DEFAULT 'cliente',
  `creado_en` timestamp NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `usuarios`
--

INSERT INTO `usuarios` (`id_usuario`, `nombre`, `apellido`, `correo`, `telefono`, `direccion`, `password_hash`, `rol`, `creado_en`) VALUES
(1, 'Admin', 'NewTech', 'admin@newtech.local', '3000000000', 'Sede Principal', '$2y$12$GI35ORiJY02R6WQgTv2EGe9789KikrDnbaPuXmH/WkmJJUNJINreK', 'admin', '2026-12-22 18:26:06'),
(2, 'Cliente', 'Demo', 'cliente@newtech.local', '3100000000', 'Bogota', '$2y$12$0T39ElUyMbxmls6oTgGD8e0LSVypGpL1Sko2kNnngp/pR7LObDvMy', 'cliente', '2026-12-22 18:26:06'),
(3, 'Kikin', 'Pedroza Santana', 'kikpedsan@gmail.com', '3181232445', 'Carre 5 # 13 - 52', NULL, 'cliente', '2026-12-23 23:03:51'),
(4, 'Jaimito', 'Cartero', 'jaicar@gmail.com', '3154987526', 'Calle 98 # 55 - 01', NULL, 'cliente', '2026-12-23 23:37:51'),
(5, 'Chavo', 'Gutierrez', 'chavgut@gmail.com', '3249875984', 'Calle 100 # 54 - 07', NULL, 'cliente', '2026-12-23 23:38:57'),
(6, 'Florinda', 'Mesa', 'flomes@gmail.com', '3204568219', 'Av. 15 # 97 - 49', NULL, 'cliente', '2026-12-24 00:15:32'),
(7, 'Roberto Bolaño', '', 'robbol@gmail.com', NULL, NULL, NULL, 'cliente', '2026-12-24 01:10:54'),
(8, 'Chapuin', 'Colorado', 'chapcol@gmail.com', '3154879560', 'Calle 0 # 13 - 14', NULL, 'cliente', '2026-12-24 02:02:11'),
(9, 'Popis', 'Popina', 'popin@gmail.com', '3214566897', 'Calle 15 # 5 - 48', NULL, 'cliente', '2026-12-25 23:49:00'),
(10, 'Gugu', 'Gutierrez', 'gugtie@gmail.com', '3215687946', 'Cra 45 # 89 - 72', NULL, 'cliente', '2026-12-26 01:05:57'),
(11, 'Coca', 'Cola', 'coc@gmail.com', '3124569785', 'Av, perdida # 1232', NULL, 'cliente', '2026-12-26 01:17:00'),
(12, 'Pepito', 'Perez', 'pepit@gmail.com', '3124587961', 'Av perdida # 154', NULL, 'cliente', '2026-12-26 14:13:40');

--
-- Indexes for dumped tables
--

--
-- Indexes for table `detalle_ordenes`
--
ALTER TABLE `detalle_ordenes`
  ADD PRIMARY KEY (`id_detalle`),
  ADD KEY `fk_detalle_orden` (`id_orden`),
  ADD KEY `fk_detalle_producto` (`id_producto`);

--
-- Indexes for table `movimientos_inventario`
--
ALTER TABLE `movimientos_inventario`
  ADD PRIMARY KEY (`id_movimiento`),
  ADD KEY `fk_mov_producto` (`id_producto`),
  ADD KEY `fk_mov_usuario` (`id_usuario`);

--
-- Indexes for table `ordenes`
--
ALTER TABLE `ordenes`
  ADD PRIMARY KEY (`id_orden`),
  ADD KEY `fk_ordenes_usuario` (`id_usuario`);

--
-- Indexes for table `productos`
--
ALTER TABLE `productos`
  ADD PRIMARY KEY (`id_producto`);

--
-- Indexes for table `solicitudes_soporte`
--
ALTER TABLE `solicitudes_soporte`
  ADD PRIMARY KEY (`id_ticket`),
  ADD KEY `fk_soporte_usuario` (`id_usuario`),
  ADD KEY `fk_soporte_orden` (`id_orden`),
  ADD KEY `fk_soporte_tecnico` (`id_tecnico`);

--
-- Indexes for table `tecnicos`
--
ALTER TABLE `tecnicos`
  ADD PRIMARY KEY (`id_tecnico`),
  ADD UNIQUE KEY `correo` (`correo`);

--
-- Indexes for table `usuarios`
--
ALTER TABLE `usuarios`
  ADD PRIMARY KEY (`id_usuario`),
  ADD UNIQUE KEY `correo` (`correo`);

--
-- AUTO_INCREMENT for dumped tables
--

--
-- AUTO_INCREMENT for table `detalle_ordenes`
--
ALTER TABLE `detalle_ordenes`
  MODIFY `id_detalle` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=26;

--
-- AUTO_INCREMENT for table `movimientos_inventario`
--
ALTER TABLE `movimientos_inventario`
  MODIFY `id_movimiento` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=26;

--
-- AUTO_INCREMENT for table `ordenes`
--
ALTER TABLE `ordenes`
  MODIFY `id_orden` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=10;

--
-- AUTO_INCREMENT for table `productos`
--
ALTER TABLE `productos`
  MODIFY `id_producto` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=37;

--
-- AUTO_INCREMENT for table `solicitudes_soporte`
--
ALTER TABLE `solicitudes_soporte`
  MODIFY `id_ticket` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=8;

--
-- AUTO_INCREMENT for table `tecnicos`
--
ALTER TABLE `tecnicos`
  MODIFY `id_tecnico` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

--
-- AUTO_INCREMENT for table `usuarios`
--
ALTER TABLE `usuarios`
  MODIFY `id_usuario` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=13;

--
-- Constraints for dumped tables
--

--
-- Constraints for table `detalle_ordenes`
--
ALTER TABLE `detalle_ordenes`
  ADD CONSTRAINT `fk_detalle_orden` FOREIGN KEY (`id_orden`) REFERENCES `ordenes` (`id_orden`) ON DELETE CASCADE ON UPDATE CASCADE,
  ADD CONSTRAINT `fk_detalle_producto` FOREIGN KEY (`id_producto`) REFERENCES `productos` (`id_producto`) ON UPDATE CASCADE;

--
-- Constraints for table `movimientos_inventario`
--
ALTER TABLE `movimientos_inventario`
  ADD CONSTRAINT `fk_mov_producto` FOREIGN KEY (`id_producto`) REFERENCES `productos` (`id_producto`) ON UPDATE CASCADE,
  ADD CONSTRAINT `fk_mov_usuario` FOREIGN KEY (`id_usuario`) REFERENCES `usuarios` (`id_usuario`) ON UPDATE CASCADE;

--
-- Constraints for table `ordenes`
--
ALTER TABLE `ordenes`
  ADD CONSTRAINT `fk_ordenes_usuario` FOREIGN KEY (`id_usuario`) REFERENCES `usuarios` (`id_usuario`) ON UPDATE CASCADE;

--
-- Constraints for table `solicitudes_soporte`
--
ALTER TABLE `solicitudes_soporte`
  ADD CONSTRAINT `fk_soporte_orden` FOREIGN KEY (`id_orden`) REFERENCES `ordenes` (`id_orden`) ON DELETE SET NULL ON UPDATE CASCADE,
  ADD CONSTRAINT `fk_soporte_tecnico` FOREIGN KEY (`id_tecnico`) REFERENCES `tecnicos` (`id_tecnico`) ON UPDATE CASCADE,
  ADD CONSTRAINT `fk_soporte_usuario` FOREIGN KEY (`id_usuario`) REFERENCES `usuarios` (`id_usuario`) ON UPDATE CASCADE;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
