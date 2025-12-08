import React, {useEffect, useState} from 'react'
import Navbar from '../../src/components/Navbar'
import api from '../../src/lib/api'
import { useToast } from '../../src/components/Toast'

export default function ManageItems(){
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [price, setPrice] = useState('0')
  const [categoryId, setCategoryId] = useState<number | null>(null)
  const [categories, setCategories] = useState<any[]>([])
  const [items, setItems] = useState<any[]>([])

  useEffect(()=>{
    api.get('/api/categories').then(r=>setCategories(r.data)).catch(()=>{})
    api.get('/api/menu_items').then(r=>setItems(r.data)).catch(()=>{})
  }, [])

  const { push } = useToast()
  const submit = async()=>{
    if(!name.trim()){ push('Name is required','error'); return }
    if(!categoryId){ push('Select a category','error'); return }
    try{
      const res = await api.post('/api/menu_items', { name, description, price: parseFloat(price), category_id: categoryId })
      setItems(prev=>[...prev, res.data])
      setName(''); setDescription(''); setPrice('0'); setCategoryId(null)
      push('Item created','success')
    }catch(e){ push('Create failed (auth required)','error') }
  }

  return (
    <div>
      <Navbar />
      <main className="p-8">
        <h2 className="text-xl font-semibold mb-3">Menu Items</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
          <div className="p-4 bg-white rounded shadow">
            <input className="w-full border p-2 mb-2" placeholder="Name" value={name} onChange={e=>setName(e.target.value)} />
            <textarea className="w-full border p-2 mb-2" placeholder="Description" value={description} onChange={e=>setDescription(e.target.value)} />
            <input className="w-full border p-2 mb-2" placeholder="Price" value={price} onChange={e=>setPrice(e.target.value)} />
            <select className="w-full border p-2 mb-2" value={categoryId ?? ''} onChange={e=>setCategoryId(e.target.value?parseInt(e.target.value):null)}>
              <option value="">Select category</option>
              {categories.map(c=> <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
            <button className="px-4 py-2 bg-indigo-600 text-white rounded" onClick={submit}>Create Item</button>
          </div>
          <div>
            <h3 className="font-semibold mb-2">Existing items</h3>
            <ul className="space-y-2">
              {items.map(it=> <li key={it.id} className="p-3 bg-white rounded shadow flex justify-between"><div>{it.name}</div><div>${it.price}</div></li>)}
            </ul>
          </div>
        </div>
      </main>
    </div>
  )
}
