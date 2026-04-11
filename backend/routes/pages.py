from flask import Blueprint, send_from_directory
from auth import login_required
from config import FRONTEND_PATH

pages_bp = Blueprint('pages', __name__)

@pages_bp.route('/')
def index():
    """Serve login page"""
    return send_from_directory(FRONTEND_PATH, 'panels/login/login.html')

@pages_bp.route('/login')
def login_page():
    """Serve login page"""
    return send_from_directory(FRONTEND_PATH, 'panels/login/login.html')

@pages_bp.route('/admin')
@login_required
def admin_page():
    """Serve admin panel"""
    return send_from_directory(FRONTEND_PATH, 'panels/admin/admin.html')

@pages_bp.route('/reception')
@login_required
def reception_page():
    """Serve reception panel"""
    return send_from_directory(FRONTEND_PATH, 'panels/reception/reception.html')
