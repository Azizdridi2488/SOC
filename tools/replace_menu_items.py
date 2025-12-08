#!/usr/bin/env python3
"""Replace all menu items via the REST API with the user's mock items.

This script:
- Authenticates as admin (admin/password)
- Ensures categories exist (Starters, Mains, Desserts) and maps mock category IDs 1/2/3 to real IDs
- Calls POST /api/menu_items/replace with the mapped items (includes image_url)

Run: python tools/replace_menu_items.py
"""
import requests
import sys

API_BASE = "http://localhost:8001/api"

mock_items = [
    { 'name': 'Wagyu Ribeye', 'description': 'Premium A5 Japanese Wagyu ribeye, perfectly seared with truffle butter and seasonal vegetables', 'price': 89, 'category_id': 2, 'available': True, 'image_url': 'https://images.unsplash.com/photo-1546833998-877b37c2e5c6?w=400' },
    { 'name': 'Truffle Risotto', 'description': 'Creamy Arborio rice with black truffle, aged Parmesan, and fresh herbs', 'price': 42, 'category_id': 2, 'available': True, 'image_url': 'https://images.unsplash.com/photo-1476124369491-e7addf5db371?w=400' },
    { 'name': 'Lobster Tail', 'description': 'Fresh Maine lobster tail with drawn butter, roasted garlic, and lemon', 'price': 68, 'category_id': 2, 'available': True, 'image_url': 'https://images.unsplash.com/photo-1553247407-23251ce81f59?w=400' },
    { 'name': 'Caesar Salad', 'description': 'Crisp romaine, house-made croutons, shaved Parmesan, and classic Caesar dressing', 'price': 18, 'category_id': 1, 'available': True, 'image_url': 'https://images.unsplash.com/photo-1550304943-4f24f54ddde9?w=400' },
    { 'name': 'Crème Brûlée', 'description': 'Classic vanilla bean custard with a caramelized sugar crust', 'price': 14, 'category_id': 3, 'available': True, 'image_url': 'https://images.unsplash.com/photo-1470124182917-cc6e71b22ecc?w=400' },
    { 'name': 'Tuna Tartare', 'description': 'Fresh ahi tuna with avocado, sesame, and ponzu sauce', 'price': 24, 'category_id': 1, 'available': True, 'image_url': 'https://images.unsplash.com/photo-1534604973900-c43ab4c2e0ab?w=400' },
    { 'name': 'Duck Confit', 'description': 'Slow-cooked duck leg with orange glaze and roasted root vegetables', 'price': 48, 'category_id': 2, 'available': False, 'image_url': 'https://images.unsplash.com/photo-1432139509613-5c4255815697?w=400' },
    { 'name': 'Chocolate Fondant', 'description': 'Warm chocolate cake with molten center, served with vanilla ice cream', 'price': 16, 'category_id': 3, 'available': True, 'image_url': 'https://images.unsplash.com/photo-1606313564200-e75d5e30476c?w=400' },
]

category_name_map = {1: 'Starters', 2: 'Mains', 3: 'Desserts'}


def get_token():
    resp = requests.post(f"{API_BASE}/token", data={'username':'admin','password':'password'})
    if resp.status_code != 200:
        print('Failed to get token', resp.status_code, resp.text)
        sys.exit(1)
    return resp.json()['access_token']


def ensure_categories(token):
    headers = {'Authorization': f'Bearer {token}'}
    resp = requests.get(f"{API_BASE}/categories")
    if resp.status_code != 200:
        print('Failed to list categories', resp.status_code, resp.text)
        sys.exit(1)
    existing = resp.json()
    name_to_id = {c['name'].lower(): c['id'] for c in existing}
    mapped = {}
    for k, name in category_name_map.items():
        if name.lower() in name_to_id:
            mapped[k] = name_to_id[name.lower()]
            continue
        # create
        resp2 = requests.post(f"{API_BASE}/categories", json={'name': name}, headers=headers)
        if resp2.status_code not in (200,201):
            print('Failed to create category', name, resp2.status_code, resp2.text)
            sys.exit(1)
        mapped[k] = resp2.json()['id']
    return mapped


def replace_items(token, mapped_items):
    headers = {'Authorization': f'Bearer {token}', 'Content-Type': 'application/json'}
    resp = requests.post(f"{API_BASE}/menu_items/replace", json=mapped_items, headers=headers)
    if resp.status_code not in (200,201):
        print('Replace failed', resp.status_code, resp.text)
        sys.exit(1)
    print('Replaced items, created:', resp.json())


def main():
    token = get_token()
    mapped_cats = ensure_categories(token)
    # map mock items to expected MenuItemCreate payloads
    payload = []
    for it in mock_items:
        payload.append({
            'name': it['name'],
            'description': it.get('description',''),
            'price': float(it.get('price',0)),
            'category_id': mapped_cats.get(it.get('category_id')),
            'image_url': it.get('image_url')
        })
    replace_items(token, payload)


if __name__ == '__main__':
    main()
