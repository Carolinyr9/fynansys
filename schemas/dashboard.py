from pydantic import BaseModel
from decimal import Decimal

class DashboardResponse(BaseModel):
    balance: Decimal
    total_income: Decimal
    total_expenses: Decimal
    monthly_balance: Decimal
    monthly_income: Decimal
    monthly_expenses: Decimal

class ExpenseByCategory(BaseModel):
    category_id: int
    category_name: str
    total_expenses: Decimal