from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from app import db
from app.models import Farm

farms_bp = Blueprint('farms', __name__)

def _owned_farm(farm_id, user_id):
    farm = Farm.query.get_or_404(farm_id)
    if farm.user_id != user_id:
        return None
    return farm

@farms_bp.route('', methods=['GET'])
@jwt_required()
def get_farms():
    user_id = int(get_jwt_identity())
    farms = Farm.query.filter_by(user_id=user_id).order_by(Farm.created_at.desc()).all()
    return jsonify({'farms': [f.to_dict() for f in farms]}), 200

@farms_bp.route('', methods=['POST'])
@jwt_required()
def create_farm():
    user_id = int(get_jwt_identity())
    data = request.get_json()
    if not data.get('name') or not data.get('location') or not data.get('county'):
        return jsonify({'message': 'name, location and county are required'}), 400

    farm = Farm(
        user_id=user_id,
        name=data['name'].strip(),
        location=data['location'].strip(),
        county=data['county'],
        chicken_types=data.get('chicken_types', []),
        description=data.get('description', ''),
    )
    db.session.add(farm)
    db.session.commit()
    return jsonify({'farm': farm.to_dict()}), 201

@farms_bp.route('/<int:farm_id>', methods=['PUT'])
@jwt_required()
def update_farm(farm_id):
    user_id = int(get_jwt_identity())
    farm = _owned_farm(farm_id, user_id)
    if not farm:
        return jsonify({'message': 'Farm not found'}), 404

    data = request.get_json()
    if data.get('name'): farm.name = data['name'].strip()
    if data.get('location'): farm.location = data['location'].strip()
    if data.get('county'): farm.county = data['county']
    if 'chicken_types' in data: farm.chicken_types = data['chicken_types']
    if 'description' in data: farm.description = data['description']

    db.session.commit()
    return jsonify({'farm': farm.to_dict()}), 200

@farms_bp.route('/<int:farm_id>', methods=['DELETE'])
@jwt_required()
def delete_farm(farm_id):
    user_id = int(get_jwt_identity())
    farm = _owned_farm(farm_id, user_id)
    if not farm:
        return jsonify({'message': 'Farm not found'}), 404

    db.session.delete(farm)
    db.session.commit()
    return jsonify({'message': 'Farm deleted'}), 200
