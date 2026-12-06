from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from app import db
from app.models import Farm, Batch, Vaccination, Medication, FeedRecord, HealthObservation
from datetime import date, timedelta

health_bp = Blueprint('health', __name__)

def _user_batch_ids(user_id):
    farms = Farm.query.filter_by(user_id=user_id).all()
    farm_ids = [f.id for f in farms]
    batches = Batch.query.filter(Batch.farm_id.in_(farm_ids)).all()
    return [b.id for b in batches]

def _validate_batch(batch_id, user_id):
    batch = Batch.query.get_or_404(batch_id)
    if batch.farm.user_id != user_id:
        return None
    return batch

# --- Vaccinations ---
@health_bp.route('/vaccinations', methods=['GET'])
@jwt_required()
def get_vaccinations():
    user_id = int(get_jwt_identity())
    batch_ids = _user_batch_ids(user_id)
    records = Vaccination.query.filter(Vaccination.batch_id.in_(batch_ids)).order_by(Vaccination.recorded_date.desc()).all()
    return jsonify({'records': [r.to_dict() for r in records]}), 200

@health_bp.route('/vaccinations', methods=['POST'])
@jwt_required()
def add_vaccination():
    user_id = int(get_jwt_identity())
    data = request.get_json()
    batch = _validate_batch(int(data.get('batch_id', 0)), user_id)
    if not batch:
        return jsonify({'message': 'Batch not found'}), 404

    record = Vaccination(
        batch_id=batch.id,
        vaccine_name=data['vaccine_name'],
        dose=data.get('dose', ''),
        scheduled_date=date.fromisoformat(data['scheduled_date']) if data.get('scheduled_date') else None,
        administered_by=data.get('administered_by', ''),
        recorded_date=date.fromisoformat(data['recorded_date']),
        notes=data.get('notes', ''),
    )
    db.session.add(record)
    db.session.commit()
    return jsonify({'record': record.to_dict()}), 201

# --- Medications ---
@health_bp.route('/medications', methods=['GET'])
@jwt_required()
def get_medications():
    user_id = int(get_jwt_identity())
    batch_ids = _user_batch_ids(user_id)
    records = Medication.query.filter(Medication.batch_id.in_(batch_ids)).order_by(Medication.recorded_date.desc()).all()
    return jsonify({'records': [r.to_dict() for r in records]}), 200

@health_bp.route('/medications', methods=['POST'])
@jwt_required()
def add_medication():
    user_id = int(get_jwt_identity())
    data = request.get_json()
    batch = _validate_batch(int(data.get('batch_id', 0)), user_id)
    if not batch:
        return jsonify({'message': 'Batch not found'}), 404

    record = Medication(
        batch_id=batch.id,
        medication_name=data['medication_name'],
        dose=data.get('dose', ''),
        reason=data.get('reason', ''),
        duration_days=int(data['duration_days']) if data.get('duration_days') else None,
        recorded_date=date.fromisoformat(data['recorded_date']),
        notes=data.get('notes', ''),
    )
    db.session.add(record)
    db.session.commit()
    return jsonify({'record': record.to_dict()}), 201

# --- Feed Records ---
@health_bp.route('/feed', methods=['GET'])
@jwt_required()
def get_feed():
    user_id = int(get_jwt_identity())
    batch_ids = _user_batch_ids(user_id)
    records = FeedRecord.query.filter(FeedRecord.batch_id.in_(batch_ids)).order_by(FeedRecord.recorded_date.desc()).all()
    return jsonify({'records': [r.to_dict() for r in records]}), 200

@health_bp.route('/feed', methods=['POST'])
@jwt_required()
def add_feed():
    user_id = int(get_jwt_identity())
    data = request.get_json()
    batch = _validate_batch(int(data.get('batch_id', 0)), user_id)
    if not batch:
        return jsonify({'message': 'Batch not found'}), 404

    record = FeedRecord(
        batch_id=batch.id,
        feed_type=data['feed_type'],
        quantity_kg=float(data['quantity_kg']),
        cost=float(data['cost']) if data.get('cost') else None,
        supplier=data.get('supplier', ''),
        recorded_date=date.fromisoformat(data['recorded_date']),
        notes=data.get('notes', ''),
    )
    db.session.add(record)
    db.session.commit()
    return jsonify({'record': record.to_dict()}), 201

# --- Observations ---
@health_bp.route('/observations', methods=['GET'])
@jwt_required()
def get_observations():
    user_id = int(get_jwt_identity())
    batch_ids = _user_batch_ids(user_id)
    records = HealthObservation.query.filter(HealthObservation.batch_id.in_(batch_ids)).order_by(HealthObservation.recorded_date.desc()).all()
    return jsonify({'records': [r.to_dict() for r in records]}), 200

@health_bp.route('/observations', methods=['POST'])
@jwt_required()
def add_observation():
    user_id = int(get_jwt_identity())
    data = request.get_json()
    batch = _validate_batch(int(data.get('batch_id', 0)), user_id)
    if not batch:
        return jsonify({'message': 'Batch not found'}), 404

    record = HealthObservation(
        batch_id=batch.id,
        observation=data['observation'],
        severity=data.get('severity', 'normal'),
        recorded_date=date.fromisoformat(data['recorded_date']),
        notes=data.get('notes', ''),
    )
    db.session.add(record)
    db.session.commit()
    return jsonify({'record': record.to_dict()}), 201

# --- Upcoming vaccinations (next 14 days) ---
@health_bp.route('/upcoming-vaccinations', methods=['GET'])
@jwt_required()
def upcoming_vaccinations():
    user_id = int(get_jwt_identity())
    batch_ids = _user_batch_ids(user_id)
    today = date.today()
    upcoming = Vaccination.query.filter(
        Vaccination.batch_id.in_(batch_ids),
        Vaccination.scheduled_date >= today,
        Vaccination.scheduled_date <= today + timedelta(days=14),
    ).order_by(Vaccination.scheduled_date.asc()).all()
    return jsonify({'vaccinations': [r.to_dict() for r in upcoming]}), 200
