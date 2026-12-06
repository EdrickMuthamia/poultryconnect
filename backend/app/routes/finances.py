from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from app import db
from app.models import Transaction, Batch, Farm
from datetime import date, datetime
from sqlalchemy import func, extract
from dateutil.relativedelta import relativedelta

finances_bp = Blueprint('finances', __name__)

@finances_bp.route('/transactions', methods=['GET'])
@jwt_required()
def get_transactions():
    user_id = int(get_jwt_identity())
    txs = Transaction.query.filter_by(user_id=user_id).order_by(Transaction.transaction_date.desc()).all()
    return jsonify({'transactions': [t.to_dict() for t in txs]}), 200

@finances_bp.route('/transactions', methods=['POST'])
@jwt_required()
def add_transaction():
    user_id = int(get_jwt_identity())
    data = request.get_json()

    required = ['type', 'category', 'amount', 'transaction_date']
    if not all(data.get(f) for f in required):
        return jsonify({'message': 'type, category, amount and transaction_date are required'}), 400
    if data['type'] not in ('expense', 'revenue'):
        return jsonify({'message': 'type must be expense or revenue'}), 400

    batch_id = None
    if data.get('batch_id'):
        batch = Batch.query.join(Farm).filter(Batch.id == data['batch_id'], Farm.user_id == user_id).first()
        if batch:
            batch_id = batch.id

    tx = Transaction(
        user_id=user_id,
        batch_id=batch_id,
        type=data['type'],
        category=data['category'],
        amount=float(data['amount']),
        description=data.get('description', ''),
        transaction_date=date.fromisoformat(data['transaction_date']),
    )
    db.session.add(tx)
    db.session.commit()
    return jsonify({'transaction': tx.to_dict()}), 201

@finances_bp.route('/summary', methods=['GET'])
@jwt_required()
def get_summary():
    user_id = int(get_jwt_identity())

    expenses = db.session.query(func.sum(Transaction.amount)).filter_by(user_id=user_id, type='expense').scalar() or 0
    revenue = db.session.query(func.sum(Transaction.amount)).filter_by(user_id=user_id, type='revenue').scalar() or 0

    active_batches = Batch.query.join(Farm).filter(Farm.user_id == user_id, Batch.status == 'active').count()

    # Monthly data for chart (last 6 months)
    monthly_data = []
    for i in range(5, -1, -1):
        month_date = datetime.today() - relativedelta(months=i)
        m, y = month_date.month, month_date.year
        month_str = month_date.strftime('%Y-%m')
        m_exp = db.session.query(func.sum(Transaction.amount)).filter(
            Transaction.user_id == user_id,
            Transaction.type == 'expense',
            func.strftime('%Y-%m', Transaction.transaction_date) == month_str,
        ).scalar() or 0
        m_rev = db.session.query(func.sum(Transaction.amount)).filter(
            Transaction.user_id == user_id,
            Transaction.type == 'revenue',
            func.strftime('%Y-%m', Transaction.transaction_date) == month_str,
        ).scalar() or 0
        monthly_data.append({
            'month': month_date.strftime('%b %Y'),
            'expenses': float(m_exp),
            'revenue': float(m_rev),
        })

    return jsonify({
        'total_expenses': float(expenses),
        'total_revenue': float(revenue),
        'profit': float(revenue) - float(expenses),
        'active_batches': active_batches,
        'monthly_data': monthly_data,
    }), 200
