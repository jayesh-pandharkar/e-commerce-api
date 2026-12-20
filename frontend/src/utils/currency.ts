const inrFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
})

/** Formats a numeric price in Indian Rupees (e.g. ₹1,299.00). */
export function formatINR(amount: number): string {
  return inrFormatter.format(amount)
}
