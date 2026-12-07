import { CodInputs, CodMetrics } from '../types';

export const DEFAULT_COD_INPUTS: CodInputs = {
  productCost: 850,
  sellingPrice: 2200,
  deliveryCharge: 250,
  packaging: 50,
  adCost: 300,
  returnRate: 15,
};

export function calculateCodMetrics(inputs: CodInputs): CodMetrics {
  const productCost = Math.max(0, inputs.productCost || 0);
  const sellingPrice = Math.max(0, inputs.sellingPrice || 0);
  const deliveryCharge = Math.max(0, inputs.deliveryCharge || 0);
  const packaging = Math.max(0, inputs.packaging || 0);
  const adCost = Math.max(0, inputs.adCost || 0);
  const returnRate = Math.min(100, Math.max(0, inputs.returnRate || 0));

  const returnRatio = returnRate / 100;
  const deliveredRatio = 1 - returnRatio;

  const grossPerDelivered = sellingPrice - productCost;
  const fixedCostsPerOrder = deliveryCharge + packaging + adCost;
  const expectedRevenuePerOrder = sellingPrice * deliveredRatio;

  const profitPerOrder = deliveredRatio * grossPerDelivered - fixedCostsPerOrder;
  const profitMargin =
    expectedRevenuePerOrder > 0 ? (profitPerOrder / expectedRevenuePerOrder) * 100 : 0;

  let breakEvenReturnRate = 0;
  if (grossPerDelivered > fixedCostsPerOrder && grossPerDelivered > 0) {
    breakEvenReturnRate =
      ((grossPerDelivered - fixedCostsPerOrder) / grossPerDelivered) * 100;
  }

  const deliveredProfitAtZeroReturn = grossPerDelivered - fixedCostsPerOrder;

  const deliveredOrders = Math.round(100 * deliveredRatio * 10) / 10;
  const returnedOrders = Math.round(100 * returnRatio * 10) / 10;

  return {
    profitPerOrder,
    profitMargin,
    breakEvenReturnRate,
    grossPerDelivered,
    fixedCostsPerOrder,
    expectedRevenuePerOrder,
    deliveredProfitAtZeroReturn,
    projected100: {
      deliveredOrders,
      returnedOrders,
      totalRevenue: expectedRevenuePerOrder * 100,
      totalProductCost: productCost * deliveredRatio * 100,
      totalCourierCost: deliveryCharge * 100,
      totalPackagingCost: packaging * 100,
      totalAdCost: adCost * 100,
      netProfit: profitPerOrder * 100,
    },
  };
}
