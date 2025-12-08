from pydantic import BaseModel
from typing import Optional, List

class UserCreate(BaseModel):
    username: str
    password: str
    full_name: Optional[str]

class UserOut(BaseModel):
    id: int
    username: str
    full_name: Optional[str]
    class Config:
        orm_mode = True

class CategoryCreate(BaseModel):
    name: str

class CategoryOut(BaseModel):
    id: int
    name: str
    class Config:
        orm_mode = True

class MenuItemCreate(BaseModel):
    name: str
    description: Optional[str]
    price: float
    category_id: Optional[int]
    image_url: Optional[str]

class MenuItemOut(BaseModel):
    id: int
    name: str
    description: Optional[str]
    price: float
    category: Optional[CategoryOut]
    image_url: Optional[str]
    class Config:
        orm_mode = True

class OrderItemCreate(BaseModel):
    menu_item_id: int
    quantity: int = 1
    special_instructions: Optional[str] = None

class OrderItemOut(BaseModel):
    id: int
    menu_item_id: int
    quantity: int
    special_instructions: Optional[str] = None
    class Config:
        orm_mode = True

class OrderCreate(BaseModel):
    items: List[OrderItemCreate]
    customer_name: Optional[str] = None
    table_number: Optional[int] = None

class OrderOut(BaseModel):
    id: int
    status: str
    total: float
    customer_name: Optional[str] = None
    table_number: Optional[int] = None
    items: Optional[List[OrderItemOut]] = []
    class Config:
        orm_mode = True

class PaymentCreate(BaseModel):
    order_id: int
    amount: float
    transaction_id: str
    payment_method: str = 'card'

class PaymentOut(BaseModel):
    id: int
    order_id: int
    amount: float
    status: str
    transaction_id: str
    class Config:
        orm_mode = True
