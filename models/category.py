from database.connection import Base
from sqlalchemy import String
from typing import Optional, TYPE_CHECKING
from sqlalchemy.orm import Mapped, relationship, mapped_column
if TYPE_CHECKING:
    from models.transaction import Transaction

class Category(Base): 
    __tablename__ = "category"

    id: Mapped[int] = mapped_column(primary_key=True, autoincrement=True)
    name: Mapped[str]
    description: Mapped[Optional[str]] = mapped_column(String(60), nullable=True)

    transactions: Mapped[list["Transaction"]] = relationship(back_populates="category")


