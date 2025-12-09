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
        
        # 1. Create Categories
        pizza = Category(name='Artisan Pizza')
        bowls = Category(name='Signature Bowls')
        starters = Category(name='Small Plates')
        mains = Category(name='Chef\'s Specials')
        desserts = Category(name='Desserts')
        drinks = Category(name='Craft Beverages')
        
        session.add_all([pizza, bowls, starters, mains, desserts, drinks])
        await session.flush()
        
        # 2. Realistic Menu Items
        items = [
            # Starters
            MenuItem(
                name='Truffle Arancini', 
                description='Crispy risotto balls infused with black truffle oil, served with garlic aioli.', 
                price=14.0, 
                category_id=starters.id, 
                image_url='https://images.unsplash.com/photo-1541529086526-db283c563270?w=600&q=80'
            ),
            MenuItem(
                name='Burrata & Heirloom', 
                description='Fresh burrata cheese, heirloom tomatoes, basil pesto, and balsamic glaze.', 
                price=18.5, 
                category_id=starters.id, 
                image_url='https://images.unsplash.com/photo-1623855244697-5253b5af7719?w=600&q=80'
            ),
            MenuItem(
                name='Wagyu Beef Sliders', 
                description='Trio of mini wagyu burgers with caramelized onions and brioche buns.', 
                price=22.0, 
                category_id=starters.id, 
                image_url='https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=600&q=80'
            ),

            # Artisan Pizza
            MenuItem(
                name='Prosciutto di Parma', 
                description='San Marzano tomato base, mozzarella di bufala, prosciutto, arugula, and parmesan shavings.', 
                price=24.0, 
                category_id=pizza.id, 
                image_url='https://images.unsplash.com/photo-1559183533-0d2ccb30a605?w=600&q=80'
            ),
            MenuItem(
                name='Truffle Mushroom', 
                description='White base, roasted wild mushrooms, truffle oil, mozzarella, and thyme.', 
                price=21.0, 
                category_id=pizza.id, 
                image_url='https://images.unsplash.com/photo-1513104890138-7c749659a591?w=600&q=80'
            ),
            MenuItem(
                name='Spicy Calabrese', 
                description='Spicy salami, red chili, roasted peppers, and mozzarella.', 
                price=22.5, 
                category_id=pizza.id, 
                image_url='https://images.unsplash.com/photo-1628840042765-356cda07f758?w=600&q=80'
            ),

            # Bowls
            MenuItem(
                name='Poke Bowl Supreme', 
                description='Fresh ahi tuna, avocado, mango, edamame, and sesame dressing over sushi rice.', 
                price=26.0, 
                category_id=bowls.id, 
                image_url='https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=600&q=80'
            ),
            MenuItem(
                name='Buddha Bowl', 
                description='Quinoa, roasted sweet potato, kale, chickpeas, avocado, and tahini dressing.', 
                price=19.5, 
                category_id=bowls.id, 
                image_url='https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=600&q=80'
            ),

            # Mains
            MenuItem(
                name='Pan-Seared Scallops', 
                description='Jumbo scallops, cauliflower purée, crispy pancetta, and herb oil.', 
                price=34.0, 
                category_id=mains.id, 
                image_url='https://images.unsplash.com/photo-1599084993091-1cb5c0721cc6?w=600&q=80'
            ),
            MenuItem(
                name='Sous Vide Steak', 
                description='Tender filet mignon, fondant potatoes, asparagus, and red wine reduction.', 
                price=45.0, 
                category_id=mains.id, 
                image_url='https://images.unsplash.com/photo-1600891964092-4316c288032e?w=600&q=80'
            ),
             MenuItem(
                name='Lobster Ravioli', 
                description='Handmade ravioli stuffed with lobster, served in a creamy saffron bisque.', 
                price=38.0, 
                category_id=mains.id, 
                image_url='https://images.unsplash.com/photo-1551183053-bf91a1d81141?w=600&q=80'
            ),

            # Desserts
            MenuItem(
                name='Dark Chocolate Fondant', 
                description='Molten chocolate center served with vanilla bean ice cream.', 
                price=12.0, 
                category_id=desserts.id, 
                image_url='https://images.unsplash.com/photo-1606313564200-e75d5e30476d?w=600&q=80'
            ),
            MenuItem(
                name='Lemon Basil Tart', 
                description='Zesty lemon curd tart with a hint of basil and torched meringue.', 
                price=11.0, 
                category_id=desserts.id, 
                image_url='https://images.unsplash.com/photo-1519915028121-7d3463d20b13?w=600&q=80'
            ),

            # Drinks
            MenuItem(
                name='Smoked Old Fashioned', 
                description='Bourbon, maple syrup, angostura bitters, smoked with oak chips.', 
                price=16.0, 
                category_id=drinks.id, 
                image_url='https://images.unsplash.com/photo-1595981267035-7b04ca84a82d?w=600&q=80'
            ),
            MenuItem(
                name='Berry Mojito', 
                description='Fresh mint, mixed berries, lime juice, rum, and soda water.', 
                price=14.0, 
                category_id=drinks.id, 
                image_url='https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?w=600&q=80'
            ),
        ]
        session.add_all(items)
        
        # create an admin user
        admin = User(username='admin', hashed_password=get_password_hash('password'), full_name='System Admin')
        session.add(admin)
        await session.commit()


async def delete_all_menu_items():
    async with AsyncSessionLocal() as session:
        # delete order items first to avoid FK constraints
        await session.execute(delete(OrderItem))
        await session.execute(delete(MenuItem))
        await session.commit()
        return True
