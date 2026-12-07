export type ActiveTab = 'calculator' | 'invoice';

export interface CodInputs {
  productCost: number;
  sellingPrice: number;
  deliveryCharge: number;
  packaging: number;
  adCost: number;
  returnRate: number;
}

export interface CodPreset {
  id: string;
  name: string;
  inputs: CodInputs;
  updatedAt: string;
}

export interface CodMetrics {
  profitPerOrder: number;
  profitMargin: number;
  breakEvenReturnRate: number;
  grossPerDelivered: number;
  fixedCostsPerOrder: number;
  expectedRevenuePerOrder: number;
  deliveredProfitAtZeroReturn: number;
  projected100: {
    deliveredOrders: number;
    returnedOrders: number;
    totalRevenue: number;
    totalProductCost: number;
    totalCourierCost: number;
    totalPackagingCost: number;
    totalAdCost: number;
    netProfit: number;
  };
}

export interface InvoiceItem {
  id: string;
  name: string;
  quantity: number;
  price: number;
}

export interface InvoiceData {
  invoiceNumber: string;
  date: string;
  shopName: string;
  customerName: string;
  items: InvoiceItem[];
  deliveryCharges: number;
  notes: string;
}
