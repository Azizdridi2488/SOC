FROM python:3.11-slim

WORKDIR /app

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY app/ ./app/

# Generate gRPC stubs from proto (if proto is available)
# RUN python -m grpc_tools.protoc -I./proto --python_out=./app --grpc_python_out=./app ./proto/*.proto

CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]
