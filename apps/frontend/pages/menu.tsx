import React, {useEffect, useState} from 'react'
import api from '../src/lib/api'
import MenuCard from '../src/components/MenuCard'
import Navbar from '../src/components/Navbar'

export default function Menu(){
  const [items, setItems] = useState<any[]>([])
  useEffect(()=>{
    api.get('/api/menu_items').then(r=>setItems(r.data)).catch(()=>{})
  }, [])
  return (
    <div>
      <Navbar />
      <main className="p-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {items.map(it => <MenuCard key={it.id} item={it} />)}
      </main>
    </div>
  )
}
