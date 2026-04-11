from flask import Blueprint, jsonify
from auth import login_required
from database import get_db

dashboard_bp = Blueprint('dashboard', __name__, url_prefix='/api/dashboard')

@dashboard_bp.route('', methods=['GET'])
@dashboard_bp.route('/stats', methods=['GET'])
@login_required
def dashboard():
    """Get dashboard statistics"""
    try:
        print("DEBUG: Starting dashboard request...")
        db = get_db()

        # basic counts
        print("DEBUG: Counting patients...")
        total_patients = db['patients'].count_documents({})
        print(f"DEBUG: total_patients = {total_patients}")
        
        print("DEBUG: Counting doctors...")
        total_doctors = db['doctors'].count_documents({})
        print(f"DEBUG: total_doctors = {total_doctors}")
        
        # Count beds by status
        print("DEBUG: Finding beds...")
        all_beds = list(db['beds'].find())
        print(f"DEBUG: Found {len(all_beds)} beds")
        
        occupied_beds = sum(1 for bed in all_beds if bed.get('status') != 'available')
        available_beds = sum(1 for bed in all_beds if bed.get('status') == 'available')
        
        print("DEBUG: Counting appointments...")
        scheduled_appointments = db['appointments'].count_documents({'status': 'scheduled'})

        # revenue calculation - sum all paid bills
        print("DEBUG: Finding paid bills...")
        paid_bills = list(db['billing'].find({'payment_status': 'paid'}))
        print(f"DEBUG: Found {len(paid_bills)} paid bills")
        
        revenue = sum([float(bill.get('amount', 0)) for bill in paid_bills])

        # average rating
        avg_rating = 4.8

        # monthly trends for patients (simplified for MySQL)
        patient_trends = []
        # Note: MySQL queries for date grouping can be added later
        # For now, return empty array

        # appointment activity (simplified)
        appointment_activity = []

        print("DEBUG: Building response...")
        return jsonify({
            'total_patients': total_patients,
            'total_doctors': total_doctors,
            'occupied_beds': occupied_beds,
            'available_beds': available_beds,
            'scheduled_appointments': scheduled_appointments,
            'revenue': float(revenue),
            'avg_rating': avg_rating,
            'patient_trends': patient_trends,
            'appointment_activity': appointment_activity
        })
    except Exception as e:
        print(f"DEBUG: Error in dashboard: {e}")
        import traceback
        traceback.print_exc()
        return jsonify({'error': str(e)}), 500
