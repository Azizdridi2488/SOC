// Placeholder gRPC-web helper. Frontend requires a gRPC-web proxy to talk to the Python gRPC server.
// This file provides a minimal client interface that will call a configured proxy endpoint
// which should translate gRPC streams to Server-Sent Events (SSE) or WebSocket JSON for the browser.

export async function sendKitchenUpdate(orderId: number, status: string){
  // The REST stack for demo exposes no direct gRPC-web proxy by default.
  // We implement a small REST endpoint convention: POST /grpc/kitchen_update
  const base = (typeof window !== 'undefined' && process.env.NEXT_PUBLIC_API_URL) ? process.env.NEXT_PUBLIC_API_URL.replace(/\/+$/,'') : ''
  const url = `${base}/grpc/kitchen_update`
  const resp = await fetch(url, { method: 'POST', headers: {'Content-Type':'application/json'}, body: JSON.stringify({order_id: orderId, status}) })
  return resp.ok ? await resp.json() : null
}

export default { sendKitchenUpdate }
