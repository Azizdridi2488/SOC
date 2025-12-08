import React, {createContext, useContext, useState, ReactNode} from 'react'

type CartItem = {id:number, name:string, price:number, qty:number}

type CartContextValue = {
  items: CartItem[]
  add: (item: Omit<CartItem,'qty'>, qty?:number)=>void
  remove: (id:number)=>void
  clear: ()=>void
  total: ()=>number
}

const CartContext = createContext<CartContextValue | undefined>(undefined)

export const CartProvider = ({children}:{children:ReactNode})=>{
  const [items, setItems] = useState<CartItem[]>([])
  const add = (item: Omit<CartItem,'qty'>, qty=1)=>{
    setItems(prev=>{
      const found = prev.find(p=>p.id===item.id)
      if(found) return prev.map(p=>p.id===item.id?{...p, qty:p.qty+qty}:p)
      return [...prev, {...item, qty}]
    })
  }
  const remove = (id:number)=> setItems(prev=>prev.filter(p=>p.id!==id))
  const clear = ()=> setItems([])
  const total = ()=> items.reduce((s,i)=>s + i.price * i.qty, 0)
  return <CartContext.Provider value={{items, add, remove, clear, total}}>{children}</CartContext.Provider>
}

export const useCart = ()=>{
  const ctx = useContext(CartContext)
  if(!ctx) throw new Error('useCart must be used within CartProvider')
  return ctx
}
