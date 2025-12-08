import React, {useState} from 'react'
import Navbar from '../src/components/Navbar'
import api from '../src/lib/api'
import {useCart} from '../src/context/CartContext'
import {useRouter} from 'next/router'
import { validatePayment } from '../src/lib/soap'
import { saveToken } from '../src/lib/auth'
import { useToast } from '../src/components/Toast'

export default function Checkout(){
  const {items, total, clear} = useCart()
  const [card, setCard] = useState('4111111111111111')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const router = useRouter()

  const pay = async ()=>{
    setLoading(true)
    setError(null)
    try{
      // First validate via SOAP helper (tries JSON then SOAP XML)
      const validate = await validatePayment(card, total())
      if(!validate || !validate.valid){
        throw new Error('Payment validation failed')
      }
      // Forward to REST payments endpoint with transaction id
      const resp = await api.post('/api/payments', { card_number: card, amount: total(), transaction_id: validate.transaction_id })
      const data = resp.data
      // Create order via REST
      const orderResp = await api.post('/api/orders', {user_id: 1, items: items.map(i=>({menu_item_id:i.id, quantity:i.qty}))})
      clear()
      const { push } = useToast()
      push('Payment and order placed','success')
      // redirect to order tracking page
      const order = orderResp.data
      router.push(`/order/${order.id}`)
    }catch(e:any){
      setError(e?.response?.data?.detail || e.message)
    }finally{setLoading(false)}
  }

  return (
    <div>
      <Navbar />
      <main className="p-8">
        <h1 className="text-2xl">Checkout</h1>
        <div className="mt-4">
          <label className="block">Card</label>
          <input className="border px-2 py-1 mt-1" value={card} onChange={e=>setCard(e.target.value)} />
        </div>
        <div className="mt-4">
          <div className="text-lg font-bold">Amount: ${total().toFixed(2)}</div>
        </div>
        <div className="mt-4">
          <button onClick={pay} disabled={loading} className="bg-blue-600 text-white px-4 py-2 rounded">{loading? 'Processing...':'Pay & Place Order'}</button>
        </div>
        {error && <div className="mt-4 text-red-600">{error}</div>}
      </main>
    </div>
  )
}
