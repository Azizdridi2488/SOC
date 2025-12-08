import { Client, cacheExchange, fetchExchange } from '@urql/core';
import { API_CONFIG } from './config';

// GraphQL Client
export const graphqlClient = new Client({
  url: API_CONFIG.GRAPHQL_URL,
  exchanges: [cacheExchange, fetchExchange],
});

// Queries
export const TOP_SELLING_ITEMS_QUERY = `
  query TopSellingItems($limit: Int!) {
    topSellingItems(limit: $limit) {
      id
      name
      description
      price
      salesCount
      imageUrl
    }
  }
`;

export const SEARCH_MENU_QUERY = `
  query SearchMenu($term: String!) {
    searchMenu(term: $term) {
      id
      name
      description
      price
      imageUrl
    }
  }
`;

// Mutations
export const CREATE_ORDER_MUTATION = `
  mutation CreateOrder($items: [OrderItemInput!]!, $tableNumber: Int, $customerName: String) {
    createOrder(items: $items, tableNumber: $tableNumber, customerName: $customerName) {
      id
      status
      total
      created_at
    }
  }
`;

// Types
export interface TopSellingItem {
  id: number;
  name: string;
  description: string;
  price: number;
  salesCount: number;
  imageUrl?: string;
}

export interface SearchMenuResult {
  id: number;
  name: string;
  description: string;
  price: number;
  imageUrl?: string;
}

// API Functions
export const graphqlApi = {
  getTopSellingItems: async (limit: number = 5): Promise<TopSellingItem[]> => {
    const result = await graphqlClient.query(TOP_SELLING_ITEMS_QUERY, { limit });
    if (result.error) throw result.error;
    return result.data?.topSellingItems ?? [];
  },

  searchMenu: async (term: string): Promise<SearchMenuResult[]> => {
    const result = await graphqlClient.query(SEARCH_MENU_QUERY, { term });
    if (result.error) throw result.error;
    return result.data?.searchMenu ?? [];
  },
};
