from sqlalchemy import select, delete
from sqlalchemy.orm import selectinload
from .database import AsyncSessionLocal
from .models import User, Category, MenuItem, Order, OrderItem, Payment
from .auth import get_password_hash


async def get_user_by_username(username: str):
    async with AsyncSessionLocal() as session:
        q = await session.execute(select(User).where(User.username == username))
        return q.scalar_one_or_none()


async def create_user(username: str, password: str, full_name: str | None = None):
    hashed = get_password_hash(password)
    user = User(username=username, hashed_password=hashed, full_name=full_name)
    async with AsyncSessionLocal() as session:
        session.add(user)
        await session.commit()
        await session.refresh(user)
        return user


async def create_category(name: str):
    cat = Category(name=name)
    async with AsyncSessionLocal() as session:
        session.add(cat)
        await session.commit()
        await session.refresh(cat)
        return cat


async def get_category_by_name(name: str):
    async with AsyncSessionLocal() as session:
        q = await session.execute(select(Category).where(Category.name == name))
        return q.scalar_one_or_none()


async def delete_category(category_id: int):
    async with AsyncSessionLocal() as session:
        q = await session.execute(select(Category).where(Category.id == category_id))
        cat = q.scalar_one_or_none()
        if not cat:
            return None
        # check for existing menu items referencing this category
        q2 = await session.execute(select(MenuItem).where(MenuItem.category_id == category_id))
        items = q2.scalars().all()
        if items:
            # cannot delete category with existing menu items
            raise ValueError('Category has menu items; remove or reassign them before deleting')
        await session.delete(cat)
        await session.commit()
        return True


async def create_menu_item(name: str, description: str | None, price: float, category_id: int | None = None, image_url: str | None = None):
    item = MenuItem(name=name, description=description, price=price, category_id=category_id, image_url=image_url)
    async with AsyncSessionLocal() as session:
        session.add(item)
        await session.commit()
        # re-query with relationship eagerly loaded so we can return a serializable structure
        q = await session.execute(select(MenuItem).where(MenuItem.id == item.id).options(selectinload(MenuItem.category)))
        it = q.scalar_one_or_none()
        if it is None:
            return None
        cat = None
        if getattr(it, 'category', None):
            cat = {'id': it.category.id, 'name': it.category.name}
        return {'id': it.id, 'name': it.name, 'description': it.description, 'price': it.price, 'category': cat, 'image_url': it.image_url}


async def list_menu_items():
    async with AsyncSessionLocal() as session:
        q = await session.execute(select(MenuItem).options(selectinload(MenuItem.category)))
        items = q.scalars().all()
        result = []
        for it in items:
            cat = None
            if getattr(it, 'category', None):
                cat = {'id': it.category.id, 'name': it.category.name}
            result.append({'id': it.id, 'name': it.name, 'description': it.description, 'price': it.price, 'category': cat, 'image_url': it.image_url})
        return result


async def create_order(items: list[dict], customer_name: str = None, table_number: int = None):
    # items: list of {'menu_item_id': int, 'quantity': int, 'special_instructions': str}
    async with AsyncSessionLocal() as session:
        total = 0.0
        for it in items:
            res = await session.execute(select(MenuItem).where(MenuItem.id == it['menu_item_id']))
            m = res.scalar_one_or_none()
            if m:
                total += m.price * (it.get('quantity', 1) or 1)
        order = Order(
            customer_name=customer_name,
            table_number=table_number,
            total=total,
            status='RECEIVED'
        )
        session.add(order)
        await session.flush()
        await session.refresh(order)
        for it in items:
            qty = it.get('quantity', 1) or 1
            special_inst = it.get('special_instructions')
            oi = OrderItem(
                order_id=order.id,
                menu_item_id=it['menu_item_id'],
                quantity=qty,
                special_instructions=special_inst
            )
            session.add(oi)
        await session.commit()
        # Eager load items relationship
        await session.refresh(order, ['items'])
        return order


async def list_orders(limit: int = 50):
    async with AsyncSessionLocal() as session:
        q = await session.execute(
            select(Order)
            .options(selectinload(Order.items))
            .order_by(Order.created_at.desc())
            .limit(limit)
        )
        return q.scalars().all()


async def get_order(order_id: int):
    async with AsyncSessionLocal() as session:
        q = await session.execute(
            select(Order)
            .options(selectinload(Order.items))
            .where(Order.id == order_id)
        )
        return q.scalar_one_or_none()


async def create_payment(order_id: int, amount: float, transaction_id: str, payment_method: str = 'card'):
    async with AsyncSessionLocal() as session:
        # Check if order exists
        order_result = await session.execute(select(Order).where(Order.id == order_id))
        order = order_result.scalar_one_or_none()
        if not order:
            return None
        
        # Create payment
        payment = Payment(
            order_id=order_id,
            amount=amount,
            status='COMPLETED',
            transaction_id=transaction_id,
            payment_method=payment_method
        )
        session.add(payment)
        
        # Update order status to PAID
        order.status = 'PAID'
        
        await session.commit()
        await session.refresh(payment)
        return payment


async def seed_sample_data():
    async with AsyncSessionLocal() as session:
        q = await session.execute(select(Category))
        cats = q.scalars().all()
        if cats:
            return
        # create sample categories and menu
        pizza = Category(name='Pizza')
        drinks = Category(name='Drinks')
        starters = Category(name='Starters')
        mains = Category(name='Mains')
        desserts = Category(name='Desserts')
        session.add_all([pizza, drinks, starters, mains, desserts])
        await session.flush()
        
        # Add menu items with real image URLs
        items = [
            MenuItem(name='Margherita', description='Tomato, mozzarella, basil', price=8.5, category_id=pizza.id, image_url='https://images.unsplash.com/photo-1604068549290-dea0e4a305ca?w=400&h=300&fit=crop'),
            MenuItem(name='Pepperoni', description='Spicy salami pizza', price=9.5, category_id=pizza.id, image_url='https://images.unsplash.com/photo-1628840042765-356cda07f758?w=400&h=300&fit=crop'),
            MenuItem(name='Coke', description='Refreshing cola drink', price=2.5, category_id=drinks.id, image_url='https://images.unsplash.com/photo-1554866585-acbb73d1b0b0?w=400&h=300&fit=crop'),
            MenuItem(name='Caesar Salad', description='Crisp romaine with croutons', price=12.0, category_id=starters.id, image_url='https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400&h=300&fit=crop'),
            MenuItem(name='Grilled Salmon', description='Fresh Atlantic salmon', price=22.0, category_id=mains.id, image_url='https://images.unsplash.com/photo-1580822261290-991b38693d1b?w=400&h=300&fit=crop'),
            MenuItem(name='Pasta Carbonara', description='Classic Italian pasta', price=14.0, category_id=mains.id, image_url='https://images.unsplash.com/photo-1621996346565-e3dbc646d9a9?w=400&h=300&fit=crop'),
            MenuItem(name='Tiramisu', description='Italian dessert classic', price=7.5, category_id=desserts.id, image_url='https://images.unsplash.com/photo-1571115177098-24ec42ed204d?w=400&h=300&fit=crop'),
            MenuItem(name='Chocolate Cake', description='Rich chocolate layers', price=6.5, category_id=desserts.id, image_url='https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=400&h=300&fit=crop'),
        ]
        session.add_all(items)
        
        # create an admin user
        admin = User(username='admin', hashed_password=get_password_hash('password'), full_name='Admin')
        session.add(admin)
        await session.commit()


async def delete_all_menu_items():
    async with AsyncSessionLocal() as session:
        # delete order items first to avoid FK constraints
        await session.execute(delete(OrderItem))
        await session.execute(delete(MenuItem))
        await session.commit()
        return True
