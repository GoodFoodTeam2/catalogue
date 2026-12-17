import { StockStatus, stockStatusOf } from './stock-status';

describe('stockStatusOf', () => {
  it.each([
    [0, StockStatus.OUT_OF_STOCK],
    [1, StockStatus.LOW],
    [4, StockStatus.LOW],
    [5, StockStatus.OK],
    [120, StockStatus.OK],
  ])('stock %i : %s', (stockQuantity, expected) => {
    expect(stockStatusOf(stockQuantity)).toBe(expected);
  });
});
