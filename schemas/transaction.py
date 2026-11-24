from pydantic import BaseModel, ConfigDict, Field
from models.transaction_type import TransactionType
from decimal import Decimal
from datetime import date

class TransactionCreate(BaseModel):
    title: str
    transaction_type: TransactionType
    amount: Decimal
    date: date = Field(default_factory=date.today)
    is_installments: bool = False
    total_installments: int = 0
    value_installment: Decimal = Decimal("0.00")
    actual_installment: int = 0
    category_id: int

class TransactionResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    title: str
    transaction_type: TransactionType
    amount: Decimal
    date: date
    is_installments: bool = False
    total_installments: int = 0
    value_installment: Decimal = Decimal("0.00")
    actual_installment: int = 0
    category_id: int
    