import { useEffect, useRef, useState } from 'react'

export default function useOrderStatusWs(orderId: number | string | null){
  const [status, setStatus] = useState<string | null>(null)
  const wsRef = useRef<WebSocket | null>(null)

  useEffect(()=>{
    if(!orderId) return
    const urlBase = (typeof window !== 'undefined' && process.env.NEXT_PUBLIC_API_URL) ? process.env.NEXT_PUBLIC_API_URL.replace(/\/+$/,'') : ''
    const wsUrl = `${urlBase.replace(/^http/, 'ws')}/api/ws/orders/${orderId}`
    try{
      wsRef.current = new WebSocket(wsUrl)
      wsRef.current.onmessage = (e) => {
        try{ const d = JSON.parse(e.data); if(d?.status) setStatus(d.status) }catch(e){}
      }
      wsRef.current.onclose = ()=>{}
    }catch(e){ console.warn('WS connect failed', e) }
    return ()=>{ if(wsRef.current) wsRef.current.close() }
  }, [orderId])

  return { status }
}
