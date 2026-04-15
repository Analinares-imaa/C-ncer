<?php
/**
 * Guardar análisis de mamografía en base de datos
 */

require_once 'config.php';

// Verificar método
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    jsonResponse(false, null, 'Método no permitido');
}

// Obtener datos
$data = json_decode(file_get_contents('php://input'), true);

if (!$data) {
    jsonResponse(false, null, 'Datos inválidos');
}

// Validar campos requeridos
$required = ['paciente_id', 'clasificacion', 'confianza'];
foreach ($required as $field) {
    if (empty($data[$field])) {
        jsonResponse(false, null, "Campo requerido: $field");
    }
}

// Conectar a BD
$conn = getDBConnection();
if (!$conn) {
    jsonResponse(false, null, 'Error de conexión a base de datos');
}

try {
    // Preparar inserción
    $sql = "INSERT INTO analisis (
        paciente_id, 
        imagen_path, 
        imagen_nombre,
        clasificacion, 
        confianza, 
        probabilidad_malignidad,
        birads_categoria,
        birads_descripcion,
        densidad_tipo,
        densidad_descripcion,
        hallazgos,
        recomendaciones,
        estado,
        medico_id
    ) VALUES (
        :paciente_id,
        :imagen_path,
        :imagen_nombre,
        :clasificacion,
        :confianza,
        :probabilidad_malignidad,
        :birads_categoria,
        :birads_descripcion,
        :densidad_tipo,
        :densidad_descripcion,
        :hallazgos,
        :recomendaciones,
        'COMPLETADO',
        :medico_id
    )";

    $stmt = $conn->prepare($sql);
    
    $stmt->execute([
        ':paciente_id' => sanitize($data['paciente_id']),
        ':imagen_path' => sanitize($data['imagen_path'] ?? ''),
        ':imagen_nombre' => sanitize($data['imagen_nombre'] ?? ''),
        ':clasificacion' => sanitize($data['clasificacion']),
        ':confianza' => floatval($data['confianza']),
        ':probabilidad_malignidad' => floatval($data['probabilidad_malignidad'] ?? 0),
        ':birads_categoria' => sanitize($data['birads_categoria'] ?? ''),
        ':birads_descripcion' => sanitize($data['birads_descripcion'] ?? ''),
        ':densidad_tipo' => sanitize($data['densidad_tipo'] ?? 'B'),
        ':densidad_descripcion' => sanitize($data['densidad_descripcion'] ?? ''),
        ':hallazgos' => json_encode($data['hallazgos'] ?? []),
        ':recomendaciones' => sanitize($data['recomendaciones'] ?? ''),
        ':medico_id' => intval($data['medico_id'] ?? 1)
    ]);

    $analisis_id = $conn->lastInsertId();

    // Log de actividad
    $logSql = "INSERT INTO logs_actividad (tipo_accion, descripcion, tabla_afectada, registro_id, ip_address) 
               VALUES ('CREATE', 'Nuevo análisis creado', 'analisis', :id, :ip)";
    $logStmt = $conn->prepare($logSql);
    $logStmt->execute([
        ':id' => $analisis_id,
        ':ip' => $_SERVER['REMOTE_ADDR'] ?? 'unknown'
    ]);

    jsonResponse(true, ['id' => $analisis_id], 'Análisis guardado exitosamente');

} catch (PDOException $e) {
    error_log("Error al guardar: " . $e->getMessage());
    jsonResponse(false, null, 'Error al guardar en base de datos');
}