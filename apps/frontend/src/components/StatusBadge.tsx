export default function StatusBadge({status}:{status:string}){
  const cls = {
    RECEIVED: 'bg-yellow-100 text-yellow-800',
    PREPARING: 'bg-orange-100 text-orange-800',
    READY: 'bg-green-100 text-green-800',
    DELIVERED: 'bg-blue-100 text-blue-800'
  }[status] || 'bg-gray-100 text-gray-800'
  return <span className={`px-2 py-1 rounded text-xs font-semibold ${cls}`}>{status}</span>
}
