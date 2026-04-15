<?php
/**
 * Obtener historial de análisis
 */

require_once 'config.php';

$conn = getDBConnection();
if (!$conn) {
    jsonResponse(false, null, 'Error de conexión');
}

try {
    // Parámetros opcionales
    $paciente_id = isset($_GET['paciente_id']) ? intval($_GET['paciente_id']) : null;
    $limite = isset($_GET['limit']) ? intval($_GET['limit']) : 50;

    if ($paciente_id) {
        // Historial de un paciente específico
        $stmt = $conn->prepare("
            SELECT a.*, p.nombre, p.apellido, p.email 
            FROM analisis a 
            JOIN pacientes p ON a.paciente_id = p.id 
            WHERE a.paciente_id = :paciente_id 
            ORDER BY a.fecha_analisis DESC 
            LIMIT :limite
        ");
        $stmt->bindValue(':paciente_id', $paciente_id, PDO::PARAM_INT);
    } else {
        // Todos los análisis recientes
        $stmt = $conn->prepare("
            SELECT a.*, p.nombre, p.apellido 
            FROM analisis a 
            JOIN pacientes p ON a.paciente_id = p.id 
            ORDER BY a.fecha_analisis DESC 
            LIMIT :limite
        ");
    }
    
    $stmt->bindValue(':limite', $limite, PDO::PARAM_INT);
    $stmt->execute();
    
    $analisis = $stmt->fetchAll();
    
    // Decodificar JSON de hallazgos
    foreach ($analisis as &$row) {
        if (isset($row['hallazgos'])) {
            $row['hallazgos'] = json_decode($row['hallazgos'], true);
        }
    }

    jsonResponse(true, $analisis, 'Historial obtenido');

} catch (PDOException $e) {
    jsonResponse(false, null, 'Error al consultar');
}