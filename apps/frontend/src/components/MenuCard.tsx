import { useCart } from '../context/CartContext'

export default function MenuCard({item}:{item:any}){
  const {add} = useCart()
  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-4 flex flex-col">
      <div className="flex-1">
        <h3 className="text-lg font-semibold">{item.name}</h3>
        <p className="text-sm text-gray-500 dark:text-gray-300">{item.description}</p>
      </div>
      <div className="mt-4 flex items-center justify-between">
        <div className="text-xl font-bold">${item.price}</div>
        <div className="flex items-center gap-2">
          <div className="text-sm text-indigo-600">{item.category?.name}</div>
          <button onClick={()=>add({id:item.id,name:item.name,price:item.price}, 1)} className="bg-blue-600 text-white px-3 py-1 rounded">Add</button>
        </div>
      </div>
    </div>
  )
}
