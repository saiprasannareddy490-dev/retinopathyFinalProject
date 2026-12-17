
from flask import Flask, jsonify
from flask_cors import CORS

app = Flask(__name__)
CORS(app)

@app.route("/api/ai/health", methods=["GET"])
def health_check():
    return jsonify({
        "status": "success",
        "message": "RetinaCare AI Python service is running!"
    })

if __name__ == "__main__":
    app.run(host="127.0.0.1", port=5000, debug=False)
