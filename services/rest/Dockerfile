FROM python:3.11-slim
WORKDIR /app

ENV PYTHONDONTWRITEBYTECODE=1
ENV PYTHONUNBUFFERED=1

RUN apt-get update \
    && apt-get install -y build-essential libpq-dev gcc \
    && rm -rf /var/lib/apt/lists/*

COPY services/rest/requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY services/rest /app

# Copy proto file and generate gRPC stubs
COPY services/grpc/proto/order.proto /app/proto/
RUN python -m grpc_tools.protoc \
    -I/app/proto \
    --python_out=/app/proto \
    --grpc_python_out=/app/proto \
    /app/proto/order.proto && \
    touch /app/proto/__init__.py && \
    sed -i 's/^import order_pb2/from . import order_pb2/' /app/proto/order_pb2_grpc.py

EXPOSE 8000
CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]
