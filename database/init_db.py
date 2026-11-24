from database.connection import Base, engine

from models.transaction import Transaction
from models.category import Category

Base.metadata.create_all(bind=engine)