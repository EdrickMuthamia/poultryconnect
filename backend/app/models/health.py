from app import db
from datetime import datetime, timezone

def now():
    return datetime.now(timezone.utc)

class Vaccination(db.Model):
    __tablename__ = 'vaccinations'

    id = db.Column(db.Integer, primary_key=True)
    batch_id = db.Column(db.Integer, db.ForeignKey('batches.id'), nullable=False, index=True)
    vaccine_name = db.Column(db.String(120), nullable=False)
    dose = db.Column(db.String(100))
    scheduled_date = db.Column(db.Date)
    administered_by = db.Column(db.String(100))
    recorded_date = db.Column(db.Date, nullable=False)
    notes = db.Column(db.Text)
    created_at = db.Column(db.DateTime(timezone=True), default=now)

    def to_dict(self):
        return {
            'id': self.id,
            'batch_id': self.batch_id,
            'batch_name': self.batch.name if self.batch else None,
            'vaccine_name': self.vaccine_name,
            'dose': self.dose,
            'scheduled_date': self.scheduled_date.isoformat() if self.scheduled_date else None,
            'administered_by': self.administered_by,
            'recorded_date': self.recorded_date.isoformat() if self.recorded_date else None,
            'notes': self.notes,
        }


class Medication(db.Model):
    __tablename__ = 'medications'

    id = db.Column(db.Integer, primary_key=True)
    batch_id = db.Column(db.Integer, db.ForeignKey('batches.id'), nullable=False, index=True)
    medication_name = db.Column(db.String(120), nullable=False)
    dose = db.Column(db.String(100))
    reason = db.Column(db.String(200))
    duration_days = db.Column(db.Integer)
    recorded_date = db.Column(db.Date, nullable=False)
    notes = db.Column(db.Text)
    created_at = db.Column(db.DateTime(timezone=True), default=now)

    def to_dict(self):
        return {
            'id': self.id,
            'batch_id': self.batch_id,
            'batch_name': self.batch.name if self.batch else None,
            'medication_name': self.medication_name,
            'dose': self.dose,
            'reason': self.reason,
            'duration_days': self.duration_days,
            'recorded_date': self.recorded_date.isoformat() if self.recorded_date else None,
            'notes': self.notes,
        }


class FeedRecord(db.Model):
    __tablename__ = 'feed_records'

    id = db.Column(db.Integer, primary_key=True)
    batch_id = db.Column(db.Integer, db.ForeignKey('batches.id'), nullable=False, index=True)
    feed_type = db.Column(db.String(60), nullable=False)
    quantity_kg = db.Column(db.Numeric(8, 2), nullable=False)
    cost = db.Column(db.Numeric(12, 2))
    supplier = db.Column(db.String(120))
    recorded_date = db.Column(db.Date, nullable=False)
    notes = db.Column(db.Text)
    created_at = db.Column(db.DateTime(timezone=True), default=now)

    def to_dict(self):
        return {
            'id': self.id,
            'batch_id': self.batch_id,
            'batch_name': self.batch.name if self.batch else None,
            'feed_type': self.feed_type,
            'quantity_kg': float(self.quantity_kg),
            'cost': float(self.cost) if self.cost else None,
            'supplier': self.supplier,
            'recorded_date': self.recorded_date.isoformat() if self.recorded_date else None,
            'notes': self.notes,
        }


class HealthObservation(db.Model):
    __tablename__ = 'health_observations'

    id = db.Column(db.Integer, primary_key=True)
    batch_id = db.Column(db.Integer, db.ForeignKey('batches.id'), nullable=False, index=True)
    observation = db.Column(db.Text, nullable=False)
    severity = db.Column(db.String(20), default='normal')  # normal, warning, critical
    recorded_date = db.Column(db.Date, nullable=False)
    notes = db.Column(db.Text)
    created_at = db.Column(db.DateTime(timezone=True), default=now)

    def to_dict(self):
        return {
            'id': self.id,
            'batch_id': self.batch_id,
            'batch_name': self.batch.name if self.batch else None,
            'observation': self.observation,
            'severity': self.severity,
            'recorded_date': self.recorded_date.isoformat() if self.recorded_date else None,
            'notes': self.notes,
        }
