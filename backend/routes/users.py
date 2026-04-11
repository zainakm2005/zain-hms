from flask import Blueprint, jsonify
from auth import login_required, admin_required
from database import get_db

users_bp = Blueprint('users', __name__, url_prefix='/api')

@users_bp.route('/users', methods=['GET'])
@admin_required
def get_users():
    """Get all users"""
    db = get_db()
    users = list(db['users'].find({}, {'password': 0}))  # Exclude password field
    for user in users:
        if user.get('user_id') is not None:
            user['user_id'] = str(user['user_id'])
    return jsonify(users)

@users_bp.route('/me', methods=['GET'])
@login_required
def get_me():
    """Get current user info"""
    from flask import session
    db = get_db()
    user = db['users'].find_one({'user_id': int(session.get('user_id'))}, {'password': 0})
    if not user:
        return jsonify({'error': 'Not found'}), 404
    if user.get('user_id') is not None:
        user['user_id'] = str(user['user_id'])
    return jsonify(user)

@users_bp.route('/me', methods=['PUT'])
@login_required
def update_me():
    """Update current user profile"""
    from flask import request, session
    data = request.get_json() or {}
    update_doc = {}
    if 'display_name' in data:
        update_doc['display_name'] = data['display_name']
    if 'email' in data:
        update_doc['email'] = data['email']
    if 'avatar' in data:
        update_doc['avatar'] = data['avatar']

    db = get_db()
    try:
        result = db['users'].update_one(
            {'user_id': int(session.get('user_id'))},
            {'$set': update_doc}
        )
        if result.modified_count > 0:
            return jsonify({'success': True})
        else:
            return jsonify({'success': False, 'error': 'User not found'}), 404
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 400
