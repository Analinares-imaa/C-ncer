from datetime import datetime
import random

class MedicalAssistant:
    """
    Asistente médico local inteligente (sin necesidad de API)
    """
    
    def __init__(self):
        self.conversation_history = []
        self.user_context = {}
        
    def get_response(self, user_message, context=None):
        # Guardar en historial
        self.conversation_history.append({
            "role": "user",
            "message": user_message,
            "timestamp": datetime.now().isoformat()
        })
        
        # Guardar contexto de análisis
        if context and context.get('prediction'):
            self.user_context['last_analysis'] = context
        
        message_lower = user_message.lower()
        
        # === SALUDOS ===
        if any(word in message_lower for word in ["hola", "buenos", "buenas", "hey", "hi"]):
            response = """¡Hola! 👋 Soy tu asistente médico especializado en cáncer de mama.

Puedo ayudarte con:
• Información sobre prevención y detección temprana
• Explicación de síntomas y signos de alerta
• Interpretación de resultados de análisis
• Información sobre tratamientos disponibles
• Apoyo emocional y recursos

¿En qué puedo ayudarte hoy?"""
        
        # === RESULTADOS MALIGNO ===
        elif (context and context.get('prediction') == "MALIGNO") or any(word in message_lower for word in ["maligno", "cancer", "tumor maligno", "resultado malo"]):
            conf = context.get('confidence', 0) * 100 if context else 0
            
            response = f"""⚠️ Entiendo tu preocupación. Un resultado "MALIGNO" ({conf:.1f}% confianza) indica que se detectaron patrones que requieren atención médica.

🔴 **¿Qué significa?**
• El sistema detectó características asociadas a células cancerosas
• NO es un diagnóstico definitivo sin biopsia
• Requiere confirmación por especialista

📋 **Próximos pasos URGENTES:**
1. **Consulta con oncólogo o cirujano de mama** (48-72 horas)
2. **Biopsia** para confirmar tipo y etapa
3. **Estudios adicionales** (ultrasonido, posiblemente resonancia)

💪 **Mensaje importante:**
• La detección temprana tiene 99% supervivencia a 5 años
• Existen muchos tratamientos efectivos
• Millones de mujeres lo superan cada año
• No estás sola en esto

¿Tienes preguntas sobre los tratamientos o cómo prepararte para la consulta?"""
        
        # === RESULTADOS BENIGNO ===
        elif (context and context.get('prediction') == "BENIGNO") or any(word in message_lower for word in ["benigno", "no es cancer", "resultado bueno", "negativo"]):
            conf = context.get('confidence', 0) * 100 if context else 0
            
            response = f"""✅ **Buenas noticias:** Tu resultado es BENIGNO ({conf:.1f}% confianza).

Esto significa que no se detectaron patrones claros de cáncer en este análisis.

**Sin embargo, recuerda:**
• Ningún sistema es 100% perfecto
• Sigue con tus chequeos regulares
• Realiza autoexámenes mensuales
• Consulta ante cualquier cambio nuevo en tus mamas

**Recomendaciones:**
• Mamografía anual si tienes 40+ años
• Control cada 6 meses si tienes factores de riesgo
• Mantén hábitos saludables (peso, ejercicio, no fumar)

¿Tienes preguntas sobre prevención o autoexamen?"""
        
        # === SÍNTOMAS ===
        elif any(word in message_lower for word in ["sintoma", "signo", "bulto", "dolor", "pezon", "secrecion", "enrojecimiento"]):
            response = """⚠️ **Señales de alerta en cáncer de mama:**

**Busca atención médica SI NOTAS:**
• Bulto nuevo o cambio en bulto existente
• Cambio en tamaño, forma o apariencia de la mama
• Hundimiento de piel (como cáscara de naranja)
• Secreción del pezón (especialmente sangre)
• Enrojecimiento o calor persistente
• Dolor que no desaparece
• Cambio de dirección del pezón

**IMPORTANTE:**
- No todos los bultos son cáncer (los quistes son comunes)
- El dolor suele ser por causas benignas
- PERO cualquier cambio nuevo debe evaluarse

**¿Es urgente?**
• Dolor intenso repentino → URGENCIAS
• Cambio gradual → Cita en 1-2 semanas
• Secreción sanguinolenta → Cita en 24-48 horas

¿Tienes alguno de estos síntomas ahora?"""
        
        # === PREVENCIÓN ===
        elif any(word in message_lower for word in ["prevenir", "prevencion", "evitar", "autoexamen", "mamografia", "chequeo"]):
            response = """🛡️ **PREVENCIÓN DEL CÁNCER DE MAMA**

**1. AUTOEXAMEN MENSUAL (desde los 20 años):**
• Mejor momento: 3-5 días después de la menstruación
• Frente al espejo: observa cambios visuales
• Acostada: palpa con yemas de dedos en círculos
• Busca: bultos, cambios de piel, secreciones

**2. MAMOGRAFÍA:**
• 40-44 años: Opcional, consulta con tu doctor
• 45-54 años: Anual
• 55+ años: Cada 2 años

**3. ESTILO DE VIDA:**
✓ Mantén peso saludable
✓ Ejercicio regular (150 min/semana)
✓ Limita alcohol (máximo 1 bebida/día)
✓ No fumes
✓ Lactancia maternia (si aplica)

**4. SI TIENES ANTECEDENTES FAMILIARES:**
• Considera prueba genética (BRCA1/BRCA2)
• Mamografías pueden empezar antes
• Resonancia magnética como complemento

¿Quieres que te explique paso a paso cómo hacer el autoexamen?"""
        
        # === TRATAMIENTOS ===
        elif any(word in message_lower for word in ["tratamiento", "cura", "quimioterapia", "quimio", "radioterapia", "cirugia", "operacion"]):
            response = """💊 **TRATAMIENTOS PARA CÁNCER DE MAMA**

Los tratamientos dependen del tipo, etapa y características:

**1. CIRUGÍA:**
• **Lumpectomía**: Quita solo el tumor (conserva mama)
• **Mastectomía**: Quita toda la mama
• **Reconstrucción**: Se puede hacer inmediata o después

**2. RADIOTERAPIA:**
• Rayos de alta energía
• Generalmente después de cirugía
• 5 días a la semana, 3-6 semanas

**3. QUIMIOTERAPIA:**
• Medicamentos por vena o pastillas
• Destruye células cancerosas rápidas
• Efectos secundarios manejables

**4. TERAPIA HORMONAL:**
• Para cánceres sensibles a hormonas
• Bloquea estrógeno
• Puede durar 5-10 años

**5. TERAPIA DIRIGIDA:**
• Ataca características específicas del cáncer
• Ejemplo: Herceptina para HER2+

**PRONÓSTICO:**
• Etapa 0: 100% supervivencia a 5 años
• Etapa I: 100% supervivencia a 5 años
• Etapa II: 93% supervivencia a 5 años

¿Sobre qué tratamiento específico quieres saber más?"""
        
        # === EMOCIONAL / MIEDO ===
        elif any(word in message_lower for word in ["miedo", "ansiedad", "deprimida", "triste", "estres", "nerviosa", "preocupada", "llorar"]):
            response = """💜 Entiendo perfectamente lo que sientes. El miedo y la ansiedad ante información sobre cáncer son COMPLETAMENTE normales.

**Respira conmigo:**
Inhala profundo... 1, 2, 3, 4...
Mantén... 1, 2, 3, 4, 5, 6, 7...
Exhala... 1, 2, 3, 4, 5, 6, 7, 8...

**Recuerda:**
• No sabes nada con certeza aún (y eso es válido)
• La información es poder - estás informándote
• Un día a la vez - no te adelantes a escenarios
• Millones de mujeres han superado esto

**Estrategias útiles:**
🫁 Respiración profunda 4-7-8
📝 Escribe tus miedos y preguntas para el doctor
🗣️ Habla con alguien de confianza
🚶 Caminar 20 minutos reduce ansiedad

**Si necesitas ayuda profesional:**
• Psicólogo oncológico
• Grupos de apoyo
• Líneas de ayuda emocional

¿Quieres técnicas específicas para dormir mejor o manejar la ansiedad?"""
        
        # === DESPEDIDA ===
        elif any(word in message_lower for word in ["gracias", "adios", "chao", "hasta luego", "bye"]):
            response = """¡De nada! 🎗️ 

Recuerda:
• La detección temprana salva vidas
• No dudes en consultar ante cualquier duda
• Estás tomando las decisiones correctas para tu salud

Cuídate mucho y vuelve cuando necesites. ¡Ánimo! 💪"""
        
        # === PREGUNTA SOBRE RESULTADOS ===
        elif any(word in message_lower for word in ["resultado", "analisis", "significa", "me salio", "me dio"]):
            if context and context.get('prediction'):
                pred = context['prediction']
                conf = context.get('confidence', 0) * 100
                
                if pred == "MALIGNO":
                    response = f"""Basado en tu análisis reciente ({pred}, {conf:.1f}% confianza):

Este resultado indica que se detectaron patrones asociados a malignidad. 

⚠️ **Esto NO es un diagnóstico definitivo.**

**Debes hacer AHORA:**
1. Contactar oncólogo en 48-72 horas
2. Solicitar biopsia para confirmación
3. No entrar en pánico - hay tratamientos efectivos

¿Necesitas información sobre cómo prepararte para la consulta con el oncólogo?"""
                else:
                    response = f"""Basado en tu análisis reciente ({pred}, {conf:.1f}% confianza):

✅ No se detectaron patrones claros de malignidad.

**Recomendaciones:**
• Mantén chequeos anuales regulares
• Continúa con autoexámenes mensuales
• Consulta ante cualquier cambio nuevo

¿Tienes preguntas sobre prevención o autoexamen?"""
            else:
                response = """Para darte información sobre resultados, primero necesito que subas una imagen y realices el análisis.

Ve a la sección "Analizar Imagen", sube tu mamografía o ultrasonido, y luego podré ayudarte a interpretar los resultados.

¿Necesitas ayuda con algo más mientras tanto?"""
        
        # === RESPUESTA POR DEFECTO ===
        else:
            response = """Entiendo tu pregunta. Puedo ayudarte con información sobre:

🔍 **Detección y prevención**
• Autoexamen de mamas paso a paso
• Mamografías y cuándo hacértelas
• Factores de riesgo

📊 **Resultados y diagnóstico**
• Interpretación de estudios
• Tipos de biopsia
• Etapas del cáncer

💊 **Tratamientos**
• Cirugía, quimioterapia, radiación
• Efectos secundarios y manejo

💜 **Apoyo emocional**
• Manejo de ansiedad
• Recursos para pacientes

¿Podrías reformular tu pregunta enfocándola en uno de estos temas? O dime qué situación específica te preocupa."""
        
        # Guardar respuesta
        self.conversation_history.append({
            "role": "assistant",
            "message": response,
            "timestamp": datetime.now().isoformat()
        })
        
        # Generar sugerencias
        suggestions = self.generate_suggestions(user_message, context)
        
        return {
            "response": response,
            "suggested_questions": suggestions,
            "disclaimer": "Esta información es educativa. Consulta siempre a un profesional de salud.",
            "ai_model": "Asistente Médico Avanzado"
        }
    
    def generate_suggestions(self, message, context=None):
        """Genera sugerencias inteligentes"""
        lower = message.lower()
        
        if context and context.get('prediction'):
            return [
                "¿Qué significa mi resultado?",
                "¿Debo hacer más estudios?",
                "¿Qué doctor debo consultar?",
                "¿Cuál es el pronóstico?"
            ]
        elif any(w in lower for w in ["sintoma", "dolor", "bulto"]):
            return [
                "¿Es urgente mi síntoma?",
                "¿Cómo me hago el autoexamen?",
                "¿Qué doctor debo ver?"
            ]
        elif any(w in lower for w in ["tratamiento", "quimio", "cirugia"]):
            return [
                "¿Qué efectos secundarios tiene?",
                "¿Cuánto dura el tratamiento?",
                "¿Hay alternativas?"
            ]
        else:
            return [
                "¿Cómo me hago el autoexamen?",
                "¿Qué síntomas debo vigilar?",
                "¿A qué edad empezar mamografías?",
                "¿Qué tan confiable es el análisis?"
            ]

# Instancia global
medical_assistant = MedicalAssistant()