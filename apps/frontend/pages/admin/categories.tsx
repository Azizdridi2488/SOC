import React, {useState, useEffect} from 'react'
import Navbar from '../../src/components/Navbar'
import api from '../../src/lib/api'
import { useToast } from '../../src/components/Toast'

export default function ManageCategories(){
  const [name, setName] = useState('')
  const [list, setList] = useState<any[]>([])
  const [loading, setLoading] = useState(false)

  useEffect(()=>{
    api.get('/api/categories').then(r=>setList(r.data)).catch(()=>{})
  }, [])

  const { push } = useToast()
  const submit = async()=>{
    if(!name.trim()){ alert('Name required'); return }
    setLoading(true)
    try{
      const res = await api.post('/api/categories', { name })
      setList(prev=>[...prev, res.data])
      setName('')
      // @ts-ignore
      push('Category created', 'success')
    }catch(e){
      // @ts-ignore
      push('Create failed (auth?)', 'error')
    }
    setLoading(false)
  }

  return (
    <div>
      <Navbar />
      <main className="p-8">
        <h2 className="text-xl font-semibold mb-3">Categories</h2>
        <div className="mb-4 flex gap-2">
          <input className="border p-2 rounded flex-1" placeholder="New category" value={name} onChange={e=>setName(e.target.value)} />
          <button className="px-4 py-2 bg-indigo-600 text-white rounded" onClick={submit} disabled={loading}>Create</button>
        </div>
        <ul className="space-y-2">
          {list.map(c=> <li key={c.id} className="p-3 bg-white rounded shadow">{c.name}</li>)}
        </ul>
      </main>
    </div>
  )
}
