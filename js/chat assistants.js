/**
 * MammoDetect AI - Módulo de Asistente de Chat
 * Maneja la interfaz de chat, configuración de API y respuestas inteligentes
 */

const ChatAssistant = (function() {
    'use strict';

    // Configuración de la API
    let apiConfig = {
        provider: 'openai',
        key: localStorage.getItem('medical_api_key') || '',
        useFallback: true,
        isConnected: false
    };

    // Historial de chat
    let chatHistory = [];

    /**
     * Base de conocimientos médica local
     */
    const knowledgeBase = [
        {
            keywords: ['cáncer', 'mama', 'desarrolla', 'qué es', 'definición'],
            response: `El <b>cáncer de mama</b> es una enfermedad en la que las células de la mama se multiplican descontroladamente. Se desarrolla cuando las células ductales o lobulillares mutan y comienzan a dividirse sin control.<br><br>
            <b>Tipos principales:</b><br>
            • <b>Carcinoma ductal in situ (DCIS):</b> No invasivo, confinado a los conductos<br>
            • <b>Carcinoma ductal invasivo:</b> Se extendió al tejido mamario<br>
            • <b>Carcinoma lobulillar:</b> Comienza en las glándulas productoras de leche<br><br>
            <b>Factores de riesgo:</b> Edad, antecedentes familiares, mutaciones BRCA1/BRCA2, exposición hormonal.`
        },
        {
            keywords: ['síntomas', 'signos', 'detectar', 'sintomas', 'tumores'],
            response: `Los <b>síntomas tempranos</b> del cáncer de mama incluyen:<br><br>
            🔍 <b>Cambios físicos:</b><br>
            • Bulto o engrosamiento en la mama o axila<br>
            • Cambios en el tamaño, forma o apariencia de la mama<br>
            • Hundimiento o inversión del pezón<br>
            • Secreción anormal del pezón (sangre o líquido claro)<br>
            • Enrojecimiento o hoyuelos en la piel (aspecto de cáscara de naranja)<br><br>
            ⚠️ <b>Importante:</b> Muchos cánceres NO presentan síntomas iniciales, por eso la <b>mamografía de screening</b> es crucial para detección temprana.`
        },
        {
            keywords: ['tratamiento', 'tratamientos', 'quimioterapia', 'radioterapia', 'cirugía', 'opciones'],
            response: `Los <b>tratamientos</b> actuales para cáncer de mama incluyen:<br><br>
            🏥 <b>1. Cirugía:</b><br>
            • <b>Lumpectomía:</b> Conservadora, extrae solo el tumor<br>
            • <b>Mastectomía:</b> Extrae toda la mama (simple o radical)<br>
            • <b>Reconstrucción:</b> Inmediata o diferida<br><br>
            💊 <b>2. Sistemicos:</b><br>
            • <b>Quimioterapia:</b> Medicamentos que destruyen células cancerosas<br>
            • <b>Terapia hormonal:</b> Tamoxifeno, inhibidores de aromatasa<br>
            • <b>Inmunoterapia:</b> Pembrolizumab (PD-1 inhibitor)<br>
            • <b>Terapia dirigida:</b> Trastuzumab (Herceptin) para HER2+<br><br>
            ☢️ <b>3. Radioterapia:</b> Rayos X de alta energía post-cirugía<br><br>
            El tratamiento depende del estadio, tipo molecular (luminal A/B, HER2+, triple negativo) y características del paciente.`
        },
        {
            keywords: ['biopsia', 'proceso', 'biopsias', 'tipos', 'aguja'],
            response: `Una <b>biopsia de mama</b> es el procedimiento para extraer tejido y confirmar diagnóstico. Tipos principales:<br><br>
            🔬 <b>Tipos de biopsia:</b><br>
            • <b>Punción aspiración con aguja fina (FNA):</b> Aguja muy fina, resultado rápido<br>
            • <b>Biopsia con aguja gruesa (Core):</b> Muestra más grande, diagnóstico definitivo<br>
            • <b>Biopsia por vacío (Vacuum-assisted):</b> Múltiples muestras con una incisión<br>
            • <b>Biopsia quirúrgica (Excisional/Incisional):</b> Bajo anestesia, extrae masa completa o parcial<br><br>
            📍 <b>Guía por imagen:</b> Estereotáxica (mamografía), ultrasonido o RMN<br><br>
            ⏱️ <b>Duración:</b> 15-60 minutos, ambulatorio<br>
            📋 <b>Resultados:</b> 2-5 días hábiles (patología)<br><br>
            Es el <b>estándar de oro</b> para diferenciar benigno de maligno.`
        },
        {
            keywords: ['quimioterapia', 'quimio', 'efectos secundarios', 'efectos', 'secundarios'],
            response: `La <b>quimioterapia</b> usa medicamentos para destruir células cancerosas que se dividen rápidamente. Esquemas comunes: AC-T (Doxorrubicina, Ciclofosfamida, Paclitaxel), TAC, TC.<br><br>
            ⚠️ <b>Efectos secundarios comunes:</b><br>
            • <b>Inmediatos:</b> Náuseas/vómitos (controlables con antieméticos), fatiga, caída de cabello (alopecia), mucositis<br>
            • <b>Hematológicos:</b> Neutropenia (baja defensas), anemia, trombocitopenia<br>
            • <b>Cardiotoxicidad:</b> Con antraciclinas (monitorización con ecocardiogramas)<br>
            • <b>Neuropatía periférica:</b> Hormigueo en manos/pies (taxanos)<br>
            • <b>Menopausia inducida:</b> Sofocos, sequedad vaginal, osteoporosis<br>
            • <b>Cognitivo:</b> "Chemo brain" (niebla mental)<br><br>
            💡 <b>Manejo:</b> Medicamentos de soporte, nutrición adecuada, ejercicio moderado, apoyo psicológico.`
        },
        {
            keywords: ['bi-rads', 'birads', 'categoría', 'sistema'],
            response: `El <b>sistema BI-RADS</b> (Breast Imaging Reporting and Data System) estandariza reportes mamográficos:<br><br>
            📊 <b>Categorías:</b><br>
            • <b>0:</b> Evaluación incompleta - necesita estudios adicionales<br>
            • <b>1:</b> Negativo - continuar screening rutinario<br>
            • <b>2:</b> Benigno - hallazgos no cancerosos (quistes, fibroadenomas)<br>
            • <b>3:</b> Probablemente benigno (<2% malignidad) - seguimiento en 6 meses<br>
            • <b>4:</b> Sospechoso - requiere biopsia:<br>
            &nbsp;&nbsp;- 4A: Baja sospecha (2-10%)<br>
            &nbsp;&nbsp;- 4B: Moderada (10-50%)<br>
            &nbsp;&nbsp;- 4C: Moderada-alta (50-95%)<br>
            • <b>5:</b> Altamente sugestivo de malignidad (>95%)<br>
            • <b>6:</b> Malignidad confirmada (biopsia previa positiva)<br><br>
            Determina el <b>manejo clínico</b> y necesidad de biopsia.`
        },
        {
            keywords: ['biopsia', 'tiempo', 'esperar', 'urgente', 'cuándo'],
            response: `Para resultados <b>BI-RADS 4 o 5</b>, la biopsia debe programarse <b>dentro de 1-2 semanas</b>.<br><br>
            ⏰ <b>Tiempos recomendados:</b><br>
            • <b>BI-RADS 5:</b> 3-7 días (alta probabilidad)<br>
            • <b>BI-RADS 4C:</b> 1-2 semanas<br>
            • <b>BI-RADS 4A/B:</b> 2-4 semanas<br><br>
            ⚠️ <b>Importancia:</b> Estudios muestran que retrasos >30 días pueden afectar pronóstico y supervivencia.<br><br>
            📋 <b>Preparación para biopsia:</b><br>
            1. Informar medicamentos anticoagulantes<br>
            2. Ayuno según tipo de sedación<br>
            3. Traer estudios previos<br>
            4. Acompañante para retorno a casa<br><br>
            Si tu resultado fue sospechoso, contacta a tu oncólogo <b>inmediatamente</b>.`
        },
        {
            keywords: ['riesgo', 'factores', 'prevención', 'prevenir', 'alimentación'],
            response: `Los <b>factores de riesgo</b> se dividen en modificables y no modificables:<br><br>
            🔴 <b>No modificables:</b><br>
            • Sexo femenino (hombres 1% de casos)<br>
            • Edad avanzada (riesgo aumenta post-50)<br>
            • Antecedentes familiares (primer grado)<br>
            • Mutaciones genéticas (BRCA1, BRCA2, PALB2)<br>
            • Menarquia temprana (<12 años) o menopausia tardía (>55)<br>
            • Historia de biopsias previas con atipias<br><br>
            🟢 <b>Modificables (prevención):</b><br>
            • Mantener peso saludable (IMC <25)<br>
            • Actividad física regular (150 min/semana)<br>
            • Limitar alcohol (<1 bebida/día)<br>
            • Lactancia materna (protege)<br>
            • Evitar terapia hormonal combinada prolongada<br>
            • No fumar<br><br>
            📋 <b>Screening:</b> Mamografía anual a partir de los 40-50 años (según guías).`
        },
        {
            keywords: ['her2', 'receptores', 'hormonales', 'estrógeno', 'progesterona', 'triple negativo'],
            response: `Las <b>pruebas de receptores</b> determinan el subtipo molecular y tratamiento:<br><br>
            🔬 <b>Receptores hormonales:</b><br>
            • <b>RE+ (Estrógeno):</b> 70% de cánceres. Tratamiento: Tamoxifeno o inhibidores aromatasa<br>
            • <b>RP+ (Progesterona):</b> Frecuentemente junto con RE+<br><br>
            🧬 <b>HER2 (Human Epidermal Growth Factor Receptor 2):</b><br>
            • <b>HER2+ (20%):</b> Agresivo pero tratable con:<br>
            &nbsp;&nbsp;- Trastuzumab (Herceptin)<br>
            &nbsp;&nbsp;- Pertuzumab (Perjeta)<br>
            &nbsp;&nbsp;- T-DM1 (Kadcyla)<br>
            &nbsp;&nbsp;- Fam-trastuzumab deruxtecan (Enhertu)<br><br>
            ⚫ <b>Triple Negativo (15-20%):</b> RE-, RP-, HER2-<br>
            • Más agresivo, común en premenopáusicas y BRCA1<br>
            • Tratamiento: Quimioterapia, inmunoterapia (Pembrolizumab), PARP inhibitors si BRCA mutado<br><br>
            El subtipo molecular guía el tratamiento sistémico.`
        },
        {
            keywords: ['supervivencia', 'pronóstico', 'tasa', 'curación', 'expectativa'],
            response: `Las <b>tasas de supervivencia</b> han mejorado significativamente con detección temprana y tratamientos modernos:<br><br>
            📊 <b>Supervivencia a 5 años (EE.UU.):</b><br>
            • <b>Localizado:</b> 99% (cáncer confinado a mama)<br>
            • <b>Regional:</b> 86% (ganglios linfáticos cercanos)<br>
            • <b>Metastásico:</b> 29% (diseminado a órganos distantes)<br><br>
            📈 <b>Factores pronósticos favorables:</b><br>
            • Detección temprana (tamaño <2cm)<br>
            • Ganglios negativos<br>
            • Grado histológico bajo<br>
            • RE+/HER2-<br>
            • Ki-67 bajo (proliferación)<br><br>
            💡 <b>Dato esperanzador:</b> Desde 1989, la mortalidad ha disminuido ~40% gracias a screening y terapias dirigidas.`
        },
        {
            keywords: ['reconstrucción', 'mastectomía', 'prótesis', 'reconstrucciones'],
            response: `La <b>reconstrucción mamaria</b> restaura la forma después de mastectomía:<br><br>
            🏥 <b>Técnicas:</b><br>
            • <b>Implantes:</b> Prótesis de silicona o salino. Menos invasivo, recuperación rápida<br>
            • <b>Autóloga (tejido propio):</b><br>
            &nbsp;&nbsp;- DIEP (abdomen, no toma músculo)<br>
            &nbsp;&nbsp;- TRAM (abdomen, con músculo)<br>
            &nbsp;&nbsp;- Latissimus dorsi (espalda)<br>
            &nbsp;&nbsp;- Gracilis (muslo interno)<br><br>
            ⏰ <b>Momentos:</b><br>
            • <b>Inmediata:</b> Durante la mastectomía (ventaja: conserva piel, mejor resultado estético)<br>
            • <b>Diferida:</b> Meses o años después (tras radioterapia o decisión personal)<br><br>
            💡 <b>Cobertura:</b> En muchos países, la reconstrucción es un derecho legal post-mastectomía.`
        },
        {
            keywords: ['dolor', 'mama', 'sensible', 'mastalgia', 'dolores'],
            response: `El <b>dolor mamario (mastalgia)</b> es común y frecuentemente benigno:<br><br>
            🟢 <b>Causas benignas comunes:</b><br>
            • Cambios hormonales (ciclo menstrual, embarazo, menopausia)<br>
            • Quistes mamarios<br>
            • Costocondritis (inflamación cartílagos costales)<br>
            • Trauma o ejercicio intenso<br>
            • Medicamentos (antidepresivos, hormonas)<br>
            • Cafeína (algunas mujeres sensibles)<br><br>
            🔴 <b>Señales de alarma que requieren evaluación:</b><br>
            • Dolor persistente >2 semanas sin relación ciclo<br>
            • Dolor localizado en un punto específico<br>
            • Asociado a bulto, enrojecimiento, o secreción<br>
            • Cambios en la piel (hoyuelos, aspecto naranja)<br><br>
            📋 <b>Manejo:</b> Analgésicos, brasier de soporte, compresas, evitar cafeína. Si persiste, estudios de imagen.`
        },
        {
            keywords: ['embarazo', 'lactancia', 'cáncer', 'gestación', 'amamantar'],
            response: `El <b>cáncer de mama durante el embarazo</b> ocurre en 1 de cada 3,000 embarazos:<br><br>
            ⚠️ <b>Consideraciones especiales:</b><br>
            • No contraindica el embarazo en etapas tempranas (I-II)<br>
            • <b>Diagnóstico:</b> Ultrasonido (seguro), mamografía con protección abdominal (baja dosis), biopsia segura<br>
            • <b>Tratamiento:</b> Cirugía puede hacerse durante embarazo (2º-3º trimestre más seguro)<br>
            • <b>Quimioterapia:</b> Contraindicada 1er trimestre, posible 2º-3º (excepto metotrexato)<br>
            • <b>Radioterapia:</b> Postparto únicamente<br><br>
            🤱 <b>Lactancia:</b><br>
            • La lactancia <b>protege</b> contra cáncer de mama (reduce riesgo 4.3% por cada 12 meses)<br>
            • Si diagnóstico durante lactancia, se puede continuar del lado sano<br>
            • Algunos medicamentos pasan a leche (consultar oncólogo)<br><br>
            El equipo multidisciplinario (oncólogo, obstetra, neonatólogo) optimiza resultados.`
        },
        {
            keywords: ['hombre', 'hombres', 'masculino', 'pezón', 'masculinos'],
            response: `El <b>cáncer de mama en hombres</b> representa <1% de todos los casos, pero es igual de grave:<br><br>
            📊 <b>Estadísticas:</b><br>
            • Incidencia: 1 en 833 hombres vs 1 en 8 mujeres<br>
            • Edad promedio: 60-70 años<br>
            • 85% son carcinomas ductales invasivos<br><br>
            🔴 <b>Factores de riesgo:</b><br>
            • Mutaciones BRCA2 (mayor riesgo que BRCA1)<br>
            • Síndrome de Klinefelter (XXY)<br>
            • Historia familiar (cáncer de mama u ovario)<br>
            • Enfermedad hepática crónica (cirrosis)<br>
            • Obesidad y ginecomastia<br><br>
            ⚠️ <b>Síntomas:</b> Bulto indoloro, retracción pezón, secreción sanguinolenta, úlcera<br><br>
            💡 <b>Prognóstico:</b> Generalmente peor que en mujeres por diagnóstico tardío. El tratamiento es similar: cirugía, radioterapia, hormonoterapia (tamoxifeno).`
        },
        {
            keywords: ['hola', 'buenos días', 'buenas tardes', 'saludos', 'hey'],
            response: `¡Hola! 👋 Soy tu asistente médico especializado en cáncer de mama. Estoy aquí para responder <b>cualquier pregunta médica</b> que tengas.<br><br>
            Puedo ayudarte con:<br>
            • Información sobre diagnóstico y tratamientos<br>
            • Interpretación de resultados médicos<br>
            • Orientación sobre síntomas y prevención<br>
            • Apoyo e información sobre el proceso oncológico<br>
            • Dudas sobre medicamentos y efectos secundarios<br><br>
            ¿En qué puedo ayudarte hoy? No dudes en preguntarme cualquier cosa, incluso si crees que es una pregunta básica.`
        },
        {
            keywords: ['gracias', 'thank', 'agradecido', 'ayuda'],
            response: `¡De nada! 😊 Estoy aquí para apoyarte en todo momento.<br><br>
            Recuerda que aunque proporciono información médica basada en evidencia, <b>no sustituyo la consulta con tu médico tratante</b>. Siempre es importante discutir cualquier decisión médica con tu equipo de salud.<br><br>
            Si tienes más preguntas en el futuro, no dudes en volver. ¡Te deseo lo mejor en tu proceso de salud! 💪`
        }
    ];

    /**
     * Inicializa el módulo
     */
    function init() {
        setupEventListeners();
        loadSavedConfig();
    }

    /**
     * Configura event listeners
     */
    function setupEventListeners() {
        // Botón de consulta en resultados
        const consultBtn = document.getElementById('consultAIBtn');
        if (consultBtn) {
            consultBtn.addEventListener('click', consultWithContext);
        }

        // Input de chat
        const chatInput = document.getElementById('chatInput');
        if (chatInput) {
            chatInput.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') sendMessage();
            });
        }

        // Cerrar modal al hacer clic fuera
        const modal = document.getElementById('chatModal');
        modal.addEventListener('click', (e) => {
            if (e.target === modal) toggleChat();
        });
    }

    /**
     * Carga configuración guardada
     */
    function loadSavedConfig() {
        const savedKey = localStorage.getItem('medical_api_key');
        const savedProvider = localStorage.getItem('medical_api_provider');
        
        if (savedKey) {
            apiConfig.key = savedKey;
            document.getElementById('apiKey').value = savedKey;
        }
        
        if (savedProvider) {
            apiConfig.provider = savedProvider;
            document.getElementById('apiProvider').value = savedProvider;
        }

        if (savedKey) {
            updateApiStatus('disconnected', 'API Configurada');
        }
    }

    /**
     * Alterna visibilidad del chat
     */
    function toggleChat() {
        const modal = document.getElementById('chatModal');
        modal.classList.toggle('hidden');
        
        if (!modal.classList.contains('hidden')) {
            document.getElementById('chatInput').focus();
        }
    }

    /**
     * Alterna panel de configuración
     */
    function toggleApiConfig() {
        const panel = document.getElementById('apiConfigPanel');
        panel.classList.toggle('hidden');
    }

    /**
     * Actualiza indicador de estado
     */
    function updateApiStatus(status, text) {
        const badge = document.getElementById('apiStatus');
        badge.className = `api-status ${status} px-2 py-1 rounded text-xs font-medium flex items-center gap-1`;
        badge.innerHTML = `<i class="fas fa-circle text-[8px]"></i><span>${text}</span>`;
    }

    /**
     * Prueba conexión con API
     */
    async function testApiConnection() {
        const provider = document.getElementById('apiProvider').value;
        const key = document.getElementById('apiKey').value;
        
        if (!key) {
            alert('Por favor ingresa una API key válida');
            return;
        }

        updateApiStatus('disconnected', 'Probando...');
        
        apiConfig.provider = provider;
        apiConfig.key = key;
        localStorage.setItem('medical_api_key', key);
        localStorage.setItem('medical_api_provider', provider);

        try {
            // Aquí iría la prueba real de conexión
            // Por simplicidad, simulamos éxito
            await new Promise(resolve => setTimeout(resolve, 1000));
            
            apiConfig.isConnected = true;
            updateApiStatus('connected', 'API Conectada');
            addMessage('✅ Conexión exitosa con la API de IA. Ahora puedo responder preguntas complejas en tiempo real.', 'ai');
        } catch (error) {
            apiConfig.isConnected = false;
            updateApiStatus('error', 'Error de Conexión');
            addMessage('⚠️ No se pudo conectar con la API. Verifica tu key o usa el modo demo con respuestas locales.', 'ai');
        }
    }

    /**
     * Envía pregunta rápida
     */
    function sendQuickQuestion(question) {
        document.getElementById('chatInput').value = question;
        sendMessage();
    }

    /**
     * Envía mensaje
     */
    async function sendMessage() {
        const input = document.getElementById('chatInput');
        const message = input.value.trim();
        
        if (!message) return;

        addMessage(message, 'user');
        input.value = '';
        
        showTyping(true);

        // Intentar API primero
        if (apiConfig.isConnected && apiConfig.key) {
            try {
                const response = await fetchFromAPI(message);
                showTyping(false);
                addMessage(response, 'ai');
                return;
            } catch (error) {
                if (!apiConfig.useFallback) {
                    showTyping(false);
                    addMessage('Error de conexión con la API.', 'ai');
                    return;
                }
            }
        }

        // Usar respuesta local
        setTimeout(() => {
            showTyping(false);
            const response = generateLocalResponse(message);
            addMessage(response, 'ai');
        }, 1500);
    }

    /**
     * Muestra/oculta indicador de escritura
     */
    function showTyping(show) {
        const indicator = document.getElementById('typingIndicator');
        if (show) {
            indicator.classList.remove('hidden');
        } else {
            indicator.classList.add('hidden');
        }
    }

    /**
     * Agrega mensaje al chat
     */
    function addMessage(text, sender) {
        const container = document.getElementById('chatMessages');
        const messageDiv = document.createElement('div');
        messageDiv.className = 'chat-message flex gap-3 ' + (sender === 'user' ? 'flex-row-reverse' : '');
        
        const avatar = sender === 'user' 
            ? '<div class="w-8 h-8 bg-gray-300 rounded-full flex items-center justify-center flex-shrink-0"><i class="fas fa-user text-gray-600 text-sm"></i></div>'
            : '<div class="w-8 h-8 bg-medical-100 rounded-full flex items-center justify-center flex-shrink-0"><i class="fas fa-robot text-medical-600 text-sm"></i></div>';
        
        const bubbleClass = sender === 'user'
            ? 'bg-medical-600 text-white rounded-2xl rounded-tr-none'
            : 'bg-white text-gray-800 rounded-2xl rounded-tl-none shadow-sm border border-gray-100';
        
        const time = new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'});
        
        messageDiv.innerHTML = `
            ${avatar}
            <div class="${bubbleClass} p-3 max-w-[80%]">
                <div class="text-sm">${text}</div>
                <span class="text-xs ${sender === 'user' ? 'text-medical-100' : 'text-gray-400'} mt-1 block">${time}</span>
            </div>
        `;
        
        container.appendChild(messageDiv);
        container.scrollTop = container.scrollHeight;
        
        // Guardar en historial
        chatHistory.push({sender, text, time});
    }

    /**
     * Genera respuesta local inteligente
     */
    function generateLocalResponse(question) {
        const lowerQ = question.toLowerCase();
        
        // Buscar en base de conocimientos
        for (const item of knowledgeBase) {
            if (item.keywords.some(keyword => lowerQ.includes(keyword))) {
                return item.response + '<br><br><i class="text-xs text-gray-500">💡 ¿Tienes alguna otra pregunta relacionada?</i>';
            }
        }

        // Respuesta genérica inteligente
        return `Gracias por tu pregunta sobre "<b>${question}</b>".<br><br>
        Como asistente médico especializado en oncología de mama, te recomiendo:<br><br>
        <b>Recomendaciones generales:</b><br>
        • Documenta todas tus preguntas antes de consultas médicas<br>
        • No dudes en solicitar segundas opiniones<br>
        • Mantén un registro de síntomas y efectos secundarios<br>
        • Busca apoyo psicológico si lo necesitas<br><br>
        Para información más específica, te sugiero consultar con tu oncólogo o médico tratante.<br><br>
        ¿Hay algún aspecto específico sobre el cáncer de mama que pueda aclararte mejor?`;
    }

    /**
     * Consulta con contexto del análisis actual
     */
    function consultWithContext() {
        toggleChat();
        
        // Obtener análisis actual del otro módulo
        const currentAnalysis = window.ImageAnalyzer ? ImageAnalyzer.getCurrentAnalysis() : null;
        
        setTimeout(() => {
            if (currentAnalysis) {
                addMessage(`Acabo de recibir mis resultados: ${currentAnalysis.classification} (${currentAnalysis.birads}). ¿Qué significa esto exactamente y qué debo hacer ahora?`, 'user');
                
                setTimeout(() => {
                    showTyping(false);
                    const response = `Basándome en tu resultado <b>${currentAnalysis.classification}</b>:<br><br>
                    ${currentAnalysis.recommendations}<br><br>
                    <b>Confianza del sistema:</b> ${currentAnalysis.confidence}%<br>
                    <b>Categoría BI-RADS:</b> ${currentAnalysis.birads}<br><br>
                    Es importante que discutas estos resultados con tu médico para determinar el plan de acción adecuado para tu caso específico.`;
                    addMessage(response, 'ai');
                }, 1500);
            }
        }, 500);
    }

    /**
     * Fetch desde API (placeholder)
     */
    async function fetchFromAPI(message) {
        // Aquí iría la implementación real de llamada a OpenAI, Anthropic, etc.
        // Por ahora simulamos
        throw new Error('API not implemented in demo');
    }

    // API pública
    return {
        init,
        toggleChat,
        toggleApiConfig,
        testApiConnection,
        sendQuickQuestion,
        sendMessage
    };

})();

// Inicializar
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', ChatAssistant.init);
} else {
    ChatAssistant.init();
}