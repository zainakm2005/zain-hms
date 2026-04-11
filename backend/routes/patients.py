from flask import Blueprint, request, jsonify
from auth import login_required, admin_required
from database import get_db

patients_bp = Blueprint('patients', __name__, url_prefix='/api/patients')

@patients_bp.route('', methods=['GET'])
@login_required
def get_patients():
    """Get all patients"""
    db = get_db()
    patients = list(db['patients'].find())
    # Normalize id type for frontend comparisons.
    for patient in patients:
        if patient.get('patient_id') is not None:
            patient['patient_id'] = str(patient['patient_id'])
    return jsonify(patients)

@patients_bp.route('', methods=['POST'])
@admin_required
def create_patient():
    """Create new patient"""
    data = request.get_json()
    db = get_db()

    patient_doc = {
        'first_name': data.get('first_name'),
        'last_name': data.get('last_name'),
        'email': data.get('email'),
        'phone': data.get('phone'),
        'date_of_birth': data.get('date_of_birth'),
        'gender': data.get('gender'),
        'blood_group': data.get('blood_group'),
        'city': data.get('city'),
        'address': data.get('address'),
        'medical_history': data.get('medical_history', ''),
        'created_at': data.get('created_at', None)
    }

    result = db['patients'].insert_one(patient_doc)
    return jsonify({'success': True, 'id': str(result.inserted_id)})

@patients_bp.route('/<patient_id>', methods=['PUT'])
@admin_required
def update_patient(patient_id):
    """Update patient"""
    data = request.get_json()
    db = get_db()

    update_doc = {
        'first_name': data.get('first_name'),
        'last_name': data.get('last_name'),
        'email': data.get('email'),
        'phone': data.get('phone'),
        'date_of_birth': data.get('date_of_birth'),
        'gender': data.get('gender'),
        'blood_group': data.get('blood_group'),
        'city': data.get('city'),
        'address': data.get('address'),
        'medical_history': data.get('medical_history', '')
    }

    result = db['patients'].update_one(
        {'patient_id': int(patient_id)},
        {'$set': update_doc}
    )

    if result.modified_count > 0:
        return jsonify({'success': True})
    else:
        return jsonify({'success': False, 'error': 'Patient not found'}), 404

@patients_bp.route('/<patient_id>', methods=['DELETE'])
@admin_required
def delete_patient(patient_id):
    """Delete patient"""
    db = get_db()
    result = db['patients'].delete_one({'patient_id': int(patient_id)})

    if result.deleted_count > 0:
        return jsonify({'success': True})
    else:
        return jsonify({'success': False, 'error': 'Patient not found'}), 404
