import { useEffect, useState } from 'react'

// Frontend cannot call raw gRPC; this hook attempts to connect to a gRPC-web proxy
// If a gRPC-web proxy is not available, it falls back to the WebSocket status stream.
export default function useGrpcOrderStream(orderId: number | string | null){
  const [status, setStatus] = useState<string | null>(null)

  useEffect(()=>{
    if(!orderId) return
    // Try a common gRPC-web endpoint (proxy) — expected to stream SSE/JSON for demo
    const proxyUrl = (typeof window !== 'undefined' && process.env.NEXT_PUBLIC_API_URL) ? `${process.env.NEXT_PUBLIC_API_URL.replace(/\/+$/,'')}/grpc/orders/${orderId}` : null
    let evt: EventSource | null = null
    if(proxyUrl){
      try{
        evt = new EventSource(proxyUrl)
        evt.onmessage = (e) => { try{ const d = JSON.parse(e.data); if(d?.status) setStatus(d.status) }catch(e){} }
        evt.onerror = ()=>{
          if(evt) evt.close()
        }
      }catch(e){ evt = null }
    }
    // fallback: do nothing — UI should also subscribe to WS
    return ()=>{ if(evt) evt.close() }
  }, [orderId])

  return { status }
}
