from app import db
from datetime import datetime, timezone

def now():
    return datetime.now(timezone.utc)

class Transaction(db.Model):
    __tablename__ = 'transactions'

    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False, index=True)
    batch_id = db.Column(db.Integer, db.ForeignKey('batches.id'), nullable=True)
    type = db.Column(db.String(10), nullable=False)  # expense, revenue
    category = db.Column(db.String(60), nullable=False)
    amount = db.Column(db.Numeric(12, 2), nullable=False)
    description = db.Column(db.String(255))
    transaction_date = db.Column(db.Date, nullable=False)
    created_at = db.Column(db.DateTime(timezone=True), default=now)

    batch = db.relationship('Batch', foreign_keys=[batch_id])

    def to_dict(self):
        return {
            'id': self.id,
            'batch_id': self.batch_id,
            'batch_name': self.batch.name if self.batch else None,
            'type': self.type,
            'category': self.category,
            'amount': float(self.amount),
            'description': self.description,
            'transaction_date': self.transaction_date.isoformat() if self.transaction_date else None,
        }
