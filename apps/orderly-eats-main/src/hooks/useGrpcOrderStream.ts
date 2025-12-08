import { useEffect, useRef, useState, useCallback } from 'react';
import { grpcApi, OrderStatusResponse } from '@/lib/api/grpc';

export const useGrpcOrderStream = (orderId: number | null) => {
  const [status, setStatus] = useState<OrderStatusResponse | null>(null);
  const [isStreaming, setIsStreaming] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const cancelRef = useRef<(() => void) | null>(null);

  const startStream = useCallback(() => {
    if (!orderId) return;

    setIsStreaming(true);
    setError(null);

    cancelRef.current = grpcApi.streamOrderStatus(
      orderId,
      (statusUpdate) => {
        setStatus(statusUpdate);
      },
      (err) => {
        setError(err.message);
        setIsStreaming(false);
      },
      () => {
        setIsStreaming(false);
      }
    );
  }, [orderId]);

  const stopStream = useCallback(() => {
    if (cancelRef.current) {
      cancelRef.current();
      cancelRef.current = null;
    }
    setIsStreaming(false);
  }, []);

  useEffect(() => {
    startStream();
    return () => stopStream();
  }, [startStream, stopStream]);

  return { status, isStreaming, error, startStream, stopStream };
};
