/**
 * MammoDetect AI - Archivo Principal
 * Coordina los módulos y maneja funciones globales
 */

// Exponer funciones globales necesarias para los event handlers HTML
window.toggleChat = function() {
    if (window.ChatAssistant) {
        ChatAssistant.toggleChat();
    }
};

window.toggleApiConfig = function() {
    if (window.ChatAssistant) {
        ChatAssistant.toggleApiConfig();
    }
};

window.testApiConnection = function() {
    if (window.ChatAssistant) {
        ChatAssistant.testApiConnection();
    }
};

window.sendQuickQuestion = function(question) {
    if (window.ChatAssistant) {
        ChatAssistant.sendQuickQuestion(question);
    }
};

window.sendMessage = function() {
    if (window.ChatAssistant) {
        ChatAssistant.sendMessage();
    }
};

// Confirmar carga de scripts
console.log('🚀 MammoDetect AI System Loaded');
console.log('📦 Módulos disponibles:', {
    Database: !!window.Database,
    ImageAnalyzer: !!window.ImageAnalyzer,
    ChatAssistant: !!window.ChatAssistant
});