from database.connection import SessionLocal
from models.category import Category
from sqlalchemy import select
from models.transaction import Transaction

db = SessionLocal()

try:
    category = Category(name="Vestuário", description="Despesas com roupas")
    db.add(category)
    db.commit()

    stmt = select(Category)
    categories = db.scalars(stmt).all()

    for item in categories:
        print(item.name)
finally:
    db.close()