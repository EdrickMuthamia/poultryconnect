from app import db
from datetime import datetime, timezone

def now():
    return datetime.now(timezone.utc)

class Farm(db.Model):
    __tablename__ = 'farms'

    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False, index=True)
    name = db.Column(db.String(120), nullable=False)
    location = db.Column(db.String(200), nullable=False)
    county = db.Column(db.String(60), nullable=False)
    chicken_types = db.Column(db.JSON, default=list)
    description = db.Column(db.Text)
    created_at = db.Column(db.DateTime(timezone=True), default=now)
    updated_at = db.Column(db.DateTime(timezone=True), default=now, onupdate=now)

    batches = db.relationship('Batch', backref='farm', lazy='dynamic', cascade='all, delete-orphan')

    def to_dict(self):
        return {
            'id': self.id,
            'name': self.name,
            'location': self.location,
            'county': self.county,
            'chicken_types': self.chicken_types or [],
            'description': self.description,
            'batch_count': self.batches.count(),
            'created_at': self.created_at.isoformat() if self.created_at else None,
        }


class Batch(db.Model):
    __tablename__ = 'batches'

    id = db.Column(db.Integer, primary_key=True)
    farm_id = db.Column(db.Integer, db.ForeignKey('farms.id'), nullable=False, index=True)
    name = db.Column(db.String(120), nullable=False)
    chicken_type = db.Column(db.String(30), nullable=False)  # Broiler, Kienyeji
    breed = db.Column(db.String(60), nullable=False)
    initial_count = db.Column(db.Integer, nullable=False)
    current_count = db.Column(db.Integer, nullable=False)
    acquisition_date = db.Column(db.Date, nullable=False)
    initial_cost = db.Column(db.Numeric(12, 2), default=0)
    expected_maturity_age_weeks = db.Column(db.Integer, default=8)
    target_selling_weight = db.Column(db.Numeric(5, 2), default=2.5)
    current_avg_weight = db.Column(db.Numeric(5, 2), default=0)
    status = db.Column(db.String(20), default='active')  # active, completed, sold
    notes = db.Column(db.Text)
    created_at = db.Column(db.DateTime(timezone=True), default=now)
    updated_at = db.Column(db.DateTime(timezone=True), default=now, onupdate=now)

    growth_records = db.relationship('GrowthRecord', backref='batch', lazy='dynamic', cascade='all, delete-orphan')
    mortality_records = db.relationship('MortalityRecord', backref='batch', lazy='dynamic', cascade='all, delete-orphan')
    vaccinations = db.relationship('Vaccination', backref='batch', lazy='dynamic', cascade='all, delete-orphan')
    medications = db.relationship('Medication', backref='batch', lazy='dynamic', cascade='all, delete-orphan')
    feed_records = db.relationship('FeedRecord', backref='batch', lazy='dynamic', cascade='all, delete-orphan')
    observations = db.relationship('HealthObservation', backref='batch', lazy='dynamic', cascade='all, delete-orphan')

    def to_dict(self):
        return {
            'id': self.id,
            'farm_id': self.farm_id,
            'farm_name': self.farm.name if self.farm else None,
            'name': self.name,
            'chicken_type': self.chicken_type,
            'breed': self.breed,
            'initial_count': self.initial_count,
            'current_count': self.current_count,
            'acquisition_date': self.acquisition_date.isoformat() if self.acquisition_date else None,
            'initial_cost': float(self.initial_cost) if self.initial_cost else 0,
            'expected_maturity_age_weeks': self.expected_maturity_age_weeks,
            'target_selling_weight': float(self.target_selling_weight) if self.target_selling_weight else 0,
            'current_avg_weight': float(self.current_avg_weight) if self.current_avg_weight else 0,
            'status': self.status,
            'notes': self.notes,
            'created_at': self.created_at.isoformat() if self.created_at else None,
        }


class GrowthRecord(db.Model):
    __tablename__ = 'growth_records'

    id = db.Column(db.Integer, primary_key=True)
    batch_id = db.Column(db.Integer, db.ForeignKey('batches.id'), nullable=False, index=True)
    avg_weight = db.Column(db.Numeric(5, 2), nullable=False)
    recorded_date = db.Column(db.Date, nullable=False)
    notes = db.Column(db.Text)
    created_at = db.Column(db.DateTime(timezone=True), default=now)

    def to_dict(self):
        return {
            'id': self.id,
            'batch_id': self.batch_id,
            'avg_weight': float(self.avg_weight),
            'recorded_date': self.recorded_date.isoformat() if self.recorded_date else None,
            'notes': self.notes,
        }


class MortalityRecord(db.Model):
    __tablename__ = 'mortality_records'

    id = db.Column(db.Integer, primary_key=True)
    batch_id = db.Column(db.Integer, db.ForeignKey('batches.id'), nullable=False, index=True)
    count = db.Column(db.Integer, nullable=False)
    cause = db.Column(db.String(100))
    recorded_date = db.Column(db.Date, nullable=False)
    notes = db.Column(db.Text)
    created_at = db.Column(db.DateTime(timezone=True), default=now)

    def to_dict(self):
        return {
            'id': self.id,
            'batch_id': self.batch_id,
            'count': self.count,
            'cause': self.cause,
            'recorded_date': self.recorded_date.isoformat() if self.recorded_date else None,
            'notes': self.notes,
        }
