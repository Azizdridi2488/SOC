export function saveToken(token:string){
  try{ localStorage.setItem('token', token) }catch(e){}
}

export function clearToken(){
  try{ localStorage.removeItem('token') }catch(e){}
}

export function getToken(){
  try{ return localStorage.getItem('token') }catch(e){ return null }
}

export function authHeader(){
  const t = getToken()
  return t ? { Authorization: `Bearer ${t}` } : {}
}

export function saveUser(username: string){
  try{ localStorage.setItem('user', username) }catch(e){}
}

export function getUser(){
  try{ return localStorage.getItem('user') }catch(e){ return null }
}

export function clearUser(){
  try{ localStorage.removeItem('user') }catch(e){}
}
