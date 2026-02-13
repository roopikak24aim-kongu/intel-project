import os
# Fix for the OpenMP error on Windows
os.environ['KMP_DUPLICATE_LIB_OK'] = 'TRUE'

# Ensure FFmpeg is discoverable on Windows
def _ensure_ffmpeg_on_path():
    ffmpeg_env = os.environ.get("FFMPEG_PATH", "").strip()
    candidate_paths = []

    if ffmpeg_env:
        candidate_paths.append(ffmpeg_env)

    candidate_paths.extend([
        r"C:\\ffmpeg\\ffmpeg-8.0.1-essentials_build\\bin",
        r"C:\\ffmpeg\\bin",
    ])

    for path in candidate_paths:
        if path and os.path.isdir(path):
            os.environ["PATH"] = f"{path};{os.environ.get('PATH', '')}"
            return True
    return False

_ensure_ffmpeg_on_path()

from flask import Flask, request, jsonify
from flask_cors import CORS
import whisper
import tempfile
import threading

app = Flask(__name__)
CORS(app)

model = None
is_loading = True

def load_model():
    global model, is_loading
    print("Fetching/Loading Whisper 'small' model... this may take a few minutes if downloading.")
    try:
        model = whisper.load_model("small")
        is_loading = False
        print("--- WHISPER MODEL READY ---")
    except Exception as e:
        print(f"FAILED TO LOAD MODEL: {e}")
        is_loading = False

# Start loading in background to not block Flask if needed, 
# but for simplicity we'll just check status in the route.
loading_thread = threading.Thread(target=load_model)
loading_thread.start()

@app.route('/status', methods=['GET'])
def get_status():
    return jsonify({
        "status": "ready" if model else "loading",
        "is_loading": is_loading
    })

@app.route('/transcribe', methods=['POST'])
def transcribe():
    if is_loading:
        return jsonify({"error": "Model is still loading, please wait a minute..."}), 503
    
    if not model:
        return jsonify({"error": "Model failed to load. Check server logs."}), 500

    if 'audio' not in request.files:
        return jsonify({"error": "No audio file"}), 400
    
    audio_file = request.files['audio']
    
    with tempfile.NamedTemporaryFile(delete=False, suffix=".wav") as tmp:
        audio_file.save(tmp.name)
        tmp_path = tmp.name

    try:
        print(f"Transcribing audio file: {tmp_path}")
        result = model.transcribe(tmp_path)
        print(f"Result: {result['text']}")
        return jsonify({"text": result['text']})
    except Exception as e:
        error_msg = str(e)
        if "ffmpeg" in error_msg.lower():
            error_msg = "FFmpeg not found on this system. Please install FFmpeg to use local Whisper."
        print(f"Transcription error: {error_msg}")
        return jsonify({"error": error_msg}), 500
    finally:
        if os.path.exists(tmp_path):
            try:
                os.remove(tmp_path)
            except:
                pass

if __name__ == '__main__':
    print("Whisper Server starting on http://127.0.0.1:5000")
    app.run(port=5000, host='127.0.0.1', debug=False)
