import React from 'react'
import Link from 'next/link'
import Navbar from '../../src/components/Navbar'

export default function AdminHome(){
  return (
    <div>
      <Navbar />
      <main className="p-8">
        <h1 className="text-2xl font-bold mb-4">Admin Dashboard</h1>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Link href="/admin/categories" className="p-4 bg-white rounded shadow">Manage Categories</Link>
          <Link href="/admin/items" className="p-4 bg-white rounded shadow">Manage Menu Items</Link>
        </div>
      </main>
    </div>
  )
}
