"""
Pydantic schemas for the orchestration service.
"""
from pydantic import BaseModel
from typing import Optional, List
from enum import Enum


class OrderStatus(str, Enum):
    RECEIVED = "RECEIVED"
    PREPARING = "PREPARING"
    READY = "READY"
    DELIVERED = "DELIVERED"
    PAID = "PAID"


# ----- Request Schemas -----

class OrderItemInput(BaseModel):
    menu_item_id: int
    quantity: int


class CheckoutRequest(BaseModel):
    """Request for complete checkout flow."""
    card_number: str
    amount: float
    customer_name: str
    table_number: int
    items: List[OrderItemInput]


class FullOrderRequest(BaseModel):
    """Request for full order with payment validation."""
    customer_name: str
    table_number: int
    items: List[OrderItemInput]
    card_number: str
    amount: float


# ----- Response Schemas -----

class PaymentValidationResult(BaseModel):
    ok: bool
    transaction_id: str


class OrderItem(BaseModel):
    menu_item_id: int
    quantity: int


class OrderResponse(BaseModel):
    id: int
    customer_name: Optional[str] = None
    table_number: Optional[int] = None
    total_amount: float
    status: str
    items: List[dict]


class CheckoutResponse(BaseModel):
    """Response from complete checkout flow."""
    success: bool
    message: str
    payment_result: Optional[PaymentValidationResult] = None
    order: Optional[OrderResponse] = None
    order_status: Optional[str] = None


class AnalyticsSummary(BaseModel):
    top_selling_items: List[dict]
    daily_revenue: float


class OrderSummaryResponse(BaseModel):
    """Combined order + analytics response."""
    order: Optional[OrderResponse] = None
    analytics: Optional[AnalyticsSummary] = None
    status_history: List[str] = []


class HealthResponse(BaseModel):
    status: str
    services: dict
