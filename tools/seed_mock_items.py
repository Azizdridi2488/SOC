#!/usr/bin/env python3
"""Seed mock menu items into the REST API.

This script:
- Fetches a JWT token using the seeded admin user (admin/password).
- Ensures categories for ids 1,2,3 exist (Starters, Mains, Desserts).
- Posts each mock item to POST /api/menu_items using the mapped category ids.

Run: python tools/seed_mock_items.py
"""
import requests
import sys

API_BASE = "http://localhost:8001/api"

mock_items = [
    { 'id': 1, 'name': 'Wagyu Ribeye', 'description': 'Premium A5 Japanese Wagyu ribeye, perfectly seared with truffle butter and seasonal vegetables', 'price': 89, 'category_id': 2, 'available': True, 'image_url': 'https://images.unsplash.com/photo-1546833998-877b37c2e5c6?w=400' },
    { 'id': 2, 'name': 'Truffle Risotto', 'description': 'Creamy Arborio rice with black truffle, aged Parmesan, and fresh herbs', 'price': 42, 'category_id': 2, 'available': True, 'image_url': 'https://images.unsplash.com/photo-1476124369491-e7addf5db371?w=400' },
    { 'id': 3, 'name': 'Lobster Tail', 'description': 'Fresh Maine lobster tail with drawn butter, roasted garlic, and lemon', 'price': 68, 'category_id': 2, 'available': True, 'image_url': 'https://images.unsplash.com/photo-1553247407-23251ce81f59?w=400' },
    { 'id': 4, 'name': 'Caesar Salad', 'description': 'Crisp romaine, house-made croutons, shaved Parmesan, and classic Caesar dressing', 'price': 18, 'category_id': 1, 'available': True, 'image_url': 'https://images.unsplash.com/photo-1550304943-4f24f54ddde9?w=400' },
    { 'id': 5, 'name': 'Crème Brûlée', 'description': 'Classic vanilla bean custard with a caramelized sugar crust', 'price': 14, 'category_id': 3, 'available': True, 'image_url': 'https://images.unsplash.com/photo-1470124182917-cc6e71b22ecc?w=400' },
    { 'id': 6, 'name': 'Tuna Tartare', 'description': 'Fresh ahi tuna with avocado, sesame, and ponzu sauce', 'price': 24, 'category_id': 1, 'available': True, 'image_url': 'https://images.unsplash.com/photo-1534604973900-c43ab4c2e0ab?w=400' },
    { 'id': 7, 'name': 'Duck Confit', 'description': 'Slow-cooked duck leg with orange glaze and roasted root vegetables', 'price': 48, 'category_id': 2, 'available': False, 'image_url': 'https://images.unsplash.com/photo-1432139509613-5c4255815697?w=400' },
    { 'id': 8, 'name': 'Chocolate Fondant', 'description': 'Warm chocolate cake with molten center, served with vanilla ice cream', 'price': 16, 'category_id': 3, 'available': True, 'image_url': 'https://images.unsplash.com/photo-1606313564200-e75d5e30476c?w=400' },
]

# Map the integer category_id in the mock to friendly names we'll create/check for
category_name_map = {
    1: 'Starters',
    2: 'Mains',
    3: 'Desserts',
}


def get_token():
    resp = requests.post(f"{API_BASE}/token", data={'username':'admin','password':'password'})
    if resp.status_code != 200:
        print('Failed to obtain token:', resp.status_code, resp.text)
        sys.exit(1)
    return resp.json()['access_token']


def get_categories():
    resp = requests.get(f"{API_BASE}/categories")
    if resp.status_code != 200:
        print('Failed to list categories:', resp.status_code, resp.text)
        return []
    return resp.json()


def ensure_category(name, token):
    cats = get_categories()
    for c in cats:
        if c.get('name').lower() == name.lower():
            return c['id']
    # create
    headers = {'Authorization': f'Bearer {token}', 'Content-Type': 'application/json'}
    resp = requests.post(f"{API_BASE}/categories", json={'name': name}, headers=headers)
    if resp.status_code not in (200,201):
        print('Failed to create category', name, resp.status_code, resp.text)
        sys.exit(1)
    return resp.json()['id']


def create_menu_item(item, token, category_id=None):
    payload = {
        'name': item['name'],
        'description': item.get('description') or '',
        'price': float(item.get('price') or 0),
    }
    if category_id:
        payload['category_id'] = category_id
    if item.get('image_url'):
        payload['image_url'] = item['image_url']
    headers = {'Authorization': f'Bearer {token}', 'Content-Type': 'application/json'}
    resp = requests.post(f"{API_BASE}/menu_items", json=payload, headers=headers)
    return resp


def main():
    token = get_token()
    # ensure categories exist
    created_cat_map = {}
    for k, name in category_name_map.items():
        cid = ensure_category(name, token)
        created_cat_map[k] = cid
        print(f'Mapped mock category {k} -> id {cid} ({name})')

    # create items
    for it in mock_items:
        mapped_cat = created_cat_map.get(it.get('category_id'))
        resp = create_menu_item(it, token, category_id=mapped_cat)
        if resp.status_code in (200,201):
            print('Created item:', it['name'], '->', resp.json())
        else:
            print('Failed item:', it['name'], resp.status_code, resp.text)


if __name__ == '__main__':
    main()
