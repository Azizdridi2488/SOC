import React, {useState} from 'react'
import {useRouter} from 'next/router'
import Navbar from '../src/components/Navbar'
import { saveToken, saveUser } from '../src/lib/auth'

export default function Login(){
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const router = useRouter()

  const submit = async ()=>{
    setError(null)
    try{
      const body = new URLSearchParams({ username, password })
      const resp = await fetch((process.env.NEXT_PUBLIC_API_URL || '') + '/api/token', { method: 'POST', body, headers: {'Content-Type':'application/x-www-form-urlencoded'} })
      if(!resp.ok) throw new Error('Auth failed')
      const data = await resp.json()
      if(data?.access_token){ saveToken(data.access_token); saveUser(username); router.push('/admin') }
      else throw new Error('No token returned')
    }catch(e:any){ setError(e.message || 'Login failed') }
  }

  return (
    <div>
      <Navbar />
      <main className="p-8 max-w-md mx-auto">
        <h1 className="text-2xl font-semibold mb-4">Sign in</h1>
        <div className="mb-2">
          <label className="block">Username</label>
          <input value={username} onChange={e=>setUsername(e.target.value)} className="w-full border p-2 rounded" />
        </div>
        <div className="mb-4">
          <label className="block">Password</label>
          <input type="password" value={password} onChange={e=>setPassword(e.target.value)} className="w-full border p-2 rounded" />
        </div>
        <div>
          <button className="px-4 py-2 bg-indigo-600 text-white rounded" onClick={submit}>Sign in</button>
        </div>
        {error && <div className="mt-4 text-red-600">{error}</div>}
      </main>
    </div>
  )
}
