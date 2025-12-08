import React from 'react'
import Navbar from '../src/components/Navbar'
import {useCart} from '../src/context/CartContext'
import Link from 'next/link'

export default function CartPage(){
  const {items, remove, total, clear} = useCart()
  return (
    <div>
      <Navbar />
      <main className="p-8">
        <h1 className="text-2xl font-bold">Cart</h1>
        <ul className="mt-4">
          {items.map(it => (
            <li key={it.id} className="flex justify-between border-b py-2">
              <div>
                <div className="font-semibold">{it.name}</div>
                <div className="text-sm text-gray-600">Qty: {it.qty}</div>
              </div>
              <div className="flex items-center gap-4">
                <div>${(it.price * it.qty).toFixed(2)}</div>
                <button onClick={()=>remove(it.id)} className="text-red-600">Remove</button>
              </div>
            </li>
          ))}
        </ul>
        <div className="mt-6">
          <div className="text-lg font-bold">Total: ${total().toFixed(2)}</div>
          <div className="mt-4">
            <Link href="/checkout"><button className="bg-green-600 text-white px-4 py-2 rounded">Checkout</button></Link>
            <button onClick={clear} className="ml-4 border px-3 py-2">Clear</button>
          </div>
        </div>
      </main>
    </div>
  )
}
