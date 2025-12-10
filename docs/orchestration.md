# Orchestration Service API

The Orchestration Service coordinates multiple microservices (REST, SOAP, GraphQL, gRPC) to implement composite business workflows.

## Base URL
```
http://localhost/orchestrator/
```

## Endpoints

### Health Check
```
GET /orchestrator/health
```
Returns health status of orchestrator and all downstream services.

**Response:**
```json
{
  "status": "healthy",
  "services": {
    "rest": true,
    "soap": true,
    "graphql": true,
    "grpc": true
  }
}
```

---

### Complete Checkout
```
POST /orchestrator/checkout
```
Orchestrates the complete checkout flow across multiple services.

**Flow:**
1. Validate payment via SOAP
2. Create order via REST
3. Record payment
4. Notify kitchen via gRPC

**Request:**
```json
{
  "card_number": "4242424242424242",
  "amount": 25.50,
  "customer_name": "John Doe",
  "table_number": 5,
  "items": [
    {"menu_item_id": 1, "quantity": 2},
    {"menu_item_id": 2, "quantity": 1}
  ]
}
```

**Response:**
```json
{
  "success": true,
  "message": "Order placed successfully!",
  "payment_result": {
    "ok": true,
    "transaction_id": "abc123"
  },
  "order": {
    "id": 1,
    "customer_name": "John Doe",
    "table_number": 5,
    "total_amount": 25.50,
    "status": "RECEIVED",
    "items": [...]
  },
  "order_status": "RECEIVED"
}
```

---

### Order Summary with Analytics
```
GET /orchestrator/order-summary/{order_id}
```
Aggregates order details from REST and analytics from GraphQL.

**Response:**
```json
{
  "order": {
    "id": 1,
    "customer_name": "John Doe",
    "table_number": 5,
    "total_amount": 25.50,
    "status": "PAID",
    "items": [...]
  },
  "analytics": {
    "top_selling_items": [...],
    "daily_revenue": 150.00
  },
  "status_history": ["RECEIVED", "PREPARING", "READY"]
}
```

---

### Full Order (Alternative)
```
POST /orchestrator/full-order
```
Creates an order with payment validation (same as checkout, different schema).

---

## Architecture

```
┌─────────────────────────────────────────────────────┐
│                    Frontend                         │
└────────────────────────┬────────────────────────────┘
                         │
                         ▼
┌─────────────────────────────────────────────────────┐
│                  nginx (API Gateway)                │
└────────────────────────┬────────────────────────────┘
                         │
         ┌───────────────┼───────────────┐
         │               ▼               │
         │    ┌─────────────────────┐   │
         │    │   Orchestrator      │   │
         │    │   (Port 8010)       │   │
         │    └─────────────────────┘   │
         │               │               │
         ▼               ▼               ▼
┌─────────────┐  ┌─────────────┐  ┌─────────────┐
│    REST     │  │    SOAP     │  │   GraphQL   │
│  (8001)     │  │   (8002)    │  │   (8003)    │
└─────────────┘  └─────────────┘  └─────────────┘
         │
         ▼
┌─────────────┐
│    gRPC     │
│  (50051)    │
└─────────────┘
```
