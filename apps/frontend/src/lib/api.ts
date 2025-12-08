
import axios from 'axios'
import {GraphQLClient, gql} from 'graphql-request'

// Normalize base URLs passed from env. Expect NEXT_PUBLIC_API_URL like 'http://localhost:8001'
const API_HOST = process.env.NEXT_PUBLIC_API_URL ? process.env.NEXT_PUBLIC_API_URL.replace(/\/+$/,'') : ''
const API_BASE = API_HOST || ''
const GQL_BASE = process.env.NEXT_PUBLIC_GRAPHQL_URL ? process.env.NEXT_PUBLIC_GRAPHQL_URL.replace(/\/+$/,'') : '/graphql'

// REST client with auth injection (reads token from localStorage)
const api = axios.create({ baseURL: API_BASE })

api.interceptors.request.use(cfg => {
  try {
    const token = (typeof window !== 'undefined') ? localStorage.getItem('token') : null
    if (token) {
      // cast headers to any to avoid Axios typed header mismatch during build
      const h = (cfg.headers || {}) as any
      h.Authorization = `Bearer ${token}`
      cfg.headers = h
    }
  } catch (e) {}
  return cfg
})

export default api

// GraphQL client (simple wrapper)
export const gqlClient = new GraphQLClient(GQL_BASE, {
  headers: typeof window !== 'undefined' && localStorage.getItem('token') ? { Authorization: `Bearer ${localStorage.getItem('token')}` } : undefined,
})

export const TOP_SELLING = gql`
  query TopSelling($limit:Int){ topSellingItems(limit:$limit){ id name price description }}
`

export const SEARCH = gql`
  query Search($term:String!){ searchMenu(term:$term){ id name price description }}
`
