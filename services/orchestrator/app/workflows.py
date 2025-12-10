"""
Business workflow logic that orchestrates multiple services.
"""
from datetime import date
from typing import Optional, Tuple
from .clients import rest_client, soap_client, graphql_client, grpc_client
from .schemas import (
    CheckoutRequest, CheckoutResponse, 
    PaymentValidationResult, OrderResponse,
    OrderSummaryResponse, AnalyticsSummary,
    FullOrderRequest
)


async def checkout_workflow(request: CheckoutRequest) -> CheckoutResponse:
    """
    Complete checkout flow:
    1. Validate payment via SOAP
    2. If valid -> Create order via REST
    3. Update kitchen status via gRPC
    4. Return unified response
    """
    # Step 1: Validate payment via SOAP
    try:
        payment_result = await soap_client.validate_payment(
            card_number=request.card_number,
            amount=request.amount
        )
        validation = PaymentValidationResult(
            ok=payment_result.get("ok", False),
            transaction_id=payment_result.get("transaction_id", "")
        )
    except Exception as e:
        return CheckoutResponse(
            success=False,
            message=f"Payment validation failed: {str(e)}",
            payment_result=None,
            order=None
        )
    
    # If payment validation failed, return early
    if not validation.ok:
        return CheckoutResponse(
            success=False,
            message="Payment validation failed: Card declined",
            payment_result=validation,
            order=None
        )
    
    # Step 2: Create order via REST
    try:
        order_items = [
            {"menu_item_id": item.menu_item_id, "quantity": item.quantity}
            for item in request.items
        ]
        order_data = await rest_client.create_order(
            items=order_items,
            customer_name=request.customer_name,
            table_number=request.table_number
        )
        order = OrderResponse(
            id=order_data.get("id"),
            customer_name=order_data.get("customer_name"),
            table_number=order_data.get("table_number"),
            total_amount=order_data.get("total_amount", 0),
            status=order_data.get("status", "RECEIVED"),
            items=order_data.get("items", [])
        )
    except Exception as e:
        return CheckoutResponse(
            success=False,
            message=f"Order creation failed: {str(e)}",
            payment_result=validation,
            order=None
        )
    
    # Step 3: Record the payment
    try:
        await rest_client.create_payment(
            order_id=order.id,
            amount=request.amount,
            transaction_id=validation.transaction_id
        )
    except Exception:
        # Payment record failed but order was created - continue
        pass
    
    # Step 4: Update kitchen status via gRPC
    order_status = "RECEIVED"
    try:
        await grpc_client.update_kitchen_status(
            order_id=order.id,
            status="RECEIVED"
        )
        order_status = "RECEIVED"
    except Exception:
        # gRPC notification failed but core flow succeeded
        pass
    
    return CheckoutResponse(
        success=True,
        message="Order placed successfully!",
        payment_result=validation,
        order=order,
        order_status=order_status
    )


async def order_summary_workflow(order_id: int) -> OrderSummaryResponse:
    """
    Get comprehensive order summary:
    1. Fetch order from REST
    2. Fetch analytics from GraphQL
    3. Return combined data
    """
    # Step 1: Get order from REST
    order = None
    try:
        order_data = await rest_client.get_order(order_id)
        if order_data:
            order = OrderResponse(
                id=order_data.get("id"),
                customer_name=order_data.get("customer_name"),
                table_number=order_data.get("table_number"),
                total_amount=order_data.get("total_amount", 0),
                status=order_data.get("status", "UNKNOWN"),
                items=order_data.get("items", [])
            )
    except Exception:
        pass
    
    # Step 2: Get analytics from GraphQL
    analytics = None
    try:
        today = date.today().isoformat()
        top_items = await graphql_client.get_top_selling_items(limit=5)
        revenue = await graphql_client.get_daily_revenue(date=today)
        analytics = AnalyticsSummary(
            top_selling_items=top_items,
            daily_revenue=revenue
        )
    except Exception:
        analytics = AnalyticsSummary(top_selling_items=[], daily_revenue=0.0)
    
    return OrderSummaryResponse(
        order=order,
        analytics=analytics,
        status_history=["RECEIVED", "PREPARING", "READY"] if order else []
    )


async def full_order_workflow(request: FullOrderRequest) -> CheckoutResponse:
    """
    Full order flow with payment validation:
    1. Validate payment via SOAP
    2. Create order via REST
    3. Update kitchen via gRPC
    """
    # Convert to CheckoutRequest format and use existing workflow
    checkout_request = CheckoutRequest(
        card_number=request.card_number,
        amount=request.amount,
        customer_name=request.customer_name,
        table_number=request.table_number,
        items=request.items
    )
    return await checkout_workflow(checkout_request)


async def check_all_services_health() -> dict:
    """Check health of all downstream services."""
    results = {}
    
    try:
        results["rest"] = await rest_client.health_check()
    except Exception:
        results["rest"] = False
    
    try:
        results["soap"] = await soap_client.health_check()
    except Exception:
        results["soap"] = False
    
    try:
        results["graphql"] = await graphql_client.health_check()
    except Exception:
        results["graphql"] = False
    
    try:
        results["grpc"] = await grpc_client.health_check()
    except Exception:
        results["grpc"] = False
    
    return results
