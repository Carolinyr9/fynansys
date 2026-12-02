from fastapi import FastAPI, Depends, HTTPException
from database.dependencies import get_db
from sqlalchemy import select, func
from sqlalchemy.orm import Session
from models.category import Category
from models.transaction import Transaction
from models.transaction_type import TransactionType
from schemas.category import CategoryCreate, CategoryResponse
from schemas.transaction import TransactionCreate, TransactionResponse, TransactionUpdate
from schemas.dashboard import DashboardResponse, ExpenseByCategory
from datetime import date 
from calendar import monthrange
from decimal import Decimal

app = FastAPI(
    title="FinanSys API",
    description="API para gerenciamento financeiro pessoal",
    version="1.0.0"
)


@app.get("/categories", response_model=list[CategoryResponse])
def search_categories(session: Session = Depends(get_db)):
    stmt = select(Category)
    categories = session.scalars(stmt).all()

    return categories

@app.get("/category/{id}", response_model=CategoryResponse)
def search_categories(id: int, session: Session = Depends(get_db)):
    category = session.get(Category, id)
    
    if category is None:
        raise HTTPException(status_code=404, detail="Category not found")

    return category

@app.post("/categories", response_model=CategoryResponse)
def create_category(category: CategoryCreate, session: Session = Depends(get_db)):
    category_instance = Category(name=category.name, description=category.description)
    session.add(category_instance)
    session.commit()
    session.refresh(category_instance)
    return category_instance

@app.put("/categories/{id}", response_model=CategoryResponse)
def edit_category(id: int, category: CategoryCreate, session: Session = Depends(get_db)):
    category_updated = session.get(Category, id)
    if category_updated is None:
        raise HTTPException(status_code=404, detail="Category not found")

    category_updated.name = category.name
    category_updated.description = category.description

    session.commit()
    session.refresh(category_updated)
    return category_updated

@app.delete("/categories/{id}", status_code=204)
def delete_category(id: int, session: Session = Depends(get_db)):
    category = session.get(Category, id)

    if category is None:
        raise HTTPException(status_code=404, detail="Category not found")

    session.delete(category)
    session.commit()

@app.get("/categories/by-name/{name}", status_code=204)
def search_category_by_name(name: str, session: Session = Depends(get_db)):
    category = session.scalars(select(Category).where(Category.name == name)).first()
    
    if category is None:
        raise HTTPException(status_code=404, detail="Category not found")

    return category

@app.get("/transactions", response_model=list[TransactionResponse])
def search_transactions(session: Session = Depends(get_db)):
    sync_all_transactions(session)
    stmt = select(Transaction)
    transactions = session.scalars(stmt).all()

    return transactions

@app.get("/transactions/{id}", response_model=TransactionResponse)
def get_transaction_by_id(id: int, session: Session = Depends(get_db)):
    transaction = session.get(Transaction, id)

    if transaction is None:
        raise HTTPException(status_code=404, detail="Transaction not found")

    if sync_installment_with_current_month(transaction):
        session.commit()
        session.refresh(transaction)

    return transaction

@app.post("/transactions", response_model=TransactionResponse)
def create_transaction(transaction: TransactionCreate, session: Session = Depends(get_db)):
    category_id = transaction.category_id

    category = session.get(Category, category_id)

    if category is None:
        raise HTTPException(status_code=404, detail="Category id not found!")

    payload = transaction.model_dump()
    validate_transaction_data(payload)

    transaction_instance = Transaction(title=payload["title"], transaction_type=payload["transaction_type"], description=payload["description"], amount=payload["amount"], date=payload["date"], is_installments=payload["is_installments"], total_installments=payload["total_installments"], value_installment=payload["value_installment"], actual_installment=payload["actual_installment"], is_paid=payload.get("is_paid", False), category_id=payload["category_id"])

    session.add(transaction_instance)
    session.commit()
    session.refresh(transaction_instance)
    return transaction_instance

@app.patch("/transactions/{id}", response_model=TransactionResponse)
def edit_transaction(id: int, transaction: TransactionUpdate, session: Session = Depends(get_db)):
    transaction_updated = session.get(Transaction, id)

    if transaction_updated is None:
        raise HTTPException(status_code=404, detail="Transaction not found")

    updated_data = validate_transaction_update(transaction, transaction_updated)

    if "category_id" in updated_data:
        category_updated = session.get(Category, updated_data["category_id"])

        if category_updated is None:
            raise HTTPException(status_code=404, detail="Category not found")

    for field, value in updated_data.items():
        setattr(transaction_updated, field, value)

    session.commit()
    session.refresh(transaction_updated)

    return transaction_updated

@app.delete("/transactions/{id}", status_code=204)
def delete_transaction(id: int, session: Session = Depends(get_db)):
    transaction = session.get(Transaction, id)

    if transaction is None:
        raise HTTPException(status_code=404, detail="Transaction not found")

    session.delete(transaction)
    session.commit()

def validate_transaction_data(data: dict):

    if "title" in data:
        if data["title"] is None or not data["title"].strip():
            raise HTTPException(status_code=400, detail="Invalid title")

    if "amount" in data:
        if data["amount"] is None or data["amount"] <= 0:
            raise HTTPException(status_code=400, detail="Amount must be greater than zero")

    if "is_installments" in data and data["is_installments"] is None:
        raise HTTPException(status_code=400, detail="Invalid installment status")

    if "total_installments" in data:
        if data["total_installments"] is None or data["total_installments"] < 0:
            raise HTTPException(status_code=400, detail="Invalid total installments")

    if "actual_installment" in data:
        if data["actual_installment"] is None or data["actual_installment"] < 0:
            raise HTTPException(status_code=400, detail="Invalid actual installment")

    if "value_installment" in data:
        if data["value_installment"] is None or data["value_installment"] < 0:
            raise HTTPException(status_code=400, detail="Invalid installment value")

    if data.get("is_installments") is True:
        total = data.get("total_installments", 0)
        actual = data.get("actual_installment", 0)
        is_paid = bool(data.get("is_paid", False))

        if total < 2:
            raise HTTPException(status_code=400, detail="Invalid total installments")

        if actual < 1:
            raise HTTPException(status_code=400, detail="Invalid actual installment")

        if actual > total:
            data["actual_installment"] = total
            data["is_paid"] = True
        elif is_paid and actual == total:
            data["is_paid"] = True

        if data.get("value_installment", 0) <= 0:
            raise HTTPException(status_code=400, detail="Invalid installment value")

    elif data.get("is_installments") is False:
        if data.get("total_installments", 0) != 0 or data.get("actual_installment", 0) != 0:
            raise HTTPException(status_code=400, detail="Installment fields must be zero for non-installment transactions")

def _month_index(d: date) -> int:
    return d.year * 12 + d.month


def sync_installment_with_current_month(transaction: Transaction, today: date | None = None) -> bool:
    """Atualiza parcela e quitacao quando o mes atual avanca em relacao a data da transacao."""
    if today is None:
        today = date.today()

    if not transaction.is_installments or transaction.is_paid or transaction.total_installments <= 0:
        return False

    months_elapsed = _month_index(today) - _month_index(transaction.date)
    if months_elapsed <= 0:
        return False

    new_installment = transaction.actual_installment + months_elapsed
    last_day = monthrange(today.year, today.month)[1]
    transaction.date = today.replace(day=min(transaction.date.day, last_day))

    if new_installment > transaction.total_installments:
        transaction.actual_installment = transaction.total_installments
        transaction.is_paid = True
    else:
        transaction.actual_installment = new_installment

    return True


def sync_all_transactions(session: Session, today: date | None = None) -> None:
    if today is None:
        today = date.today()

    stmt = select(Transaction).where(
        Transaction.is_installments.is_(True),
        Transaction.is_paid.is_(False),
    )
    transactions = session.scalars(stmt).all()
    changed = False
    for tx in transactions:
        if sync_installment_with_current_month(tx, today):
            changed = True
    if changed:
        session.commit()


@app.get("/dashboard", response_model=DashboardResponse)
def create_dashboard(session: Session = Depends(get_db)):

    today = date.today()
    sync_all_transactions(session, today)
    start_date = today.replace(day=1)
    end_date = today.replace(day=monthrange(today.year, today.month)[1])

    stmt = select(
        func.coalesce(func.sum(Transaction.amount), Decimal("0.00"))
    ).where(Transaction.transaction_type == TransactionType.INCOME)
    total_income = session.scalar(stmt)

    stmt = select(
        func.coalesce(func.sum(Transaction.amount), Decimal("0.00"))
    ).where(
        Transaction.transaction_type == TransactionType.EXPENSE,
        Transaction.is_paid.is_(False),
    )
    total_expenses = session.scalar(stmt)

    balance = total_income - total_expenses

    stmt = select(
        func.coalesce(func.sum(Transaction.amount), Decimal("0.00"))
    ).where(
        Transaction.transaction_type == TransactionType.INCOME,
        Transaction.date.between(start_date, end_date)
    )
    monthly_income = session.scalar(stmt)

    stmt = select(
        func.coalesce(func.sum(Transaction.amount), Decimal("0.00"))
    ).where(
        Transaction.transaction_type == TransactionType.EXPENSE,
        Transaction.is_paid.is_(False),
        Transaction.date.between(start_date, end_date)
    )
    monthly_expenses = session.scalar(stmt)

    monthly_balance = monthly_income - monthly_expenses

    return {
        "balance": balance,
        "total_income": total_income,
        "total_expenses": total_expenses,
        "monthly_balance": monthly_balance,
        "monthly_income": monthly_income,
        "monthly_expenses": monthly_expenses
    }

@app.get('/dashboard/expenses-by-category/{categoryId}',  response_model=list[TransactionResponse])
def expenses_by_category(categoryId: int, session: Session = Depends(get_db)):
    category = session.get(Category, categoryId)

    if category is None:
        raise HTTPException(status_code=404, detail="Category not found!")

    stmt = select(Transaction).where(
        Transaction.category_id == categoryId,
        Transaction.transaction_type == TransactionType.EXPENSE
    )

    transactions = session.scalars(stmt).all()

    return transactions

@app.get("/dashboard/expenses-by-categories", response_model=list[ExpenseByCategory])
def expenses_by_categories(session: Session = Depends(get_db)):

    sync_all_transactions(session)
    stmt = (
        select(
            Category.id.label("category_id"),
            Category.name.label("category_name"),
            func.coalesce(func.sum(Transaction.amount), Decimal("0.00")).label("total_expenses")
        )
        .outerjoin(
            Transaction,
            (Transaction.category_id == Category.id)
            & (Transaction.transaction_type == TransactionType.EXPENSE)
            & (Transaction.is_paid.is_(False)),
        )
        .group_by(Category.id, Category.name)
    )

    return session.execute(stmt).mappings().all()


def validate_transaction_create(transaction: TransactionCreate):
    data = transaction.model_dump()
    validate_transaction_data(data)

def validate_transaction_update(transaction: TransactionUpdate, transaction_updated: Transaction):

    data = {
        "is_installments": transaction_updated.is_installments,
        "total_installments": transaction_updated.total_installments,
        "actual_installment": transaction_updated.actual_installment,
        "value_installment": transaction_updated.value_installment,
        "is_paid": transaction_updated.is_paid,
    }

    updates = transaction.model_dump(exclude_unset=True)
    data.update(updates)

    validate_transaction_data(data)

    if data.get("is_paid") is True and "is_paid" not in updates:
        updates["is_paid"] = True
        if "actual_installment" not in updates and data.get("actual_installment") != transaction_updated.actual_installment:
            updates["actual_installment"] = data["actual_installment"]

    return updates

