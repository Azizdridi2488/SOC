import { useEffect, useRef, useState, useCallback } from 'react';
import { API_CONFIG } from '@/lib/api/config';

export interface OrderStatusUpdate {
  orderId: number;
  status: string;
  timestamp: string;
}

export const useOrderStatusWs = (orderId: number | null) => {
  const [status, setStatus] = useState<OrderStatusUpdate | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const wsRef = useRef<WebSocket | null>(null);

  const connect = useCallback(() => {
    if (!orderId) return;

    const wsUrl = `${API_CONFIG.WS_BASE_URL}/orders/${orderId}`;
    console.log(`[WebSocket] Connecting to ${wsUrl}`);

    const ws = new WebSocket(wsUrl);
    wsRef.current = ws;

    ws.onopen = () => {
      console.log('[WebSocket] Connected');
      setIsConnected(true);
      setError(null);
    };

    ws.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data) as OrderStatusUpdate;
        console.log('[WebSocket] Status update:', data);
        setStatus(data);
      } catch (e) {
        console.error('[WebSocket] Failed to parse message:', e);
      }
    };

    ws.onerror = (event) => {
      console.error('[WebSocket] Error:', event);
      setError('Connection error');
    };

    ws.onclose = () => {
      console.log('[WebSocket] Disconnected');
      setIsConnected(false);
    };
  }, [orderId]);

  const disconnect = useCallback(() => {
    if (wsRef.current) {
      wsRef.current.close();
      wsRef.current = null;
    }
  }, []);

  useEffect(() => {
    connect();
    return () => disconnect();
  }, [connect, disconnect]);

  return { status, isConnected, error, reconnect: connect };
};
