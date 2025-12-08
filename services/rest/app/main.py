import os
from fastapi import FastAPI, Depends, HTTPException, status, WebSocket, Response, Body
from fastapi.security import OAuth2PasswordRequestForm
from pydantic import BaseModel  # <--- 1. Import BaseModel
from . import crud, schemas, auth
from .database import Base, engine, AsyncSessionLocal
from sqlalchemy import select
from sqlalchemy.orm import selectinload
import asyncio
from fastapi.responses import JSONResponse
import grpc
import httpx

app = FastAPI(title='Restaurant REST API')


@app.on_event('startup')
async def startup():
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
    try:
        from .crud import seed_sample_data
        await seed_sample_data()
        print("✓ Seed data loaded")
    except Exception as e:
        print(f"✗ Seed error: {e}")
        import traceback
        traceback.print_exc()

# --- 2. Define the Payment Request Model ---
class PaymentRequest(BaseModel):
    card_number: str
    amount: float

@app.post('/api/token')
async def token(form_data: OAuth2PasswordRequestForm = Depends()):
    user = await crud.get_user_by_username(form_data.username)
    if not user:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail='Incorrect username or password')
    if not auth.verify_password(form_data.password, user.hashed_password):
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail='Incorrect username or password')
    access_token = auth.create_access_token({'sub': user.username})
    return {'access_token': access_token, 'token_type': 'bearer'}

@app.post('/api/users', response_model=schemas.UserOut)
async def create_user(u: schemas.UserCreate):
    user = await crud.create_user(u.username, u.password, u.full_name)
    return user

@app.get('/api/menu_items', response_model=list[schemas.MenuItemOut])
async def list_menu():
    async with AsyncSessionLocal() as session:
        q = await session.execute(select(crud.MenuItem).options(selectinload(crud.MenuItem.category)))
        items = q.scalars().all()
        result = []
        for it in items:
            cat = None
            if getattr(it, 'category', None):
                cat = {'id': it.category.id, 'name': it.category.name}
            result.append({'id': it.id, 'name': it.name, 'description': it.description, 'price': it.price, 'category': cat, 'image_url': it.image_url})
        return result

@app.post('/api/categories', response_model=schemas.CategoryOut)
async def add_category(c: schemas.CategoryCreate, _=Depends(auth.get_current_user)):
    return await crud.create_category(c.name)

@app.get('/api/categories', response_model=list[schemas.CategoryOut])
async def list_categories():
    async with AsyncSessionLocal() as session:
        q = await session.execute(select(crud.Category))
        cats = q.scalars().all()
        return [{'id': c.id, 'name': c.name} for c in cats]

@app.delete('/api/categories/{category_id}', status_code=204)
async def delete_category_endpoint(category_id: int, _=Depends(auth.get_current_user)):
    try:
        res = await crud.delete_category(category_id)
        if res is None:
            raise HTTPException(status_code=404, detail='Category not found')
        return Response(status_code=204)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))

@app.post('/api/categories/bulk', response_model=list[schemas.CategoryOut])
async def bulk_create_categories(names: list[schemas.CategoryCreate], _=Depends(auth.get_current_user)):
    created = []
    for obj in names:
        name = obj.name
        existing = await crud.get_category_by_name(name)
        if existing:
            created.append({'id': existing.id, 'name': existing.name})
            continue
        try:
            cat = await crud.create_category(name)
            created.append({'id': cat.id, 'name': cat.name})
        except Exception:
            pass
    return created

@app.post('/api/menu_items', response_model=schemas.MenuItemOut)
async def add_menu_item(m: schemas.MenuItemCreate, _=Depends(auth.get_current_user)):
    return await crud.create_menu_item(m.name, m.description, m.price, m.category_id)

@app.post('/api/orders', response_model=schemas.OrderOut)
async def create_order(o: schemas.OrderCreate):
    order = await crud.create_order(
        items=[it.dict() for it in o.items],
        customer_name=o.customer_name,
        table_number=o.table_number
    )
    return order

@app.get('/api/orders', response_model=list[schemas.OrderOut])
async def list_orders(limit: int = 50):
    orders = await crud.list_orders(limit=limit)
    return orders

@app.get('/api/orders/{order_id}', response_model=schemas.OrderOut)
async def get_order(order_id: int):
    order = await crud.get_order(order_id)
    if not order:
        raise HTTPException(status_code=404, detail='Order not found')
    return order

@app.delete('/api/menu_items', status_code=204)
async def delete_all_menu_items_endpoint(_=Depends(auth.get_current_user)):
    try:
        await crud.delete_all_menu_items()
        return JSONResponse(status_code=204, content={})
    except Exception as e:
        return JSONResponse(status_code=500, content={'detail': str(e)})

@app.post('/api/menu_items/replace', response_model=list[schemas.MenuItemOut])
async def replace_menu_items(items: list[schemas.MenuItemCreate], _=Depends(auth.get_current_user)):
    try:
        await crud.delete_all_menu_items()
    except Exception as e:
        raise HTTPException(status_code=500, detail=f'Failed to delete existing items: {e}')
    created = []
    for it in items:
        res = await crud.create_menu_item(it.name, it.description, it.price, it.category_id, getattr(it, 'image_url', None))
        if res:
            created.append(res)
    return created

@app.websocket('/api/ws/orders/{order_id}')
async def order_ws(websocket: WebSocket, order_id: int):
    await websocket.accept()
    try:
        statuses = ['RECEIVED', 'PREPARING', 'READY', 'DELIVERED']
        for s in statuses:
            await asyncio.sleep(2)
            await websocket.send_json({'order_id': order_id, 'status': s})
    except Exception:
        pass
    finally:
        await websocket.close()

# --- 3. Update the Payment Endpoint ---
@app.post('/api/payments', response_model=schemas.PaymentOut)
async def create_payment(payment: schemas.PaymentCreate):
    """
    Create a payment record and update order status to PAID.
    """
    result = await crud.create_payment(
        order_id=payment.order_id,
        amount=payment.amount,
        transaction_id=payment.transaction_id,
        payment_method=payment.payment_method
    )
    if not result:
        raise HTTPException(status_code=404, detail='Order not found')
    return result

@app.post('/api/payments/validate')
async def validate_payment_soap(payment: PaymentRequest):  # Use the new Model
    """
    Proxy payment validation to SOAP service.
    Accepts JSON from frontend, forwards to SOAP container.
    """
    # Updated to point to your specific port 8002
    soap_url = os.getenv('SOAP_URL', 'http://localhost:8002/soap')
    
    async with httpx.AsyncClient() as client:
        try:
            # Depending on how your mock SOAP server works, it might accept a simple POST to root
            # or it might need /ValidatePayment appended. 
            # If http://localhost:8002/soap is the base, we use that.
            resp = await client.post(
                soap_url, 
                json={'card_number': payment.card_number, 'amount': payment.amount},
                timeout=10.0
            )
            return resp.json()
        except httpx.ConnectError:
            raise HTTPException(status_code=503, detail="Payment service unavailable (Is port 8002 running?)")

@app.post('/grpc/kitchen_update')
async def grpc_kitchen_update(payload: dict = Body(...)):
    order_pb2 = None
    order_pb2_grpc = None
    try:
        from services.grpc.proto import order_pb2, order_pb2_grpc
    except Exception:
        try:
            import proto.order_pb2 as order_pb2
            import proto.order_pb2_grpc as order_pb2_grpc
        except Exception:
            order_pb2 = None

    if order_pb2 is None or order_pb2_grpc is None:
        return JSONResponse(status_code=501, content={"detail":"gRPC stubs not available"})

    grpc_host = os.getenv('GRPC_HOST', 'grpc:50051')
    try:
        async with grpc.aio.insecure_channel(grpc_host) as channel:
            stub = order_pb2_grpc.OrderServiceStub(channel)
            Req = getattr(order_pb2, 'KitchenUpdateRequest', None) or getattr(order_pb2, 'KitchenUpdate', None) or getattr(order_pb2, 'KitchenUpdateReq', None)
            if Req is None:
                return JSONResponse(status_code=501, content={"detail":"Cannot find KitchenUpdate request message"})
            req = Req(order_id=int(payload.get('order_id', 0)), status=str(payload.get('status', '')))
            resp = await stub.KitchenUpdate(req)
            return { 'ok': True, 'ack': getattr(resp, 'ack', None) }
    except Exception as e:
        return JSONResponse(status_code=500, content={"detail":"gRPC call failed", "error": str(e)})