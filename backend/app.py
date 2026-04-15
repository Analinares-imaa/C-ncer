from flask import Flask, request, jsonify
from flask_cors import CORS
import os
import uuid
from werkzeug.utils import secure_filename
from datetime import datetime

from model import cancer_model
from chat_assistant import medical_assistant

app = Flask(__name__)
CORS(app)  # Permitir peticiones del frontend

# Configuración
UPLOAD_FOLDER = 'uploads'
ALLOWED_EXTENSIONS = {'png', 'jpg', 'jpeg', 'gif', 'bmp', 'tiff', 'dicom'}

app.config['UPLOAD_FOLDER'] = UPLOAD_FOLDER
app.config['MAX_CONTENT_LENGTH'] = 16 * 1024 * 1024  # 16MB max

# Crear carpeta de uploads si no existe
os.makedirs(UPLOAD_FOLDER, exist_ok=True)

def allowed_file(filename):
    return '.' in filename and filename.rsplit('.', 1)[1].lower() in ALLOWED_EXTENSIONS

@app.route('/')
def index():
    return jsonify({
        "status": "online",
        "service": "Breast Cancer Detection API",
        "version": "1.0.0",
        "endpoints": {
            "analyze": "/api/analyze - POST (imagen)",
            "chat": "/api/chat - POST (mensaje)",
            "health": "/api/health - GET"
        }
    })

@app.route('/api/health')
def health_check():
    return jsonify({
        "status": "healthy",
        "model_loaded": cancer_model.model is not None,
        "timestamp": datetime.now().isoformat()
    })

@app.route('/api/analyze', methods=['POST'])
def analyze_image():
    """
    Endpoint para analizar imagen médica
    Recibe: archivo de imagen
    Retorna: resultado del análisis
    """
    try:
        # Verificar si hay archivo
        if 'image' not in request.files:
            return jsonify({
                "status": "error",
                "message": "No se envió ninguna imagen"
            }), 400
        
        file = request.files['image']
        
        if file.filename == '':
            return jsonify({
                "status": "error",
                "message": "Nombre de archivo vacío"
            }), 400
        
        if not allowed_file(file.filename):
            return jsonify({
                "status": "error",
                "message": f"Formato no permitido. Use: {', '.join(ALLOWED_EXTENSIONS)}"
            }), 400
        
        # Guardar archivo con nombre único
        filename = secure_filename(file.filename)
        unique_filename = f"{uuid.uuid4()}_{filename}"
        filepath = os.path.join(app.config['UPLOAD_FOLDER'], unique_filename)
        
        file.save(filepath)
        
        # Realizar análisis
        print(f"🔍 Analizando imagen: {filename}")
        result = cancer_model.predict(filepath)
        
        # Añadir metadatos
        result['filename'] = filename
        result['analyzed_at'] = datetime.now().isoformat()
        result['image_id'] = unique_filename
        
        # Limpiar archivo después de análisis (opcional, podrías mantenerlo para historial)
        # os.remove(filepath)
        
        return jsonify(result)
        
    except Exception as e:
        return jsonify({
            "status": "error",
            "message": f"Error en análisis: {str(e)}"
        }), 500

@app.route('/api/chat', methods=['POST'])
def chat():
    """
    Endpoint para el asistente médico
    Recibe: {message: string, context: object (opcional)}
    """
    try:
        data = request.get_json()
        
        if not data or 'message' not in data:
            return jsonify({
                "status": "error",
                "message": "Mensaje requerido"
            }), 400
        
        user_message = data['message']
        context = data.get('context', None)  # Contexto de análisis previo
        
        # Obtener respuesta del asistente
        response = medical_assistant.get_response(user_message, context)
        
        return jsonify({
            "status": "success",
            **response
        })
        
    except Exception as e:
        return jsonify({
            "status": "error",
            "message": f"Error en chat: {str(e)}"
        }), 500

@app.route('/api/history', methods=['GET'])
def get_history():
    """Obtiene historial de conversaciones (simplificado)"""
    return jsonify({
        "conversations": medical_assistant.conversation_history[-10:]  # Últimas 10
    })

if __name__ == '__main__':
    print("🏥 Iniciando Breast Cancer Detection API...")
    print("📍 URL: http://localhost:5000")
    print("🤖 Modelo:", "Cargado" if cancer_model.model else "Modo simulación")
    app.run(debug=True, host='0.0.0.0', port=5000)