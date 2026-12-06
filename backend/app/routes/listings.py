from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from app import db
from app.models import Listing, SavedListing
import cloudinary
import cloudinary.uploader
import os

cloudinary.config(
    cloud_name=os.environ.get('CLOUDINARY_CLOUD_NAME'),
    api_key=os.environ.get('CLOUDINARY_API_KEY'),
    api_secret=os.environ.get('CLOUDINARY_API_SECRET'),
)

listings_bp = Blueprint('listings', __name__)

@listings_bp.route('', methods=['GET'])
def get_listings():
    search = request.args.get('search', '')
    chicken_type = request.args.get('chicken_type', '')
    county = request.args.get('county', '')
    min_price = request.args.get('min_price', type=float)
    max_price = request.args.get('max_price', type=float)
    page = request.args.get('page', 1, type=int)
    per_page = request.args.get('per_page', 12, type=int)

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

    # Featured first, then newest
    query = query.order_by(Listing.is_featured.desc(), Listing.created_at.desc())
    paginated = query.paginate(page=page, per_page=per_page, error_out=False)

    return jsonify({
        'listings': [l.to_dict() for l in paginated.items],
        'total': paginated.total,
        'pages': paginated.pages,
        'page': page,
    }), 200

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
        image_url=data.get('image_url', ''),
        is_featured=bool(data.get('is_featured', False)),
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
              'price_per_bird', 'county', 'location', 'description', 'contact_name',
              'contact_phone', 'image_url', 'is_featured']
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

@listings_bp.route('/<int:listing_id>/view', methods=['POST'])
def track_view(listing_id):
    listing = Listing.query.get_or_404(listing_id)
    listing.views = (listing.views or 0) + 1
    db.session.commit()
    return jsonify({'views': listing.views}), 200

@listings_bp.route('/upload-image', methods=['POST'])
@jwt_required()
def upload_image():
    if 'image' not in request.files:
        return jsonify({'message': 'No image provided'}), 400
    file = request.files['image']
    if not file.filename:
        return jsonify({'message': 'No file selected'}), 400
    allowed = {'jpg', 'jpeg', 'png', 'webp'}
    ext = file.filename.rsplit('.', 1)[-1].lower()
    if ext not in allowed:
        return jsonify({'message': 'Only JPG, PNG, WEBP allowed'}), 400
    try:
        result = cloudinary.uploader.upload(
            file,
            folder='poultryconnect/listings',
            transformation=[{'width': 800, 'height': 600, 'crop': 'fill', 'quality': 'auto'}]
        )
        return jsonify({'image_url': result['secure_url']}), 200
    except Exception as e:
        return jsonify({'message': f'Upload failed: {str(e)}'}), 500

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
