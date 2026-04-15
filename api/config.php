<?php
/**
 * MammoDetect AI - Configuración de Base de Datos
 */

// Configuración de conexión
define('DB_HOST', 'localhost');
define('DB_USER', 'root');        // Usuario por defecto de XAMPP
define('DB_PASS', '');           // Sin contraseña por defecto en XAMPP
define('DB_NAME', 'mammodetect_db');

// Configuración de API externas (opcional)
define('OPENAI_API_KEY', '');
define('ANTHROPIC_API_KEY', '');

// Modo del sistema
define('SYSTEM_MODE', 'DEMO');

// Función de conexión
function getDBConnection() {
    try {
        $conn = new PDO(
            "mysql:host=" . DB_HOST . ";dbname=" . DB_NAME . ";charset=utf8mb4",
            DB_USER,
            DB_PASS,
            [
                PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
                PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
                PDO::ATTR_EMULATE_PREPARES => false,
            ]
        );
        return $conn;
    } catch (PDOException $e) {
        error_log("Error de conexión: " . $e->getMessage());
        return null;
    }
}

// Respuesta JSON estándar
function jsonResponse($success, $data = null, $message = '') {
    header('Content-Type: application/json');
    echo json_encode([
        'success' => $success,
        'data' => $data,
        'message' => $message,
        'timestamp' => date('Y-m-d H:i:s')
    ]);
    exit;
}