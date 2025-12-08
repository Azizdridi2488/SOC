import React, {useEffect, useState} from 'react'
import {useRouter} from 'next/router'
import Navbar from '../../src/components/Navbar'

export default function OrderTrack(){
  const router = useRouter()
  const {id} = router.query
  const [updates, setUpdates] = useState<any[]>([])
  useEffect(()=>{
    if(!id) return
    const ws = new WebSocket(`${typeof window!=='undefined' && window.location.protocol.startsWith('https')? 'wss':'ws'}://${window.location.host}/api/ws/orders/${id}`)
    ws.onmessage = (ev)=>{
      try{ const d = JSON.parse(ev.data); setUpdates(prev=>[...prev,d]) }catch(e){}
    }
    return ()=> ws.close()
  }, [id])
  return (
    <div>
      <Navbar />
      <main className="p-8">
        <h1 className="text-2xl">Order {id}</h1>
        <ul className="mt-4">
          {updates.map((u,i)=>(<li key={i} className="py-2 border-b">{u.status} <span className="text-sm text-gray-500">({u.order_id})</span></li>))}
        </ul>
      </main>
    </div>
  )
}
