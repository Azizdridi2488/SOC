import React, {useEffect, useState} from 'react'
import Navbar from '../src/components/Navbar'
import {gqlClient, TOP_SELLING} from '../src/lib/api'

export default function Analytics(){
  const [items, setItems] = useState<any[]>([])
  useEffect(()=>{
    gqlClient.request(TOP_SELLING, {limit:10}).then((r:any)=>setItems(r.topSellingItems)).catch(()=>{})
  }, [])
  return (
    <div>
      <Navbar />
      <main className="p-8">
        <h1 className="text-2xl">Analytics</h1>
        <section className="mt-4">
          <h2 className="font-semibold">Top Selling</h2>
          <ul>
            {items.map((it:any)=>(<li key={it.id}>{it.name} — ${it.price}</li>))}
          </ul>
        </section>
      </main>
    </div>
  )
}
