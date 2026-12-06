from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from app import db
from app.models import Farm, Batch, GrowthRecord, MortalityRecord
from datetime import date

batches_bp = Blueprint('batches', __name__)

def _user_batch(batch_id, user_id):
    batch = Batch.query.get_or_404(batch_id)
    if batch.farm.user_id != user_id:
        return None
    return batch

@batches_bp.route('', methods=['GET'])
@jwt_required()
def get_batches():
    user_id = int(get_jwt_identity())
    farm_id = request.args.get('farm_id', type=int)
    limit = request.args.get('limit', type=int)

    query = Batch.query.join(Farm).filter(Farm.user_id == user_id)
    if farm_id:
        query = query.filter(Batch.farm_id == farm_id)
    query = query.order_by(Batch.created_at.desc())
    if limit:
        query = query.limit(limit)

    return jsonify({'batches': [b.to_dict() for b in query.all()]}), 200

@batches_bp.route('/<int:batch_id>', methods=['GET'])
@jwt_required()
def get_batch(batch_id):
    user_id = int(get_jwt_identity())
    batch = _user_batch(batch_id, user_id)
    if not batch:
        return jsonify({'message': 'Batch not found'}), 404
    return jsonify({'batch': batch.to_dict()}), 200

@batches_bp.route('', methods=['POST'])
@jwt_required()
def create_batch():
    user_id = int(get_jwt_identity())
    data = request.get_json()

    farm = Farm.query.filter_by(id=data.get('farm_id'), user_id=user_id).first()
    if not farm:
        return jsonify({'message': 'Farm not found'}), 404

    required = ['name', 'chicken_type', 'breed', 'initial_count', 'acquisition_date', 'initial_cost']
    if not all(data.get(f) for f in required):
        return jsonify({'message': 'Missing required fields'}), 400

    is_broiler = data['chicken_type'] == 'Broiler'
    batch = Batch(
        farm_id=farm.id,
        name=data['name'].strip(),
        chicken_type=data['chicken_type'],
        breed=data['breed'],
        initial_count=int(data['initial_count']),
        current_count=int(data['initial_count']),
        acquisition_date=date.fromisoformat(data['acquisition_date']),
        initial_cost=float(data['initial_cost']),
        expected_maturity_age_weeks=int(data.get('expected_maturity_age_weeks') or (7 if is_broiler else 20)),
        target_selling_weight=float(data.get('target_selling_weight') or (2.5 if is_broiler else 1.8)),
        notes=data.get('notes', ''),
    )
    db.session.add(batch)
    db.session.commit()
    return jsonify({'batch': batch.to_dict()}), 201

@batches_bp.route('/<int:batch_id>', methods=['PUT'])
@jwt_required()
def update_batch(batch_id):
    user_id = int(get_jwt_identity())
    batch = _user_batch(batch_id, user_id)
    if not batch:
        return jsonify({'message': 'Batch not found'}), 404

    data = request.get_json()
    for field in ['name', 'notes', 'status', 'expected_maturity_age_weeks', 'target_selling_weight']:
        if field in data and data[field] is not None:
            setattr(batch, field, data[field])

    db.session.commit()
    return jsonify({'batch': batch.to_dict()}), 200

@batches_bp.route('/<int:batch_id>', methods=['DELETE'])
@jwt_required()
def delete_batch(batch_id):
    user_id = int(get_jwt_identity())
    batch = _user_batch(batch_id, user_id)
    if not batch:
        return jsonify({'message': 'Batch not found'}), 404
    db.session.delete(batch)
    db.session.commit()
    return jsonify({'message': 'Batch deleted'}), 200

@batches_bp.route('/<int:batch_id>/growth', methods=['GET'])
@jwt_required()
def get_growth(batch_id):
    user_id = int(get_jwt_identity())
    batch = _user_batch(batch_id, user_id)
    if not batch:
        return jsonify({'message': 'Batch not found'}), 404
    records = batch.growth_records.order_by(GrowthRecord.recorded_date.asc()).all()
    return jsonify({'records': [r.to_dict() for r in records]}), 200

@batches_bp.route('/<int:batch_id>/growth', methods=['POST'])
@jwt_required()
def add_growth(batch_id):
    user_id = int(get_jwt_identity())
    batch = _user_batch(batch_id, user_id)
    if not batch:
        return jsonify({'message': 'Batch not found'}), 404

    data = request.get_json()
    if not data.get('avg_weight') or not data.get('recorded_date'):
        return jsonify({'message': 'avg_weight and recorded_date are required'}), 400

    record = GrowthRecord(
        batch_id=batch.id,
        avg_weight=float(data['avg_weight']),
        recorded_date=date.fromisoformat(data['recorded_date']),
        notes=data.get('notes', ''),
    )
    db.session.add(record)
    batch.current_avg_weight = float(data['avg_weight'])
    db.session.commit()
    return jsonify({'record': record.to_dict()}), 201

@batches_bp.route('/<int:batch_id>/mortality', methods=['POST'])
@jwt_required()
def add_mortality(batch_id):
    user_id = int(get_jwt_identity())
    batch = _user_batch(batch_id, user_id)
    if not batch:
        return jsonify({'message': 'Batch not found'}), 404

    data = request.get_json()
    count = int(data.get('count', 0))
    if count <= 0:
        return jsonify({'message': 'Count must be greater than 0'}), 400
    if count > batch.current_count:
        return jsonify({'message': f'Cannot record more deaths ({count}) than current birds ({batch.current_count})'}), 400

    record = MortalityRecord(
        batch_id=batch.id,
        count=count,
        cause=data.get('cause', ''),
        recorded_date=date.fromisoformat(data['recorded_date']),
        notes=data.get('notes', ''),
    )
    db.session.add(record)
    batch.current_count -= count
    db.session.commit()
    return jsonify({'record': record.to_dict(), 'current_count': batch.current_count}), 201
