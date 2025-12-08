FROM python:3.11-slim

WORKDIR /app

ENV PYTHONDONTWRITEBYTECODE=1
ENV PYTHONUNBUFFERED=1

# Required for grpc_tools and lxml (optional)
RUN apt-get update && apt-get install -y \
    build-essential \
    libxml2-dev libxslt1-dev \
    && rm -rf /var/lib/apt/lists/*

COPY requirements.txt .

RUN pip install --no-cache-dir -r requirements.txt

COPY . /app

# Compile proto file(s) *inside /app*
RUN python -m grpc_tools.protoc \
    -I./proto \
    --python_out=/app \
    --grpc_python_out=/app \
    ./proto/order.proto

RUN chmod +x /app/run_grpc.sh

EXPOSE 50051

CMD ["/app/run_grpc.sh"]
