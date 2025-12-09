import pytest
from httpx import AsyncClient
from app.main import app

@pytest.mark.asyncio
async def test_health_check():
    async with AsyncClient(app=app, base_url="http://test") as ac:
        response = await ac.get("/docs")
    assert response.status_code == 200

@pytest.mark.asyncio
async def test_get_menu_items():
    async with AsyncClient(app=app, base_url="http://test") as ac:
        response = await ac.get("/api/menu_items")
    # Even if empty, should be 200
    assert response.status_code == 200
    assert isinstance(response.json(), list)

@pytest.mark.asyncio
async def test_create_order_validation():
    async with AsyncClient(app=app, base_url="http://test") as ac:
        # Invalid payload (missing items)
        response = await ac.post("/api/orders", json={})
    assert response.status_code == 422
