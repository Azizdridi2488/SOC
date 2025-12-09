import pytest
import asyncio
from server import OrderServiceServicer
import order_pb2 as order_pb2

@pytest.mark.asyncio
async def test_kitchen_update():
    servicer = OrderServiceServicer()
    # Mock request
    req = order_pb2.KitchenUpdateRequest(order_id="123", status="COOKING")
    
    # We need to mock the context? For this method it's unused.
    resp = await servicer.KitchenUpdate(req, None)
    
    assert resp.ok is True
