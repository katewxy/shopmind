export type ConfidenceTier = 'high' | 'medium' | 'low';
export type MessageStatus = 'pending' | 'analyzing' | 'auto-replied' | 'needs-review' | 'flagged' | 'resolved';

export interface OrderItem {
  name: string;
  quantity: number;
  price: number;
}

export interface Order {
  id: string;
  status: 'processing' | 'shipped' | 'delivered' | 'cancelled';
  trackingNumber?: string;
  shippedAt?: string;
  deliveredAt?: string;
  items: OrderItem[];
  total: number;
}

export interface StorePolicy {
  returnWindowDays: number;
  shippingEstimateDays: string;
  supportEmail: string;
  customPolicies: string[];
}

export interface CustomerMessage {
  id: string;
  customerName: string;
  body: string;
  orderId?: string;
  order?: Order;
  timestamp: string;
  status: MessageStatus;
  confidence?: ConfidenceTier;
  confidenceScore?: number;
  reasoning?: string;
  suggestedReply?: string;
}

export interface ConfidenceAnalysis {
  confidence: ConfidenceTier;
  confidenceScore: number;
  reasoning: string;
  suggestedReply: string;
  autoSend: boolean;
}
