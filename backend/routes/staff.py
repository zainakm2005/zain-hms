from flask import Blueprint, request, jsonify
from auth import login_required, admin_required
from database import get_db

staff_bp = Blueprint('staff', __name__, url_prefix='/api/staff')

@staff_bp.route('', methods=['GET'])
@login_required
def get_staff():
    """Get all staff"""
    db = get_db()
    staff = list(db['staff'].find())
    # MySQL already has staff_id as primary key
    return jsonify(staff)

@staff_bp.route('', methods=['POST'])
@admin_required
def create_staff():
    """Create new staff member"""
    data = request.get_json()
    db = get_db()

    staff_doc = {
        'first_name': data.get('first_name'),
        'last_name': data.get('last_name'),
        'position': data.get('position'),
        'department': data.get('department'),
        'phone': data.get('phone'),
        'email': data.get('email'),
        'hire_date': data.get('hire_date'),
        'salary': data.get('salary')
    }

    result = db['staff'].insert_one(staff_doc)
    return jsonify({'success': True, 'id': str(result.inserted_id)})

@staff_bp.route('/<staff_id>', methods=['PUT'])
@admin_required
def update_staff(staff_id):
    """Update staff member"""
    data = request.get_json()
    db = get_db()

    update_doc = {
        'first_name': data.get('first_name'),
        'last_name': data.get('last_name'),
        'position': data.get('position'),
        'department': data.get('department'),
        'phone': data.get('phone'),
        'email': data.get('email'),
        'hire_date': data.get('hire_date'),
        'salary': data.get('salary')
    }

    result = db['staff'].update_one(
        {'_id': ObjectId(staff_id)},
        {'$set': update_doc}
    )

    if result.modified_count > 0:
        return jsonify({'success': True})
    else:
        return jsonify({'success': False, 'error': 'Staff member not found'}), 404

@staff_bp.route('/<staff_id>', methods=['DELETE'])
@admin_required
def delete_staff(staff_id):
    """Delete staff member"""
    db = get_db()
    result = db['staff'].delete_one({'_id': ObjectId(staff_id)})

    if result.deleted_count > 0:
        return jsonify({'success': True})
    else:
        return jsonify({'success': False, 'error': 'Staff member not found'}), 404
