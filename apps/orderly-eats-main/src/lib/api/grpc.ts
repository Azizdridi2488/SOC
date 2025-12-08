// gRPC-Web Client
// Note: In production, you need a gRPC-Web proxy (like Envoy) to translate gRPC-Web to gRPC
// This is a type-safe client structure that would work with grpc-web library

import { API_CONFIG } from './config';

// Types based on order.proto
export interface OrderStatusRequest {
  orderId: number;
}

export interface OrderStatusResponse {
  orderId: number;
  status: string;
  timestamp: string;
}

export interface KitchenUpdateRequest {
  orderId: number;
  status: string;
}

export interface KitchenUpdateResponse {
  success: boolean;
  message: string;
}

// Mock gRPC client for development
// In production, replace with actual grpc-web implementation
export const grpcApi = {
  // Server-streaming: Get real-time order status updates
  streamOrderStatus: (
    orderId: number,
    onMessage: (status: OrderStatusResponse) => void,
    onError: (error: Error) => void,
    onComplete: () => void
  ) => {
    // In production, this would use grpc-web streaming
    // For now, we'll simulate with a mock
    console.log(`[gRPC] Starting stream for order ${orderId}`);
    
    const statuses = ['received', 'preparing', 'cooking', 'plating', 'ready'];
    let currentIndex = 0;
    
    const interval = setInterval(() => {
      if (currentIndex < statuses.length) {
        onMessage({
          orderId,
          status: statuses[currentIndex],
          timestamp: new Date().toISOString(),
        });
        currentIndex++;
      } else {
        clearInterval(interval);
        onComplete();
      }
    }, 3000);

    // Return cancel function
    return () => {
      clearInterval(interval);
      console.log(`[gRPC] Stream cancelled for order ${orderId}`);
    };
  },

  // Unary: Send kitchen status update
  kitchenUpdate: async (request: KitchenUpdateRequest): Promise<KitchenUpdateResponse> => {
    console.log(`[gRPC] Kitchen update: Order ${request.orderId} -> ${request.status}`);
    
    // In production, this would call the actual gRPC endpoint
    // For now, return a mock response
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({
          success: true,
          message: `Order ${request.orderId} status updated to ${request.status}`,
        });
      }, 500);
    });
  },
};
