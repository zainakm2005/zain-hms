from flask import Blueprint, request, jsonify
from auth import login_required, admin_required
from database import get_db, create_billing_if_needed

appointments_bp = Blueprint('appointments', __name__, url_prefix='/api/appointments')

@appointments_bp.route('', methods=['GET'])
@login_required
def get_appointments():
    """Get all appointments with patient and doctor details"""
    db = get_db()
    appointments = list(db['appointments'].find())
    
    # Fetch patient and doctor info for each appointment
    for appointment in appointments:
        if appointment.get('appointment_id') is not None:
            appointment['appointment_id'] = str(appointment['appointment_id'])
        if appointment.get('patient_id'):
            patient = db['patients'].find_one({'patient_id': int(appointment['patient_id'])})
            if patient:
                appointment['first_name'] = patient.get('first_name')
                appointment['last_name'] = patient.get('last_name')
            appointment['patient_id'] = str(appointment['patient_id'])
        
        if appointment.get('doctor_id'):
            doctor = db['doctors'].find_one({'doctor_id': int(appointment['doctor_id'])})
            if doctor:
                appointment['doctor_first_name'] = doctor.get('first_name')
                appointment['doctor_last_name'] = doctor.get('last_name')
            appointment['doctor_id'] = str(appointment['doctor_id'])
        
        # Fetch billing info if exists
        if appointment.get('patient_id') and appointment.get('appointment_date'):
            billing = db['billing'].find_one({
                'patient_id': int(appointment['patient_id']),
                'payment_date': appointment['appointment_date']
            })
            if billing:
                appointment['billing_amount'] = billing.get('amount')

    return jsonify(appointments)

@appointments_bp.route('', methods=['POST'])
@login_required
def create_appointment():
    """Create new appointment"""
    data = request.get_json()
    db = get_db()

    appointment_doc = {
        'patient_id': int(data.get('patient_id')) if data.get('patient_id') else None,
        'doctor_id': int(data.get('doctor_id')) if data.get('doctor_id') else None,
        'appointment_date': data.get('appointment_date'),
        'appointment_time': data.get('appointment_time', '09:00:00'),
        'status': data.get('status', 'scheduled'),
        'reason': data.get('reason'),
        'created_at': data.get('created_at', None)
    }

    result = db['appointments'].insert_one(appointment_doc)

    # Create billing if appointment is completed
    if appointment_doc['status'] == 'completed' and appointment_doc['patient_id']:
        try:
            create_billing_if_needed(db, str(appointment_doc['patient_id']), appointment_doc['appointment_date'], data.get('amount'))
        except Exception as e:
            print(f"Billing creation error: {e}")

    return jsonify({'success': True, 'id': str(result.inserted_id)})

@appointments_bp.route('/<appointment_id>', methods=['PUT'])
@login_required
def update_appointment(appointment_id):
    """Update appointment"""
    data = request.get_json()
    db = get_db()

    # Get existing appointment
    existing = db['appointments'].find_one({'appointment_id': int(appointment_id)})
    if not existing:
        return jsonify({'success': False, 'error': 'Appointment not found'}), 404

    update_doc = {
        'appointment_date': data.get('appointment_date', existing.get('appointment_date')),
        'appointment_time': data.get('appointment_time', existing.get('appointment_time', '09:00:00')),
        'status': data.get('status', existing.get('status')),
        'reason': data.get('reason', existing.get('reason'))
    }

    result = db['appointments'].update_one(
        {'appointment_id': int(appointment_id)},
        {'$set': update_doc}
    )

    # Handle billing for completed appointments
    try:
        if update_doc['status'] == 'completed' and existing.get('patient_id'):
            patient_id = str(existing['patient_id'])
            appointment_date = update_doc['appointment_date']
            amount = data.get('amount')

            # Check if billing exists
            existing_billing = db['billing'].find_one({
                'patient_id': int(patient_id),
                'payment_date': appointment_date
            })

            if existing_billing and amount is not None:
                db['billing'].update_one(
                    {'billing_id': int(existing_billing['billing_id'])},
                    {'$set': {'amount': amount}}
                )
            elif not existing_billing:
                create_billing_if_needed(db, patient_id, appointment_date, amount)
    except Exception as e:
        print(f"Billing update error: {e}")

    return jsonify({'success': True})

@appointments_bp.route('/<appointment_id>', methods=['DELETE'])
@admin_required
def delete_appointment(appointment_id):
    """Delete appointment"""
    db = get_db()
    result = db['appointments'].delete_one({'appointment_id': int(appointment_id)})

    if result.deleted_count > 0:
        return jsonify({'success': True})
    else:
        return jsonify({'success': False, 'error': 'Appointment not found'}), 404
