#!/bin/sh
set -e
# Generate gRPC python stubs at container start if they don't exist
if [ ! -f ./orders_pb2.py ] || [ ! -f ./orders_pb2_grpc.py ]; then
  echo "Generating gRPC stubs..."
  python -m grpc_tools.protoc -I./proto --python_out=. --grpc_python_out=. ./proto/order.proto
fi

exec python server.py
