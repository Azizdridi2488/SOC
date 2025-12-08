import Link from 'next/link'
import React from 'react'
import {useCart} from '../context/CartContext'
import { getUser, clearToken, clearUser } from '../lib/auth'
import { useRouter } from 'next/router'

export default function Navbar(){
  const {items} = useCart()
  const count = items.reduce((s,i)=>s+i.qty,0)
  const user = typeof window !== 'undefined' ? getUser() : null
  const router = useRouter()
  const logout = ()=>{ clearToken(); clearUser(); router.push('/login') }
  return (
    <nav className="bg-white shadow p-4 flex justify-between">
      <div className="font-bold text-xl">Restaurant</div>
      <div className="flex gap-4 items-center">
        <Link href="/menu">Menu</Link>
        <Link href="/analytics">Analytics</Link>
        <Link href="/cart">Cart ({count})</Link>
        {user ? (
          <>
            <Link href="/admin">Admin</Link>
            <button onClick={logout} className="text-sm">Logout ({user})</button>
          </>
        ) : (
          <Link href="/login">Login</Link>
        )}
      </div>
    </nav>
  )
}
