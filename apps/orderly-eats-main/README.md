# Orderly Eats - Frontend

The modern web client for the **Restaurant Ordering System**, built as part of the Service-Oriented Computing (SOC) project.

## Project Overview

This application serves as the user interface for ordering food, tracking status, and managing payments. It interacts with the backend microservices (REST, SOAP, GraphQL, gRPC) via a unified API Gateway.

## Features

*   **Interactive Menu**: Browse items with rich visuals and filtering (powered by GraphQL).
*   **Order Management**: Place orders and track their lifecycle from kitchen to delivery.
*   **Real-time Updates**: Receive live order status changes (simulated gRPC streaming via WebSockets).
*   **Secure Payments**: Validate and process payments (integrated with SOAP service).
*   **Responsive Design**: Optimized for mobile and desktop screens.

## Technology Stack

This project is built with:

*   **Build Tool**: [Vite](https://vitejs.dev/)
*   **Framework**: [React](https://react.dev/)
*   **Language**: [TypeScript](https://www.typescriptlang.org/)
*   **Styling**: [Tailwind CSS](https://tailwindcss.com/)
*   **UI Components**: [shadcn/ui](https://ui.shadcn.com/)
*   **State Management**: Zustand / React Query

## Getting Started

### Prerequisites

*   Node.js (v18+)
*   npm or bun

### Installation

1.  Navigate to the project directory:
    ```bash
    cd apps/orderly-eats-main
    ```

2.  Install dependencies:
    ```bash
    npm install
    ```

### Development

Start the development server:

```bash
npm run dev
```

The application will be available at `http://localhost:3000`.

## Deployment

To build the application for production:

```bash
npm run build
```
