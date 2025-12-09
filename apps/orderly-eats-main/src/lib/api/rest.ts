import axios, { AxiosInstance } from 'axios';
import { API_CONFIG } from './config';
import { useAuthStore } from '@/stores/authStore';

// --- Types ---

export interface LoginRequest {
  username: string;
  password: string;
}

export interface LoginResponse {
  access_token: string;
  token_type: string;
}

export interface UserCreate {
  username: string;
  password: string;
  full_name: string;
}

export interface UserOut {
  id: number;
  username: string;
  full_name: string;
}

// Updated to match Backend 'list_menu' response
export interface MenuItem {
  id: number;
  name: string;
  description: string;
  price: number;
  // Backend returns a nested object, not just an ID at the root
  category?: {
    id: number;
    name: string;
  };
  category_id?: number; // Optional, useful for creation forms
  image_url?: string;
  available: boolean;
}

export interface MenuItemCreate {
  name: string;
  description: string;
  price: number;
  category_id: number;
  image_url?: string;
}

export interface Category {
  id: number;
  name: string;
  description?: string;
}

export interface CategoryCreate {
  name: string;
  description?: string;
}

export interface OrderItem {
  menu_item_id: number;
  quantity: number;
  special_instructions?: string;
}

export interface OrderCreate {
  items: OrderItem[];
  table_number?: number;
  customer_name?: string;
}

export interface Order {
  id: number;
  items: OrderItem[];
  status: string;
  total: number;
  created_at: string;
  table_number?: number;
  customer_name?: string;
}

export interface PaymentCreate {
  order_id: number;
  amount: number;
  transaction_id: string;
  payment_method: string;
}

export interface Payment {
  id: number;
  order_id: number;
  amount: number;
  status: string;
  transaction_id: string;
}

// --- Axios Setup ---

const createApiClient = (): AxiosInstance => {
  const client = axios.create({
    baseURL: API_CONFIG.REST_BASE_URL,
    headers: {
      'Content-Type': 'application/json',
    },
  });

  client.interceptors.request.use((config) => {
    const token = useAuthStore.getState().token;
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  });

  client.interceptors.response.use(
    (response) => response,
    (error) => {
      if (error.response?.status === 401) {
        useAuthStore.getState().logout();
      }
      return Promise.reject(error);
    }
  );

  return client;
};

const apiClient = createApiClient();

// --- API Methods ---

export const authApi = {
  login: async (credentials: LoginRequest): Promise<LoginResponse> => {
    const formData = new URLSearchParams();
    formData.append('username', credentials.username);
    formData.append('password', credentials.password);
    // Explicitly add grant_type as required by some OAuth2 implementations
    formData.append('grant_type', 'password');

    // axios should handle URLSearchParams automatically, but we can be explicit
    const response = await apiClient.post<LoginResponse>('/token', formData, {
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded'
      },
    });
    return response.data;
  },

  register: async (user: UserCreate): Promise<UserOut> => {
    const response = await apiClient.post<UserOut>('/users', user);
    return response.data;
  },
};

export const menuApi = {
  getItems: async (): Promise<MenuItem[]> => {
    const response = await apiClient.get<MenuItem[]>('/menu_items');
    return response.data;
  },

  createItem: async (item: MenuItemCreate): Promise<MenuItem> => {
    const response = await apiClient.post<MenuItem>('/menu_items', item);
    return response.data;
  },

  // Added: Get all categories
  getCategories: async (): Promise<Category[]> => {
    const response = await apiClient.get<Category[]>('/categories');
    return response.data;
  },

  // Added: Create category
  createCategory: async (category: CategoryCreate): Promise<Category> => {
    const response = await apiClient.post<Category>('/categories', category);
    return response.data;
  },

  // Bulk create categories (array of { name })
  createCategories: async (categories: CategoryCreate[]): Promise<Category[]> => {
    const response = await apiClient.post<Category[]>('/categories/bulk', categories);
    return response.data;
  },

  // Added: Delete category
  deleteCategory: async (id: number): Promise<void> => {
    await apiClient.delete(`/categories/${id}`);
  }
};

export const ordersApi = {
  create: async (order: OrderCreate): Promise<Order> => {
    const response = await apiClient.post<Order>('/orders', order);
    return response.data;
  },

  getAll: async (limit: number = 50): Promise<Order[]> => {
    const response = await apiClient.get<Order[]>(`/orders?limit=${limit}`);
    return response.data;
  },

  getById: async (orderId: number): Promise<Order> => {
    const response = await apiClient.get<Order>(`/orders/${orderId}`);
    return response.data;
  },
};

export const paymentsApi = {
  create: async (payment: PaymentCreate): Promise<Payment> => {
    const response = await apiClient.post<Payment>('/payments', payment);
    return response.data;
  },
};

export default apiClient;