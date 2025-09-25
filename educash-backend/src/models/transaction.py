from src.models.user import db
from datetime import datetime

class Transaction(db.Model):
    __tablename__ = 'transactions'
    
    id = db.Column(db.Integer, primary_key=True)
    date = db.Column(db.Date, nullable=False, default=datetime.utcnow)
    month = db.Column(db.String(3), nullable=False)
    year = db.Column(db.Integer, nullable=False)
    type = db.Column(db.String(20), nullable=False)  # 'Entrada' ou 'Saída'
    description = db.Column(db.String(200), nullable=False)
    value = db.Column(db.Float, nullable=False)
    category = db.Column(db.String(100), nullable=True)
    
    def to_dict(self):
        return {
            'id': self.id,
            'date': self.date.isoformat() if self.date else None,
            'month': self.month,
            'year': self.year,
            'type': self.type,
            'description': self.description,
            'value': self.value,
            'category': self.category
        }
    
    @staticmethod
    def from_dict(data):
        return Transaction(
            date=datetime.strptime(data['date'], '%Y-%m-%d').date() if 'date' in data else None,
            month=data.get('month', ''),
            year=data.get('year', datetime.now().year),
            type=data.get('type', ''),
            description=data.get('description', ''),
            value=float(data.get('value', 0)),
            category=data.get('category', '')
        )

