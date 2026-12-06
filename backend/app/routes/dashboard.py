from flask import Blueprint, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from app import db
from app.models import Farm, Batch, Transaction
from sqlalchemy import func

dashboard_bp = Blueprint('dashboard', __name__)

@dashboard_bp.route('/stats', methods=['GET'])
@jwt_required()
def get_stats():
    user_id = int(get_jwt_identity())

    farms = Farm.query.filter_by(user_id=user_id).all()
    farm_ids = [f.id for f in farms]

    batches = Batch.query.filter(Batch.farm_id.in_(farm_ids), Batch.status == 'active').all()

    total_chickens = sum(b.current_count for b in batches)
    total_initial = sum(b.initial_count for b in batches)
    total_deaths = total_initial - total_chickens
    mortality_rate = round((total_deaths / total_initial * 100), 1) if total_initial > 0 else 0

    weights = [float(b.current_avg_weight) for b in batches if b.current_avg_weight]
    avg_weight = round(sum(weights) / len(weights), 2) if weights else 0

    expenses = db.session.query(func.sum(Transaction.amount)).filter_by(user_id=user_id, type='expense').scalar() or 0
    revenue = db.session.query(func.sum(Transaction.amount)).filter_by(user_id=user_id, type='revenue').scalar() or 0

    return jsonify({
        'total_chickens': total_chickens,
        'active_batches': len(batches),
        'mortality_rate': mortality_rate,
        'avg_weight': avg_weight,
        'total_expenses': float(expenses),
        'total_revenue': float(revenue),
        'estimated_profit': float(revenue) - float(expenses),
    }), 200
