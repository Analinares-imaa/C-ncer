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
        setupEventListeners();
    }

    /**
     * Configura los event listeners
     */
    function setupEventListeners() {
        // Upload zone
        const uploadZone = document.getElementById('uploadZone');
        const fileInput = document.getElementById('fileInput');

        uploadZone.addEventListener('click', () => fileInput.click());
        
        uploadZone.addEventListener('dragover', (e) => {
            e.preventDefault();
            uploadZone.classList.add('border-medical-500', 'bg-medical-50');
        });

        uploadZone.addEventListener('dragleave', (e) => {
            e.preventDefault();
            uploadZone.classList.remove('border-medical-500', 'bg-medical-50');
        });

        uploadZone.addEventListener('drop', (e) => {
            e.preventDefault();
            uploadZone.classList.remove('border-medical-500', 'bg-medical-50');
            const files = e.dataTransfer.files;
            if (files.length > 0) handleFile(files[0]);
        });

        fileInput.addEventListener('change', (e) => {
            if (e.target.files.length > 0) handleFile(e.target.files[0]);
        });

        // Botones
        document.getElementById('analyzeBtn').addEventListener('click', () => analyzeImage());
        document.getElementById('resetBtn').addEventListener('click', resetUpload);

        // Botones de muestra
        document.querySelectorAll('.sample-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const type = e.currentTarget.dataset.sample;
                loadSample(type);
            });
        });

        // Botón de reporte
        document.getElementById('generateReportBtn').addEventListener('click', generateReport);
    }

    /**
     * Maneja el archivo subido
     */
    function handleFile(file) {
        const reader = new FileReader();
        reader.onload = (e) => {
            showPreview(e.target.result);
        };
        reader.readAsDataURL(file);
    }

    /**
     * Muestra la previsualización de la imagen
     */
    function showPreview(src) {
        document.getElementById('uploadContent').classList.add('hidden');
        document.getElementById('previewContainer').classList.remove('hidden');
        document.getElementById('imagePreview').src = src;
    }

    /**
     * Carga una imagen de muestra
     */
    function loadSample(type) {
        const sample = sampleData[type];
        showPreview(sample.src);
        
        // Auto-analizar después de un delay
        setTimeout(() => analyzeImage(type), 500);
    }

    /**
     * Resetea el upload
     */
    function resetUpload() {
        document.getElementById('fileInput').value = '';
        document.getElementById('uploadContent').classList.remove('hidden');
        document.getElementById('previewContainer').classList.add('hidden');
        document.getElementById('resultsContent').classList.add('hidden');
        document.getElementById('emptyState').classList.remove('hidden');
        currentAnalysis = null;
    }

    /**
     * Realiza el análisis de la imagen (simulado)
     */
    function analyzeImage(predefinedType = null) {
        const overlay = document.getElementById('scanningOverlay');
        const status = document.getElementById('scanStatus');
        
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
                status.textContent = stages[stage];
                stage++;
            }
        }, 400);

        setTimeout(() => {
            clearInterval(interval);
            overlay.classList.add('hidden');
            
            // Determinar tipo de resultado
            const types = ['normal', 'benign', 'malignant'];
            const type = predefinedType || types[Math.floor(Math.random() * types.length)];
            
            showResults(type);
        }, 2500);
    }

    /**
     * Muestra los resultados del análisis
     */
    function showResults(type) {
        const result = analysisResults[type];
        currentAnalysis = result;

        // Ocultar estado vacío, mostrar resultados
        document.getElementById('emptyState').classList.add('hidden');
        document.getElementById('resultsContent').classList.remove('hidden');

        // Actualizar clasificación
        const classificationEl = document.getElementById('resultClassification');
        classificationEl.textContent = result.classification;
        classificationEl.className = `text-2xl font-bold ${getColorClass(result.color)}`;

        // Badge de confianza
        const badge = document.getElementById('confidenceBadge');
        badge.textContent = `${result.confidence}% confianza`;
        badge.className = `px-3 py-1 rounded-full text-sm font-semibold ${getBadgeClass(result.color)}`;

        // Barra de malignidad
        document.getElementById('malignancyPercent').textContent = `${result.malignancy}%`;
        document.getElementById('malignancyBar').style.width = `${result.malignancy}%`;

        // BI-RADS y densidad
        document.getElementById('biradsScore').textContent = result.birads;
        document.getElementById('biradsDesc').textContent = result.biradsDesc;
        document.getElementById('densityScore').textContent = result.density;

        // Hallazgos
        const findingsList = document.getElementById('findingsList');
        findingsList.innerHTML = result.findings.map(f => `
            <li class="flex items-start gap-2">
                <i class="fas fa-check-circle text-medical-500 mt-0.5"></i>
                <span>${f}</span>
            </li>
        `).join('');

        // Recomendaciones
        document.getElementById('recommendations').textContent = result.recommendations;

        // Animar tarjetas
        animateResultCards();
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
        document.querySelectorAll('.result-card').forEach((card, index) => {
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

        alert(`Generando reporte PDF clínico...

INFORME TÉCNICO:
- Clasificación: ${currentAnalysis.classification}
- BI-RADS: ${currentAnalysis.birads}
- Confianza: ${currentAnalysis.confidence}%
- Fecha: ${new Date().toLocaleDateString()}

El archivo incluye:
✓ Imagen analizada con anotaciones
✓ Hallazgos detallados
✓ Recomendaciones médicas
✓ Código QR para verificación
✓ Firma digital del sistema

El PDF se descargará automáticamente.`);
    }

    /**
     * Obtiene el análisis actual (para uso del chat)
     */
    function getCurrentAnalysis() {
        return currentAnalysis;
    }

    // API pública
    return {
        init,
        getCurrentAnalysis,
        analyzeImage,
        resetUpload
    };

})();

// Inicializar cuando el DOM esté listo
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', ImageAnalyzer.init);
} else {
    ImageAnalyzer.init();
}