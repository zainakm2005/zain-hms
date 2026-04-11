from flask import Blueprint, request, jsonify
from auth import login_required, admin_required
from database import get_db

billing_bp = Blueprint('billing', __name__, url_prefix='/api/billing')

@billing_bp.route('', methods=['GET'])
@login_required
def get_billing():
    """Get all billing records"""
    db = get_db()
    billing = list(db['billing'].find())
    
    # Fetch patient info for each billing record
    for bill in billing:
        if bill.get('patient_id'):
            patient = db['patients'].find_one({'patient_id': bill['patient_id']})
            if patient:
                bill['patient_first_name'] = patient.get('first_name')
                bill['patient_last_name'] = patient.get('last_name')

    return jsonify(billing)

@billing_bp.route('', methods=['POST'])
@admin_required
def create_billing():
    """Create new billing record"""
    data = request.get_json()
    db = get_db()

    billing_doc = {
        'patient_id': int(data['patient_id']) if data.get('patient_id') else None,
        'amount': data.get('amount'),
        'payment_status': data.get('payment_status', 'pending'),
        'payment_date': data.get('payment_date'),
        'description': data.get('description')
    }

    result = db['billing'].insert_one(billing_doc)
    return jsonify({'success': True, 'id': str(result.inserted_id)})

@billing_bp.route('/<billing_id>', methods=['PUT'])
@admin_required
def update_billing(billing_id):
    """Update billing record"""
    data = request.get_json()
    db = get_db()

    result = db['billing'].update_one(
        {'billing_id': int(billing_id)},
        {'$set': {'payment_status': data.get('payment_status')}}
    )

    if result.modified_count > 0:
        return jsonify({'success': True})
    else:
        return jsonify({'success': False, 'error': 'Billing record not found'}), 404
