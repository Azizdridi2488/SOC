export default function OrderCard({order}:{order:any}){
  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-4">
      <div className="flex justify-between">
        <div>
          <div className="text-sm text-gray-500">Order #{order.id}</div>
          <div className="text-lg font-semibold">Total: ${order.total?.toFixed?.(2) ?? '0.00'}</div>
        </div>
        <div className="text-right">
          <div className="text-sm">Status</div>
          <div className="font-medium">{order.status}</div>
        </div>
      </div>
      <ul className="mt-3 space-y-2">
        {order.items?.map((it:any, idx:number)=>(
          <li key={idx} className="flex justify-between text-sm">
            <span>{it.menu_item_name ?? it.name ?? `Item ${it.menu_item_id ?? ''}`}</span>
            <span>x{it.quantity ?? 1}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}
