import axios, { AxiosInstance } from 'axios';
import { API_CONFIG } from './config';

// The Orchestrator is exposed via Nginx at /orchestrator/
const BASE_URL = import.meta.env.VITE_ORCHESTRATOR_URL || '/orchestrator';

export interface CheckoutRequest {
    card_number: string;
    amount: number;
    customer_name: string;
    table_number: number;
    items: Array<{
        menu_item_id: number;
        quantity: number;
        special_instructions?: string;
    }>;
}

export interface PaymentResult {
    ok: boolean;
    transaction_id: string;
}

export interface OrderItemResponse {
    menu_item_id: number;
    quantity: number;
}

export interface OrderResponse {
    id: number;
    customer_name?: string;
    table_number?: number;
    total_amount: number;
    status: string;
    items: OrderItemResponse[];
}

export interface CheckoutResponse {
    success: boolean;
    message: string;
    payment_result?: PaymentResult;
    order?: OrderResponse;
    order_status?: string;
}

const createApiClient = (): AxiosInstance => {
    return axios.create({
        baseURL: BASE_URL,
        headers: {
            'Content-Type': 'application/json',
        },
    });
};

const client = createApiClient();

export const orchestratorApi = {
    checkout: async (data: CheckoutRequest): Promise<CheckoutResponse> => {
        const response = await client.post<CheckoutResponse>('/checkout', data);
        return response.data;
    },

    getOrderSummary: async (orderId: number) => {
        const response = await client.get(`/order-summary/${orderId}`);
        return response.data;
    },

    healthCheck: async () => {
        const response = await client.get('/health');
        return response.data;
    }
};
