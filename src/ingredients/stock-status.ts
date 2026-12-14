export const LOW_STOCK_THRESHOLD = 5;

export enum StockStatus {
  OK = 'ok',
  LOW = 'low',
  OUT_OF_STOCK = 'out_of_stock',
}

export function stockStatusOf(stockQuantity: number): StockStatus {
  if (stockQuantity <= 0) {
    return StockStatus.OUT_OF_STOCK;
  }
  if (stockQuantity < LOW_STOCK_THRESHOLD) {
    return StockStatus.LOW;
  }
  return StockStatus.OK;
}
