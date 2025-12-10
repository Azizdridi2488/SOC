"""
Orchestration Service - Main FastAPI Application

This service coordinates multiple microservices:
- REST (Orders, Menu, Auth)
- SOAP (Payment Validation)
- GraphQL (Analytics)
- gRPC (Order Status Streaming)
"""
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from .schemas import (
    CheckoutRequest, CheckoutResponse,
    OrderSummaryResponse, FullOrderRequest,
    HealthResponse
)
from .workflows import (
    checkout_workflow,
    order_summary_workflow,
    full_order_workflow,
    check_all_services_health
)

app = FastAPI(
    title="Orchestration Service",
    description="Coordinates REST, SOAP, GraphQL, and gRPC microservices",
    version="1.0.0"
)

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/health", response_model=HealthResponse)
async def health_check():
    """
    Check health of orchestrator and all downstream services.
    """
    services = await check_all_services_health()
    all_healthy = all(services.values())
    return HealthResponse(
        status="healthy" if all_healthy else "degraded",
        services=services
    )


@app.post("/checkout", response_model=CheckoutResponse)
async def checkout(request: CheckoutRequest):
    """
    Complete Checkout Flow:
    
    1. Validate payment via SOAP service
    2. Create order via REST service
    3. Record payment
    4. Notify kitchen via gRPC
    
    This endpoint orchestrates the entire checkout process across multiple services.
    """
    result = await checkout_workflow(request)
    if not result.success:
        raise HTTPException(status_code=400, detail=result.message)
    return result


@app.get("/order-summary/{order_id}", response_model=OrderSummaryResponse)
async def get_order_summary(order_id: int):
    """
    Order Summary with Analytics:
    
    1. Fetch order details from REST
    2. Fetch analytics from GraphQL
    3. Return combined response
    
    This endpoint aggregates data from multiple services.
    """
    result = await order_summary_workflow(order_id)
    if result.order is None:
        raise HTTPException(status_code=404, detail="Order not found")
    return result


@app.post("/full-order", response_model=CheckoutResponse)
async def create_full_order(request: FullOrderRequest):
    """
    Full Order with Payment:
    
    Creates an order with payment validation in a single call.
    Equivalent to the checkout endpoint but with a different schema.
    """
    result = await full_order_workflow(request)
    if not result.success:
        raise HTTPException(status_code=400, detail=result.message)
    return result


@app.get("/")
async def root():
    """Root endpoint with API info."""
    return {
        "service": "Orchestration Service",
        "version": "1.0.0",
        "description": "Coordinates REST, SOAP, GraphQL, and gRPC microservices",
        "endpoints": {
            "/health": "Health check for all services",
            "/checkout": "Complete checkout flow (POST)",
            "/order-summary/{order_id}": "Get order with analytics (GET)",
            "/full-order": "Create order with payment (POST)"
        }
    }
