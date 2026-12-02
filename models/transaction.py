from database.connection import Base
from datetime import date
from sqlalchemy import ForeignKey, String, Numeric, Enum as SQLEnum, Date
from models.transaction_type import TransactionType
from decimal import Decimal
from sqlalchemy.orm import mapped_column, relationship, Mapped
from typing import TYPE_CHECKING, Optional

if TYPE_CHECKING:
    from models.category import Category

class Transaction(Base):
    __tablename__ = "transaction"

    id: Mapped[int] = mapped_column(primary_key=True, autoincrement=True)
    title: Mapped[str]
    transaction_type: Mapped[TransactionType] = mapped_column(SQLEnum(TransactionType, name="transaction_type"))
    description: Mapped[Optional[str]] = mapped_column(String(60))
    amount: Mapped[Decimal] = mapped_column(Numeric(10, 2))
    date: Mapped[date] = mapped_column(Date, default=date.today)
    is_installments: Mapped[bool] = mapped_column(default=False)
    total_installments: Mapped[int] = mapped_column(default=0)
    value_installment: Mapped[Decimal] = mapped_column(Numeric(10, 2), default=0)
    actual_installment: Mapped[int] = mapped_column(default=0)
    is_paid: Mapped[bool] = mapped_column(default=False)
    category_id: Mapped[int] = mapped_column(ForeignKey("category.id"))

    category: Mapped["Category"] = relationship(back_populates="transactions")
    
