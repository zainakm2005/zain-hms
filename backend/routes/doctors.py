from flask import Blueprint, request, jsonify
from auth import login_required, admin_required
from database import get_db

doctors_bp = Blueprint('doctors', __name__, url_prefix='/api/doctors')

@doctors_bp.route('', methods=['GET'])
@login_required
def get_doctors():
    """Get all doctors"""
    db = get_db()
    doctors = list(db['doctors'].find())
    for doctor in doctors:
        if doctor.get('doctor_id') is not None:
            doctor['doctor_id'] = str(doctor['doctor_id'])
    return jsonify(doctors)

@doctors_bp.route('', methods=['POST'])
@admin_required
def create_doctor():
    """Create new doctor"""
    data = request.get_json()
    db = get_db()

    doctor_doc = {
        'first_name': data.get('first_name'),
        'last_name': data.get('last_name'),
        'email': data.get('email'),
        'phone': data.get('phone'),
        'specialization': data.get('specialization'),
        'license_number': data.get('license_number'),
        'department': data.get('department'),
        'availability': data.get('availability', 'Available'),
        'created_at': data.get('created_at', None)
    }

    result = db['doctors'].insert_one(doctor_doc)
    return jsonify({'success': True, 'id': result.inserted_id})

@doctors_bp.route('/<doctor_id>', methods=['PUT'])
@admin_required
def update_doctor(doctor_id):
    """Update doctor"""
    data = request.get_json()
    db = get_db()

    update_doc = {
        'first_name': data.get('first_name'),
        'last_name': data.get('last_name'),
        'email': data.get('email'),
        'phone': data.get('phone'),
        'specialization': data.get('specialization'),
        'license_number': data.get('license_number'),
        'department': data.get('department'),
        'availability': data.get('availability', 'Available')
    }

    result = db['doctors'].update_one(
        {'doctor_id': int(doctor_id)},
        {'$set': update_doc}
    )

    if result.modified_count > 0:
        return jsonify({'success': True})
    else:
        return jsonify({'success': False, 'error': 'Doctor not found'}), 404

@doctors_bp.route('/<doctor_id>', methods=['DELETE'])
@admin_required
def delete_doctor(doctor_id):
    """Delete doctor"""
    db = get_db()
    result = db['doctors'].delete_one({'doctor_id': int(doctor_id)})

    if result.deleted_count > 0:
        return jsonify({'success': True})
    else:
        return jsonify({'success': False, 'error': 'Doctor not found'}), 404
