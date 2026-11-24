from fastapi import FastAPI, Depends
from database.dependencies import get_db
from sqlalchemy import select
from sqlalchemy.orm import Session
from models.category import Category
from models.transaction import Transaction

app = FastAPI(
    title="FinanSys API",
    description="API para gerenciamento financeiro pessoal",
    version="1.0.0"
)


@app.get("/db-test")
def test(session: Session = Depends(get_db)):
    stmt = select(Category)
    categories = session.scalars(stmt).all()

    return categories

