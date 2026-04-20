import apiClient from './client';

export interface WalletBalance {
  id: string;
  balance: number;
  totalDeposits: number;
  totalSpent: number;
}

export interface Transaction {
  id: string;
  type: string;
  amount: number;
  balanceBefore: number;
  balanceAfter: number;
  status: string;
  description: string;
  createdAt: string;
}

export const walletApi = {
  getBalance: async () => {
    const response = await apiClient.get('/wallet');
    return response.data.data as WalletBalance;
  },

  getTransactions: async (params?: { page?: number; limit?: number; type?: string }) => {
    const response = await apiClient.get('/wallet/transactions', { params });
    return response.data.data as { transactions: Transaction[]; total: number };
  },

  createOrder: async (amount: number) => {
    const response = await apiClient.post('/payments/create-order', { amount });
    return response.data.data as {
      orderId: string;
      amount: number;
      currency: string;
      key: string;
    };
  },

  devAddCredits: async (amount: number) => {
    const response = await apiClient.post('/wallet/dev/add-credits', { amount });
    return response.data.data as { success: boolean; added: number; newBalance: number };
  },

  verifyPayment: async (orderId: string, paymentId: string, signature: string) => {
    const response = await apiClient.post('/payments/verify', {
      razorpayOrderId: orderId,
      razorpayPaymentId: paymentId,
      razorpaySignature: signature,
    });
    return response.data.data as {
      success: boolean;
      message: string;
      newBalance: number;
    };
  },
};
