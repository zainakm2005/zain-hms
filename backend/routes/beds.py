from flask import Blueprint, request, jsonify
from auth import login_required, admin_required
from database import get_db

beds_bp = Blueprint('beds', __name__, url_prefix='/api/beds')

@beds_bp.route('', methods=['GET'])
@login_required
def get_beds():
    """Get all beds"""
    db = get_db()
    beds = list(db['beds'].find())
    # MySQL has bed_id as primary key, no need to convert
    return jsonify(beds)

@beds_bp.route('', methods=['POST'])
@admin_required
def create_bed():
    """Create new bed"""
    data = request.get_json()
    db = get_db()

    bed_doc = {
        'bed_number': data['bed_number'],
        'ward': data.get('ward'),
        'status': data.get('status', 'available'),
        'patient_id': int(data['patient_id']) if data.get('patient_id') else None,
        'capacity': data.get('capacity', 1),
        'created_at': data.get('created_at', None)
    }

    result = db['beds'].insert_one(bed_doc)
    return jsonify({'success': True, 'id': result.inserted_id})

@beds_bp.route('/<bed_id>', methods=['PUT'])
@admin_required
def update_bed(bed_id):
    """Update bed"""
    data = request.get_json()
    db = get_db()

    update_doc = {
        'bed_number': data.get('bed_number'),
        'ward': data.get('ward'),
        'status': data.get('status'),
        'patient_id': int(data['patient_id']) if data.get('patient_id') else None
    }

    result = db['beds'].update_one(
        {'bed_id': int(bed_id)},
        {'$set': update_doc}
    )

    if result.modified_count > 0:
        return jsonify({'success': True})
    else:
        return jsonify({'success': False, 'error': 'Bed not found'}), 404

@beds_bp.route('/<bed_id>', methods=['DELETE'])
@admin_required
def delete_bed(bed_id):
    """Delete bed"""
    db = get_db()
    
    result = db['beds'].delete_one({'bed_id': int(bed_id)})
    
    if result.deleted_count > 0:
        return jsonify({'success': True})
    else:
        return jsonify({'success': False, 'error': 'Bed not found'}), 404
