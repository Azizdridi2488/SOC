# Restaurant Ordering System (Microservices)

This repository contains a full-stack restaurant ordering system implemented as 4 microservices (REST, SOAP, GraphQL, gRPC) plus a Next.js frontend. Everything is containerized and can be started with Docker Compose.

Quick start

1. Ensure Docker Desktop is running.
2. From repository root run:

```powershell
docker compose up --build
```
 
If you see an error about Docker Engine or a missing pipe (on Windows), start Docker Desktop and retry. Example PowerShell commands:

```powershell
# Start Docker Desktop manually, then retry:
docker compose up --build

# If Docker Desktop is running but you still get an error, try restarting the service:
# (requires elevated prompt)
Restart-Service com.docker.service
```

Services
- REST (FastAPI): CRUD, JWT auth, PostgreSQL (port 8001 via nginx)
- SOAP (Spyne + Flask): Payment validation, WSDL (port 8002 via nginx)
- GraphQL (Strawberry + FastAPI): Analytics & order creation (port 8003 via nginx)
- gRPC (Python): Order status streaming (port 50051)
- **Orchestrator (FastAPI)**: Service orchestration, coordinates all services (port 8010 via nginx)
- Frontend (Next.js + TypeScript + Tailwind): UI (port 3000 via nginx)
- Postgres: Database
- nginx: Reverse proxy on port 80

Docs are in `/docs` and include OpenAPI, WSDL, GraphQL SDL, gRPC proto, and orchestration API.

See `docs/README.md` for details on each API and how to regenerate specs.
