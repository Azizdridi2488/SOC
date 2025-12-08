import asyncio
import time
from concurrent import futures
import grpc
import order_pb2 as orders_pb2
import order_pb2_grpc as orders_pb2_grpc
from google.protobuf.timestamp_pb2 import Timestamp

# In-memory map of order statuses
ORDER_STATUS = {}

class OrderServiceServicer(orders_pb2_grpc.OrderServiceServicer):
    async def StreamOrderStatus(self, request, context):
        order_id = request.order_id
        # Stream some updates
        statuses = ['RECEIVED', 'PREPARING', 'READY', 'DELIVERED']
        for s in statuses:
            ts = int(time.time())
            msg = orders_pb2.OrderStatus(order_id=order_id, status=s, timestamp=ts)
            yield msg
            await asyncio.sleep(2)

    async def KitchenUpdate(self, request, context):
        ORDER_STATUS[request.order_id] = request.status
        return orders_pb2.KitchenUpdateResponse(ok=True)

async def serve():
    server = grpc.aio.server()
    orders_pb2_grpc.add_OrderServiceServicer_to_server(OrderServiceServicer(), server)
    server.add_insecure_port('[::]:50051')
    await server.start()
    await server.wait_for_termination()

if __name__ == '__main__':
    asyncio.run(serve())
