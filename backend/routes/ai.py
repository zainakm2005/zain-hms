from flask import Blueprint, request, jsonify
from auth import login_required

ai_bp = Blueprint('ai', __name__, url_prefix='/api')

@ai_bp.route('/ai', methods=['POST'])
@login_required
def ai_assistant():
    """AI assistant endpoint"""
    data = request.get_json() or {}
    prompt = data.get('prompt', '')
    response_text = f"You asked: {prompt}. (AI assistant not implemented)"
    return jsonify({'response': response_text})
