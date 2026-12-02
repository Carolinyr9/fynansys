from pydantic import BaseModel, ConfigDict, Field
from models.transaction_type import TransactionType
from decimal import Decimal
from datetime import date as Date

class TransactionCreate(BaseModel):
    title: str
    transaction_type: TransactionType
    description: str | None = None
    amount: Decimal
    date: Date = Field(default_factory=Date.today)
    is_installments: bool = False
    total_installments: int = 0
    value_installment: Decimal = Decimal("0.00")
    actual_installment: int = 0
    is_paid: bool = False
    category_id: int

class TransactionUpdate(BaseModel):
    title: str | None = None
    transaction_type: TransactionType | None = None
    description: str | None = None
    amount: Decimal | None = None
    date: Date | None = None
    is_installments: bool | None = None
    total_installments: int | None = None
    value_installment: Decimal | None = None
    actual_installment: int | None = None
    is_paid: bool | None = None
    category_id: int | None = None

class TransactionResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    title: str
    transaction_type: TransactionType
    description: str | None = None
    amount: Decimal
    date: Date
    is_installments: bool = False
    total_installments: int = 0
    value_installment: Decimal = Decimal("0.00")
    actual_installment: int = 0
    is_paid: bool = False
    category_id: int
    