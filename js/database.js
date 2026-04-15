/**
 * MammoDetect AI - Módulo de Base de Datos
 * Maneja la comunicación con el backend PHP/MySQL
 */

const Database = (function() {
    'use strict';

    // URL base de la API
    const API_URL = 'api/';

    /**
     * Guardar análisis en base de datos
     */
    async function saveAnalysis(analysisData) {
        try {
            const response = await fetch(`${API_URL}saveAnalysis.php`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    paciente_id: analysisData.paciente_id || 1,
                    imagen_path: analysisData.imagen_path || '',
                    imagen_nombre: analysisData.imagen_nombre || '',
                    clasificacion: analysisData.clasificacion,
                    confianza: analysisData.confianza,
                    probabilidad_malignidad: analysisData.probabilidad_malignidad || 0,
                    birads_categoria: analysisData.birads_categoria || '',
                    birads_descripcion: analysisData.birads_descripcion || '',
                    densidad_tipo: analysisData.densidad_tipo || 'B',
                    densidad_descripcion: analysisData.densidad_descripcion || '',
                    hallazgos: analysisData.hallazgos || [],
                    recomendaciones: analysisData.recomendaciones || '',
                    medico_id: analysisData.medico_id || 1
                })
            });

            const result = await response.json();
            
            if (result.success) {
                console.log('✅ Análisis guardado en BD, ID:', result.data.id);
                return { success: true, id: result.data.id };
            } else {
                console.log('⚠️ No se guardó en BD:', result.message);
                return { success: false, error: result.message };
            }

        } catch (error) {
            console.log('ℹ️ Modo demo: sin conexión a base de datos');
            return { success: false, error: error.message };
        }
    }

    /**
     * Obtener historial de análisis
     */
    async function getHistory(pacienteId = null, limit = 50) {
        try {
            let url = `${API_URL}getHistory.php?limit=${limit}`;
            if (pacienteId) {
                url += `&paciente_id=${pacienteId}`;
            }

            const response = await fetch(url);
            const result = await response.json();

            if (result.success) {
                return { success: true, data: result.data };
            } else {
                return { success: false, error: result.message };
            }

        } catch (error) {
            console.log('ℹ️ Modo demo: usando datos locales');
            return { success: false, error: error.message };
        }
    }

    /**
     * Guardar mensaje de chat
     */
    async function saveChatMessage(mensajeData) {
        try {
            const response = await fetch(`${API_URL}saveChat.php`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    paciente_id: mensajeData.paciente_id || null,
                    analisis_id: mensajeData.analisis_id || null,
                    session_id: mensajeData.session_id || generateSessionId(),
                    remitente: mensajeData.remitente,
                    mensaje: mensajeData.mensaje,
                    tipo_mensaje: mensajeData.tipo_mensaje || 'TEXTO',
                    api_usada: mensajeData.api_usada || 'LOCAL'
                })
            });

            return await response.json();

        } catch (error) {
            return { success: false };
        }
    }

    /**
     * Generar ID de sesión único
     */
    function generateSessionId() {
        return 'sess_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
    }

    /**
     * Verificar si hay conexión a base de datos
     */
    async function checkConnection() {
        try {
            const response = await fetch(`${API_URL}getHistory.php?limit=1`);
            const result = await response.json();
            return result.success;
        } catch (error) {
            return false;
        }
    }

    // API pública
    return {
        saveAnalysis,
        getHistory,
        saveChatMessage,
        checkConnection,
        generateSessionId
    };

})();

// Exponer globalmente
window.Database = Database;