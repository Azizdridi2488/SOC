import { useEffect, useState } from 'react'

export default function ThemeToggle(){
  const [dark, setDark] = useState(()=> typeof window !== 'undefined' && document.documentElement.classList.contains('dark'))
  useEffect(()=>{
    if(dark) document.documentElement.classList.add('dark')
    else document.documentElement.classList.remove('dark')
  },[dark])
  return (
    <button onClick={()=>setDark(d=>!d)} className="p-2 rounded bg-gray-100 dark:bg-gray-700">
      {dark ? '🌙' : '☀️'}
    </button>
  )
}
