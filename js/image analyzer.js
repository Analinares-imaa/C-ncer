/**
 * MammoDetect AI - Módulo de Análisis de Imágenes
 * Maneja la carga, previsualización y análisis simulado de mamografías
 */

const ImageAnalyzer = (function() {
    'use strict';

    // Estado actual del análisis
    let currentAnalysis = null;

    // Datos de muestra para simulación
    const sampleData = {
        normal: {
            src: 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgZmlsbD0iI2YxZjVmOSIvPjxjaXJjbGUgY3g9IjEwMCIgY3k9IjEwMCIgcj0iNDAiIGZpbGw9IiNkMWRkZWIiIG9wYWNpdHk9IjAuNSIvPjx0ZXh0IHg9IjEwMCIgeT0iMTA1IiB0ZXh0LWFuY2hvcj0ibWlkZGxlIiBmaWxsPSIjNjQ3NDhiIiBmb250LXNpemU9IjE0Ij5Ob3JtYWw8L3RleHQ+PC9zdmc+',
            result: 'normal'
        },
        benign: {
            src: 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgZmlsbD0iI2ZmZmJmMiIvPjxjaXJjbGUgY3g9IjgwIiBjeT0iODAiIHI9IjI1IiBmaWxsPSIjZmVjY2E1IiBvcGFjaXR5PSIwLjYiLz48Y2lyY2xlIGN4PSIxNDAiIGN5PSIxMjAiIHI9IjIwIiBmaWxsPSIjZmVjY2E1IiBvcGFjaXR5PSIwLjYiLz48dGV4dCB4PSIxMDAiIHk9IjEwNSIgdGV4dC1hbmNob3I9Im1pZGRsZSIgZmlsbD0iIzkxNDYxYiIgZm9udC1zaXplPSIxNCI+QmVuaWdubzwvdGV4dD48L3N2Zz4=',
            result: 'benign'
        },
        malignant: {
            src: 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgZmlsbD0iI2ZlZjJmMiIvPjxjaXJjbGUgY3g9IjEwMCIgY3k9IjEwMCIgcj0iMzUiIGZpbGw9IiNmY2E1YTUiIG9wYWNpdHk9IjAuNyIvPjxjaXJjbGUgY3g9IjEwMCIgY3k9IjEwMCIgcj0iMTUiIGZpbGw9IiNkYzI2MjYiIG9wYWNpdHk9IjAuNCIvPjx0ZXh0IHg9IjEwMCIgeT0iMTgwIiB0ZXh0LWFuY2hvcj0ibWlkZGxlIiBmaWxsPSIjOTkxYjFiIiBmb250LXNpemU9IjE0Ij5NYWxpZ25vPC90ZXh0Pjwvc3ZnPg==',
            result: 'malignant'
        }
    };

    // Resultados predefinidos para simulación
    const analysisResults = {
        normal: {
            classification: 'NORMAL',
            confidence: 96,
            malignancy: 2,
            birads: 'Categoría 1',
            biradsDesc: 'Negativo',
            density: 'Tipo B (Dispersa)',
            findings: [
                'No se detectan masas ni calcificaciones',
                'Simetría bilateral normal',
                'Tejido glandular homogéneo'
            ],
            recommendations: 'Continuar con screening mammográfico anual según protocolo estándar para edad y factores de riesgo.',
            color: 'green'
        },
        benign: {
            classification: 'BENIGNO',
            confidence: 89,
            malignancy: 15,
            birads: 'Categoría 3',
            biradsDesc: 'Probablemente benigno',
            density: 'Tipo C (Heterogénea)',
            findings: [
                'Microcalcificaciones agrupadas (BI-RADS 3)',
                'Masa ovalada con bordos circunscritos',
                'Sin irrigación vascular anormal'
            ],
            recommendations: 'Seguimiento en 6 meses para confirmar estabilidad. Considerar ultrasonido complementario si es necesario.',
            color: 'yellow'
        },
        malignant: {
            classification: 'SOSPECHOSO',
            confidence: 94,
            malignancy: 78,
            birads: 'Categoría 4B',
            biradsDesc: 'Sospecha moderada',
            density: 'Tipo D (Densa)',
            findings: [
                'Masa irregular con especulaciones',
                'Distorsión arquitectural en cuadrante superior',
                'Calcificaciones pleomórficas lineales'
            ],
            recommendations: 'BIOPSIA RECOMENDADA URGENTE. Contactar oncólogo para evaluación inmediata. Probabilidad de malignidad del 60-80%.',
            color: 'red'
        }
    };

    /**
     * Inicializa el módulo
     */
    function init() {
        console.log('ImageAnalyzer: Inicializando...');
        setupEventListeners();
        console.log('ImageAnalyzer: Listo');
    }

    /**
     * Configura los event listeners
     */
    function setupEventListeners() {
        // Upload zone clic
        const uploadZone = document.getElementById('uploadZone');
        const fileInput = document.getElementById('fileInput');

        if (uploadZone && fileInput) {
            uploadZone.addEventListener('click', (e) => {
                // No activar si se clickeó un botón dentro
                if (e.target.closest('button')) return;
                fileInput.click();
            });
            
            uploadZone.addEventListener('dragover', (e) => {
                e.preventDefault();
                uploadZone.classList.add('border-medical-500', 'bg-medical-100');
            });

            uploadZone.addEventListener('dragleave', (e) => {
                e.preventDefault();
                uploadZone.classList.remove('border-medical-500', 'bg-medical-100');
            });

            uploadZone.addEventListener('drop', (e) => {
                e.preventDefault();
                uploadZone.classList.remove('border-medical-500', 'bg-medical-100');
                const files = e.dataTransfer.files;
                if (files.length > 0) handleFile(files[0]);
            });
        }

        // File input change
        if (fileInput) {
            fileInput.addEventListener('change', (e) => {
                if (e.target.files.length > 0) {
                    handleFile(e.target.files[0]);
                }
            });
        }

        // Botón Analizar - CORREGIDO: Usar addEventListener en lugar de onclick
        const analyzeBtn = document.getElementById('analyzeBtn');
        if (analyzeBtn) {
            analyzeBtn.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                console.log('Botón Analizar clickeado');
                analyzeImage();
            });
        }

        // Botón Reset
        const resetBtn = document.getElementById('resetBtn');
        if (resetBtn) {
            resetBtn.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                resetUpload();
            });
        }

        // Botones de muestra
        document.querySelectorAll('.sample-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                const type = btn.dataset.sample;
                console.log('Muestra seleccionada:', type);
                loadSample(type);
            });
        });

        // Botón Generar Reporte
        const generateReportBtn = document.getElementById('generateReportBtn');
        if (generateReportBtn) {
            generateReportBtn.addEventListener('click', generateReport);
        }

        // Botón Consultar con IA
        const consultAIBtn = document.getElementById('consultAIBtn');
        if (consultAIBtn) {
            consultAIBtn.addEventListener('click', consultWithAI);
        }
    }

    /**
     * Maneja el archivo subido
     */
    function handleFile(file) {
        console.log('Archivo seleccionado:', file.name);
        const reader = new FileReader();
        reader.onload = (e) => {
            showPreview(e.target.result);
        };
        reader.onerror = (e) => {
            console.error('Error al leer archivo:', e);
            alert('Error al cargar la imagen');
        };
        reader.readAsDataURL(file);
    }

    /**
     * Muestra la previsualización de la imagen
     */
    function showPreview(src) {
        const uploadContent = document.getElementById('uploadContent');
        const previewContainer = document.getElementById('previewContainer');
        const imagePreview = document.getElementById('imagePreview');

        if (uploadContent) uploadContent.classList.add('hidden');
        if (previewContainer) previewContainer.classList.remove('hidden');
        if (imagePreview) imagePreview.src = src;
    }

    /**
     * Carga una imagen de muestra
     */
    function loadSample(type) {
        const sample = sampleData[type];
        if (!sample) {
            console.error('Tipo de muestra no válido:', type);
            return;
        }
        
        showPreview(sample.src);
        
        // Auto-analizar después de un delay
        setTimeout(() => {
            analyzeImage(type);
        }, 500);
    }

    /**
     * Resetea el upload
     */
    function resetUpload() {
        const fileInput = document.getElementById('fileInput');
        const uploadContent = document.getElementById('uploadContent');
        const previewContainer = document.getElementById('previewContainer');
        const resultsContent = document.getElementById('resultsContent');
        const emptyState = document.getElementById('emptyState');

        if (fileInput) fileInput.value = '';
        if (uploadContent) uploadContent.classList.remove('hidden');
        if (previewContainer) previewContainer.classList.add('hidden');
        if (resultsContent) resultsContent.classList.add('hidden');
        if (emptyState) emptyState.classList.remove('hidden');
        
        currentAnalysis = null;
        console.log('Upload reseteado');
    }

    /**
     * Realiza el análisis de la imagen (simulado)
     */
    function analyzeImage(predefinedType = null) {
        console.log('Iniciando análisis...', predefinedType ? '(tipo: ' + predefinedType + ')' : '(aleatorio)');
        
        const overlay = document.getElementById('scanningOverlay');
        const status = document.getElementById('scanStatus');
        
        if (!overlay) {
            console.error('No se encontró el overlay de escaneo');
            return;
        }

        overlay.classList.remove('hidden');

        const stages = [
            'Cargando imagen DICOM...',
            'Preprocesando contraste...',
            'Detectando regiones de interés...',
            'Analizando patrones de tejido...',
            'Clasificando con CNN...',
            'Generando informe...'
        ];

        let stage = 0;
        const interval = setInterval(() => {
            if (stage < stages.length) {
                if (status) status.textContent = stages[stage];
                console.log('Estado:', stages[stage]);
                stage++;
            }
        }, 400);

        setTimeout(() => {
            clearInterval(interval);
            overlay.classList.add('hidden');
            
            // Determinar tipo de resultado
            const types = ['normal', 'benign', 'malignant'];
            const type = predefinedType || types[Math.floor(Math.random() * types.length)];
            
            console.log('Análisis completado, resultado:', type);
            showResults(type);
        }, 2500);
    }

    /**
     * Muestra los resultados del análisis
     */
    function showResults(type) {
        const result = analysisResults[type];
        if (!result) {
            console.error('Tipo de resultado no válido:', type);
            return;
        }
        
        currentAnalysis = result;

        // Ocultar estado vacío, mostrar resultados
        const emptyState = document.getElementById('emptyState');
        const resultsContent = document.getElementById('resultsContent');

        if (emptyState) emptyState.classList.add('hidden');
        if (resultsContent) resultsContent.classList.remove('hidden');

        // Actualizar clasificación
        const classificationEl = document.getElementById('resultClassification');
        if (classificationEl) {
            classificationEl.textContent = result.classification;
            classificationEl.className = `text-2xl font-bold ${getColorClass(result.color)}`;
        }

        // Badge de confianza
        const badge = document.getElementById('confidenceBadge');
        if (badge) {
            badge.textContent = `${result.confidence}% confianza`;
            badge.className = `px-3 py-1 rounded-full text-sm font-semibold ${getBadgeClass(result.color)}`;
        }

        // Barra de malignidad
        const malignancyPercent = document.getElementById('malignancyPercent');
        const malignancyBar = document.getElementById('malignancyBar');
        
        if (malignancyPercent) malignancyPercent.textContent = `${result.malignancy}%`;
        if (malignancyBar) {
            // Pequeño delay para la animación
            setTimeout(() => {
                malignancyBar.style.width = `${result.malignancy}%`;
            }, 100);
        }

        // BI-RADS y densidad
        const biradsScore = document.getElementById('biradsScore');
        const biradsDesc = document.getElementById('biradsDesc');
        const densityScore = document.getElementById('densityScore');

        if (biradsScore) biradsScore.textContent = result.birads;
        if (biradsDesc) biradsDesc.textContent = result.biradsDesc;
        if (densityScore) densityScore.textContent = result.density;

        // Hallazgos
        const findingsList = document.getElementById('findingsList');
        if (findingsList) {
            findingsList.innerHTML = result.findings.map(f => `
                <li class="flex items-start gap-2">
                    <i class="fas fa-check-circle text-medical-500 mt-0.5 flex-shrink-0"></i>
                    <span>${f}</span>
                </li>
            `).join('');
        }

        // Recomendaciones
        const recommendations = document.getElementById('recommendations');
        if (recommendations) recommendations.textContent = result.recommendations;

        // Animar tarjetas
        animateResultCards();

        // Guardar en base de datos (opcional)
        saveToDatabase(result);

        console.log('Resultados mostrados:', result.classification);
    }

    /**
     * Guarda el análisis en base de datos
     */
    async function saveToDatabase(result) {
        if (!window.Database) {
            console.log('Database no disponible, modo demo activo');
            return;
        }

        try {
            const response = await Database.saveAnalysis({
                paciente_id: 1,
                clasificacion: result.classification,
                confianza: result.confidence,
                probabilidad_malignidad: result.malignancy,
                birads_categoria: result.birads.replace('Categoría ', ''),
                birads_descripcion: result.biradsDesc,
                densidad_tipo: result.density.charAt(5), // Extrae A, B, C o D
                densidad_descripcion: result.density,
                hallazgos: result.findings,
                recomendaciones: result.recommendations
            });

            if (response.success) {
                console.log('✅ Análisis guardado en BD, ID:', response.id);
            } else {
                console.log('ℹ️ No se guardó en BD:', response.error);
            }
        } catch (error) {
            console.log('ℹ️ Modo demo: sin conexión a base de datos');
        }
    }

    /**
     * Obtiene clase de color para texto
     */
    function getColorClass(color) {
        const colors = {
            green: 'text-green-600',
            yellow: 'text-yellow-600',
            red: 'text-red-600'
        };
        return colors[color] || 'text-gray-900';
    }

    /**
     * Obtiene clase de color para badge
     */
    function getBadgeClass(color) {
        const badges = {
            green: 'bg-green-100 text-green-700',
            yellow: 'bg-yellow-100 text-yellow-700',
            red: 'bg-red-100 text-red-700'
        };
        return badges[color] || 'bg-gray-100 text-gray-600';
    }

    /**
     * Anima las tarjetas de resultado
     */
    function animateResultCards() {
        const cards = document.querySelectorAll('.result-card');
        cards.forEach((card, index) => {
            card.style.opacity = '0';
            card.style.transform = 'translateY(20px)';
            setTimeout(() => {
                card.style.transition = 'all 0.5s ease';
                card.style.opacity = '1';
                card.style.transform = 'translateY(0)';
            }, index * 100);
        });
    }

    /**
     * Genera un reporte PDF (simulado)
     */
    function generateReport() {
        if (!currentAnalysis) {
            alert('Primero debe realizar un análisis');
            return;
        }

        const reportContent = `
INFORME MÉDICO - MAMMODETECT AI
================================

Fecha: ${new Date().toLocaleDateString()}
Hora: ${new Date().toLocaleTimeString()}

PACIENTE: [Nombre del paciente]
MÉDICO: Dr. Carlos Rodríguez

RESULTADOS DEL ANÁLISIS:
------------------------
Clasificación: ${currentAnalysis.classification}
Confianza del sistema: ${currentAnalysis.confidence}%
Categoría BI-RADS: ${currentAnalysis.birads}
Densidad Mamaria: ${currentAnalysis.density}

Probabilidad de malignidad: ${currentAnalysis.malignancy}%

HALLAZGOS DETECTADOS:
---------------------
${currentAnalysis.findings.map(f => '• ' + f).join('\n')}

RECOMENDACIONES MÉDICAS:
------------------------
${currentAnalysis.recommendations}

NOTA: Este informe fue generado por un sistema de apoyo a la decisión clínica 
asistido por inteligencia artificial. No reemplaza la evaluación de un médico 
especialista.

Código de verificación: MD-${Date.now()}-${Math.random().toString(36).substr(2, 6).toUpperCase()}
`;

        // Crear blob y descargar
        const blob = new Blob([reportContent], { type: 'text/plain' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `Informe_Mamografia_${new Date().toISOString().split('T')[0]}.txt`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);

        console.log('Reporte generado y descargado');
    }

    /**
     * Consultar con IA sobre el análisis actual
     */
    function consultWithAI() {
        if (!currentAnalysis) {
            alert('Primero debe realizar un análisis');
            return;
        }

        // Abrir chat
        if (window.toggleChat) {
            toggleChat();
        }

        // Enviar pregunta automática después de abrir
        setTimeout(() => {
            if (window.ChatAssistant) {
                const message = `Acabo de recibir un resultado ${currentAnalysis.classification} (${currentAnalysis.birads}). ¿Qué significa esto y qué debo hacer?`;
                
                // Agregar mensaje del usuario
                ChatAssistant.addMessage(message, 'user');
                
                // Generar respuesta contextual
                setTimeout(() => {
                    const response = `Basándome en tu resultado **${currentAnalysis.classification}**:

${currentAnalysis.recommendations}

**Información adicional:**
- **Confianza del sistema:** ${currentAnalysis.confidence}%
- **Categoría BI-RADS:** ${currentAnalysis.birads} - ${currentAnalysis.biradsDesc}
- **Hallazgos:** ${currentAnalysis.findings.length} características analizadas

Es fundamental que discutas estos resultados con tu médico para determinar el plan de acción adecuado para tu caso específico.`;

                    ChatAssistant.addMessage(response, 'ai');
                }, 1000);
            }
        }, 500);
    }

    /**
     * Obtiene el análisis actual
     */
    function getCurrentAnalysis() {
        return currentAnalysis;
    }

    // API pública
    return {
        init,
        getCurrentAnalysis,
        analyzeImage,
        resetUpload,
        loadSample
    };

})();

// Inicializar cuando el DOM esté listo
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', ImageAnalyzer.init);
} else {
    ImageAnalyzer.init();
}