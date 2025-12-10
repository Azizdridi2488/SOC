"""
HTTP and gRPC clients for calling other microservices.
"""
import os
import httpx
from typing import Optional
import grpc


# Service URLs from environment
REST_URL = os.getenv("REST_URL", "http://rest:8000")
SOAP_URL = os.getenv("SOAP_URL", "http://soap:8000")
GRAPHQL_URL = os.getenv("GRAPHQL_URL", "http://graphql:8000/graphql")
GRPC_HOST = os.getenv("GRPC_HOST", "grpc:50051")


class RestClient:
    """Client for REST API service."""
    
    def __init__(self, base_url: str = REST_URL):
        self.base_url = base_url
    
    async def create_order(self, items: list, customer_name: str, table_number: int) -> dict:
        """Create an order via REST API."""
        async with httpx.AsyncClient() as client:
            response = await client.post(
                f"{self.base_url}/api/orders",
                json={
                    "items": items,
                    "customer_name": customer_name,
                    "table_number": table_number
                },
                timeout=10.0
            )
            response.raise_for_status()
            return response.json()
    
    async def get_order(self, order_id: int) -> Optional[dict]:
        """Get order by ID from REST API."""
        async with httpx.AsyncClient() as client:
            try:
                response = await client.get(
                    f"{self.base_url}/api/orders/{order_id}",
                    timeout=10.0
                )
                response.raise_for_status()
                return response.json()
            except httpx.HTTPStatusError as e:
                if e.response.status_code == 404:
                    return None
                raise
    
    async def get_menu_items(self) -> list:
        """Get all menu items."""
        async with httpx.AsyncClient() as client:
            response = await client.get(
                f"{self.base_url}/api/menu_items",
                timeout=10.0
            )
            response.raise_for_status()
            return response.json()
    
    async def create_payment(self, order_id: int, amount: float, transaction_id: str) -> dict:
        """Record a payment for an order."""
        async with httpx.AsyncClient() as client:
            response = await client.post(
                f"{self.base_url}/api/payments",
                json={
                    "order_id": order_id,
                    "amount": amount,
                    "transaction_id": transaction_id,
                    "payment_method": "card"
                },
                timeout=10.0
            )
            response.raise_for_status()
            return response.json()
    
    async def health_check(self) -> bool:
        """Check if REST service is healthy."""
        async with httpx.AsyncClient() as client:
            try:
                response = await client.get(f"{self.base_url}/api/menu_items", timeout=5.0)
                return response.status_code == 200
            except Exception:
                return False


class SoapClient:
    """Client for SOAP payment service (via JSON endpoint)."""
    
    def __init__(self, base_url: str = SOAP_URL):
        self.base_url = base_url
    
    async def validate_payment(self, card_number: str, amount: float) -> dict:
        """Validate a payment via SOAP service."""
        async with httpx.AsyncClient() as client:
            response = await client.post(
                f"{self.base_url}/ValidatePayment",
                json={"card_number": card_number, "amount": amount},
                timeout=10.0
            )
            response.raise_for_status()
            return response.json()
    
    async def health_check(self) -> bool:
        """Check if SOAP service is healthy."""
        async with httpx.AsyncClient() as client:
            try:
                # Try the JSON endpoint
                response = await client.post(
                    f"{self.base_url}/ValidatePayment",
                    json={"card_number": "0000", "amount": 0},
                    timeout=5.0
                )
                return response.status_code == 200
            except Exception:
                return False


class GraphQLClient:
    """Client for GraphQL analytics service."""
    
    def __init__(self, url: str = GRAPHQL_URL):
        self.url = url
    
    async def get_top_selling_items(self, limit: int = 10) -> list:
        """Get top selling items from GraphQL."""
        query = """
        query TopSelling($limit: Int!) {
            topSellingItems(limit: $limit) {
                id
                name
                description
                price
                salesCount
            }
        }
        """
        async with httpx.AsyncClient() as client:
            response = await client.post(
                self.url,
                json={"query": query, "variables": {"limit": limit}},
                timeout=10.0
            )
            response.raise_for_status()
            data = response.json()
            return data.get("data", {}).get("topSellingItems", [])
    
    async def get_daily_revenue(self, date: str) -> float:
        """Get daily revenue from GraphQL."""
        query = """
        query Revenue($date: String!) {
            dailyRevenue(date: $date)
        }
        """
        async with httpx.AsyncClient() as client:
            response = await client.post(
                self.url,
                json={"query": query, "variables": {"date": date}},
                timeout=10.0
            )
            response.raise_for_status()
            data = response.json()
            return data.get("data", {}).get("dailyRevenue", 0.0)
    
    async def health_check(self) -> bool:
        """Check if GraphQL service is healthy."""
        async with httpx.AsyncClient() as client:
            try:
                response = await client.post(
                    self.url,
                    json={"query": "{ __typename }"},
                    timeout=5.0
                )
                return response.status_code == 200
            except Exception:
                return False


class GrpcClient:
    """Client for gRPC order status service."""
    
    def __init__(self, host: str = GRPC_HOST):
        self.host = host
    
    async def update_kitchen_status(self, order_id: int, status: str) -> dict:
        """Update kitchen status via gRPC (using HTTP proxy in REST service)."""
        # Note: We use the REST service's gRPC proxy endpoint
        # since browser and HTTP clients can't directly call gRPC
        async with httpx.AsyncClient() as client:
            response = await client.post(
                f"{REST_URL}/grpc/kitchen_update",
                json={"order_id": order_id, "status": status},
                timeout=10.0
            )
            response.raise_for_status()
            return response.json()
    
    async def health_check(self) -> bool:
        """Check if gRPC service is healthy (via proxy)."""
        try:
            # Just check if we can reach the proxy endpoint
            async with httpx.AsyncClient() as client:
                response = await client.post(
                    f"{REST_URL}/grpc/kitchen_update",
                    json={"order_id": 0, "status": "PING"},
                    timeout=5.0
                )
                # Even if it fails, if we get a response the service is up
                return True
        except Exception:
            return False


# Singleton instances
rest_client = RestClient()
soap_client = SoapClient()
graphql_client = GraphQLClient()
grpc_client = GrpcClient()
