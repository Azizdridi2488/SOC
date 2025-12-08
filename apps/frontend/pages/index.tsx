import React from 'react'
import Link from 'next/link'

export default function Home(){
  return (
    <main className="p-8">
      <h1 className="text-3xl font-bold">Restaurant</h1>
      <p className="mt-4">Welcome to the demo restaurant ordering system.</p>
      <nav className="mt-6">
        <ul>
          <li><Link href="/menu">Menu</Link></li>
          <li><Link href="/checkout">Checkout</Link></li>
          <li><Link href="/analytics">Analytics</Link></li>
        </ul>
      </nav>
    </main>
  )
}
