from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity, verify_jwt_in_request
from app import db
from app.models import Listing, SavedListing

listings_bp = Blueprint('listings', __name__)

@listings_bp.route('', methods=['GET'])
def get_listings():
    search = request.args.get('search', '')
    chicken_type = request.args.get('chicken_type', '')
    county = request.args.get('county', '')
    min_price = request.args.get('min_price', type=float)
    max_price = request.args.get('max_price', type=float)

    query = Listing.query.filter_by(is_active=True)
    if search:
        query = query.filter(
            db.or_(
                Listing.title.ilike(f'%{search}%'),
                Listing.breed.ilike(f'%{search}%'),
                Listing.location.ilike(f'%{search}%'),
            )
        )
    if chicken_type:
        query = query.filter_by(chicken_type=chicken_type)
    if county:
        query = query.filter_by(county=county)
    if min_price is not None:
        query = query.filter(Listing.price_per_bird >= min_price)
    if max_price is not None:
        query = query.filter(Listing.price_per_bird <= max_price)

    listings = query.order_by(Listing.created_at.desc()).all()
    return jsonify({'listings': [l.to_dict() for l in listings]}), 200

@listings_bp.route('/my', methods=['GET'])
@jwt_required()
def get_my_listings():
    user_id = int(get_jwt_identity())
    listings = Listing.query.filter_by(user_id=user_id).order_by(Listing.created_at.desc()).all()
    return jsonify({'listings': [l.to_dict() for l in listings]}), 200

@listings_bp.route('', methods=['POST'])
@jwt_required()
def create_listing():
    user_id = int(get_jwt_identity())
    data = request.get_json()

    required = ['title', 'chicken_type', 'breed', 'available_quantity', 'avg_weight', 'price_per_bird', 'county', 'location', 'contact_name', 'contact_phone']
    if not all(data.get(f) for f in required):
        return jsonify({'message': 'Missing required fields'}), 400

    listing = Listing(
        user_id=user_id,
        batch_id=data.get('batch_id') or None,
        title=data['title'].strip(),
        chicken_type=data['chicken_type'],
        breed=data['breed'],
        available_quantity=int(data['available_quantity']),
        avg_weight=float(data['avg_weight']),
        price_per_bird=float(data['price_per_bird']),
        county=data['county'],
        location=data['location'].strip(),
        description=data.get('description', ''),
        contact_name=data['contact_name'].strip(),
        contact_phone=data['contact_phone'].strip(),
    )
    db.session.add(listing)
    db.session.commit()
    return jsonify({'listing': listing.to_dict()}), 201

@listings_bp.route('/<int:listing_id>', methods=['PUT'])
@jwt_required()
def update_listing(listing_id):
    user_id = int(get_jwt_identity())
    listing = Listing.query.filter_by(id=listing_id, user_id=user_id).first_or_404()
    data = request.get_json()

    fields = ['title', 'chicken_type', 'breed', 'available_quantity', 'avg_weight',
              'price_per_bird', 'county', 'location', 'description', 'contact_name', 'contact_phone']
    for f in fields:
        if f in data and data[f] is not None:
            setattr(listing, f, data[f])

    db.session.commit()
    return jsonify({'listing': listing.to_dict()}), 200

@listings_bp.route('/<int:listing_id>', methods=['DELETE'])
@jwt_required()
def delete_listing(listing_id):
    user_id = int(get_jwt_identity())
    listing = Listing.query.filter_by(id=listing_id, user_id=user_id).first_or_404()
    db.session.delete(listing)
    db.session.commit()
    return jsonify({'message': 'Listing deleted'}), 200

@listings_bp.route('/<int:listing_id>/toggle', methods=['PATCH'])
@jwt_required()
def toggle_listing(listing_id):
    user_id = int(get_jwt_identity())
    listing = Listing.query.filter_by(id=listing_id, user_id=user_id).first_or_404()
    listing.is_active = not listing.is_active
    db.session.commit()
    return jsonify({'listing': listing.to_dict()}), 200

@listings_bp.route('/saved', methods=['GET'])
@jwt_required()
def get_saved():
    user_id = int(get_jwt_identity())
    saved = SavedListing.query.filter_by(user_id=user_id).all()
    return jsonify({'saved': [s.to_dict() for s in saved]}), 200

@listings_bp.route('/<int:listing_id>/save', methods=['POST'])
@jwt_required()
def save_listing(listing_id):
    user_id = int(get_jwt_identity())
    Listing.query.get_or_404(listing_id)
    existing = SavedListing.query.filter_by(user_id=user_id, listing_id=listing_id).first()
    if existing:
        return jsonify({'message': 'Already saved'}), 200
    saved = SavedListing(user_id=user_id, listing_id=listing_id)
    db.session.add(saved)
    db.session.commit()
    return jsonify({'message': 'Saved'}), 201

@listings_bp.route('/<int:listing_id>/save', methods=['DELETE'])
@jwt_required()
def unsave_listing(listing_id):
    user_id = int(get_jwt_identity())
    saved = SavedListing.query.filter_by(user_id=user_id, listing_id=listing_id).first_or_404()
    db.session.delete(saved)
    db.session.commit()
    return jsonify({'message': 'Removed from saved'}), 200
