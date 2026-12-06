from app import db
from datetime import datetime, timezone

def now():
    return datetime.now(timezone.utc)

class Listing(db.Model):
    __tablename__ = 'listings'

    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False, index=True)
    batch_id = db.Column(db.Integer, db.ForeignKey('batches.id'), nullable=True)
    title = db.Column(db.String(200), nullable=False)
    chicken_type = db.Column(db.String(30), nullable=False)
    breed = db.Column(db.String(60), nullable=False)
    available_quantity = db.Column(db.Integer, nullable=False)
    avg_weight = db.Column(db.Numeric(5, 2), nullable=False)
    price_per_bird = db.Column(db.Numeric(10, 2), nullable=False)
    county = db.Column(db.String(60), nullable=False)
    location = db.Column(db.String(200), nullable=False)
    description = db.Column(db.Text)
    contact_name = db.Column(db.String(120), nullable=False)
    contact_phone = db.Column(db.String(20), nullable=False)
    image_url = db.Column(db.String(500))
    is_active = db.Column(db.Boolean, default=True)
    is_featured = db.Column(db.Boolean, default=False)
    views = db.Column(db.Integer, default=0)
    created_at = db.Column(db.DateTime(timezone=True), default=now)
    updated_at = db.Column(db.DateTime(timezone=True), default=now, onupdate=now)

    saved_by = db.relationship('SavedListing', backref='listing', lazy='dynamic', cascade='all, delete-orphan')

    def to_dict(self):
        return {
            'id': self.id,
            'user_id': self.user_id,
            'batch_id': self.batch_id,
            'title': self.title,
            'chicken_type': self.chicken_type,
            'breed': self.breed,
            'available_quantity': self.available_quantity,
            'avg_weight': float(self.avg_weight),
            'price_per_bird': float(self.price_per_bird),
            'county': self.county,
            'location': self.location,
            'description': self.description,
            'contact_name': self.contact_name,
            'contact_phone': self.contact_phone,
            'image_url': self.image_url,
            'is_active': self.is_active,
            'is_featured': self.is_featured,
            'views': self.views,
            'created_at': self.created_at.isoformat() if self.created_at else None,
        }


class SavedListing(db.Model):
    __tablename__ = 'saved_listings'

    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    listing_id = db.Column(db.Integer, db.ForeignKey('listings.id'), nullable=False)
    created_at = db.Column(db.DateTime(timezone=True), default=now)

    __table_args__ = (db.UniqueConstraint('user_id', 'listing_id'),)

    def to_dict(self):
        return {'id': self.id, 'listing_id': self.listing_id, 'user_id': self.user_id}
