import React, {createContext, useContext, useState, useCallback} from 'react'

type Toast = { id: number, message: string, type?: 'success'|'error' }

const ToastContext = createContext<{ push:(m:string,t?:'success'|'error')=>void } | null>(null)

export const ToastProvider = ({children}:{children:React.ReactNode})=>{
  const [list, setList] = useState<Toast[]>([])
  const push = useCallback((message:string, type:'success'|'error'='success')=>{
    const id = Date.now()
    setList(l=>[...l, {id, message, type}])
    setTimeout(()=> setList(l=>l.filter(x=>x.id!==id)), 4000)
  }, [])
  return (
    <ToastContext.Provider value={{push}}>
      {children}
      <div className="fixed bottom-4 right-4 space-y-2 z-50">
        {list.map(t=> (
          <div key={t.id} className={`p-3 rounded shadow ${t.type==='success'?'bg-green-50 text-green-800':'bg-red-50 text-red-800'}`}>
            {t.message}
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  )
}

export const useToast = ()=>{
  const ctx = useContext(ToastContext)
  if(!ctx) return { push: (m:string)=> console.log('toast', m) }
  return ctx
}

export default ToastProvider
