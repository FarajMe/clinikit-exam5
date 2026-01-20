# Fix Notes

- Root cause: The "calculateSubtotal()" function used "parseInt(item.price, 10)", which discards decimal parts of prices. This caused incorrect subtotal and total calculations when prices had fractional values.

- Fix: Replaced "parseInt" with "parseFloat" to correctly parse decimal prices.

- How to verify: Run tests with "npm test", The test now passes because:
    * Subtotal = 19.99 + (5.5 × 2) = 30.99
    * Total = (30.99 - 10%) x (1 + 10%) = 30.6801 -> rounded to 30.68

- Prevention: Always use "parseFloat" for monetary values that may include decimals.
