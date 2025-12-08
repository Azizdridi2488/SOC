import '../styles/globals.css'
import type {AppProps} from 'next/app'
import {CartProvider} from '../src/context/CartContext'
import { ToastProvider } from '../src/components/Toast'

export default function App({Component, pageProps}: AppProps){
  return (
    <CartProvider>
      <ToastProvider>
        <Component {...pageProps} />
      </ToastProvider>
    </CartProvider>
  )
}
