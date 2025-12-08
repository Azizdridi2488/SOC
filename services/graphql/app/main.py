import os
import strawberry
from typing import List
from fastapi import FastAPI
from strawberry.asgi import GraphQL
from pathlib import Path
# 1. Import CORSMiddleware
from fastapi.middleware.cors import CORSMiddleware
# Minimal in-memory data for analytics demo
MENU = [
    {'id': 1, 'name': 'Margherita', 'description': 'Classic', 'price': 8.5, 'salesCount': 2, 'imageUrl': 'https://images.unsplash.com/photo-1574071318508-1cdbab80d002?w=400'},
    {'id': 2, 'name': 'Pepperoni', 'description': 'Spicy', 'price': 9.5, 'salesCount': 5, 'imageUrl': 'https://images.unsplash.com/photo-1628840042765-356cda07504e?w=400'},
]
SALES = [{'item_id': 2, 'qty': 5}, {'item_id': 1, 'qty': 2}]

@strawberry.type
class MenuItem:
    id: int
    name: str
    description: str
    price: float
    salesCount: int
    imageUrl: str 

@strawberry.type
class Query:
    @strawberry.field
    def searchMenu(self, term: str) -> List[MenuItem]:
        return [MenuItem(**m) for m in MENU if term.lower() in m['name'].lower()]

    @strawberry.field
    def topSellingItems(self, limit: int = 10) -> List[MenuItem]:
        top_ids = [s['item_id'] for s in SALES][:limit]
        return [MenuItem(**m) for m in MENU if m['id'] in top_ids]

    @strawberry.field
    def dailyRevenue(self, date: str) -> float:
        # Dummy: sum of SALES * price
        total = 0.0
        for s in SALES:
            m = next((x for x in MENU if x['id'] == s['item_id']), None)
            if m:
                total += m['price'] * s['qty']
        return total

@strawberry.type
class Mutation:
    @strawberry.mutation
    def createOrder(self, userId: int, items: List[int]) -> str:
        # In production this would call REST to create order; here we return fake id
        return 'order-' + str(os.urandom(4).hex())

schema = strawberry.Schema(query=Query, mutation=Mutation)

app = FastAPI()

# 2. Add the Middleware configuration
origins = [
    "http://localhost:3000", # Allow your React app
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"], # Allow all methods (GET, POST, OPTIONS)
    allow_headers=["*"], # Allow all headers
)

graphql_app = GraphQL(schema)
app.mount('/graphql', graphql_app)
# Export SDL to docs/schema.graphql on startup
@app.on_event('startup')
async def export_sdl():
    s = schema.as_str()
    p = Path('/app/docs')
    p.mkdir(parents=True, exist_ok=True)
    (p / 'schema.graphql').write_text(s)
