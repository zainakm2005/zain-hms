from flask import Blueprint, request, jsonify
from auth import login_required, admin_required
from database import get_db

records_bp = Blueprint('records', __name__)

@records_bp.route('/api/records', methods=['GET'])
@records_bp.route('/api/medical-records', methods=['GET'])
@login_required
def get_records():
    """Get all medical records"""
    db = get_db()
    records = list(db['medical_records'].find())

    # Fetch patient and doctor info for each record
    for record in records:
        if record.get('patient_id'):
            patient = db['patients'].find_one({'patient_id': record['patient_id']})
            if patient:
                record['patient_first_name'] = patient.get('first_name')
                record['patient_last_name'] = patient.get('last_name')
        
        if record.get('doctor_id'):
            doctor = db['doctors'].find_one({'doctor_id': record['doctor_id']})
            if doctor:
                record['doctor_first_name'] = doctor.get('first_name')
                record['doctor_last_name'] = doctor.get('last_name')

    return jsonify(records)

@records_bp.route('/api/records', methods=['POST'])
@records_bp.route('/api/medical-records', methods=['POST'])
@admin_required
def create_record():
    """Create new medical record"""
    data = request.get_json()
    db = get_db()

    record_doc = {
        'patient_id': int(data['patient_id']) if data.get('patient_id') else None,
        'doctor_id': int(data['doctor_id']) if data.get('doctor_id') else None,
        'diagnosis': data.get('diagnosis'),
        'prescription': data.get('prescription'),
        'notes': data.get('notes'),
        'created_at': data.get('created_at')
    }

    result = db['medical_records'].insert_one(record_doc)
    return jsonify({'success': True, 'id': str(result.inserted_id)})

@records_bp.route('/api/records/<record_id>', methods=['DELETE'])
@records_bp.route('/api/medical-records/<record_id>', methods=['DELETE'])
@admin_required
def delete_record(record_id):
    """Delete medical record"""
    db = get_db()
    result = db['medical_records'].delete_one({'record_id': int(record_id)})

    if result.deleted_count > 0:
        return jsonify({'success': True})
    else:
        return jsonify({'success': False, 'error': 'Medical record not found'}), 404
