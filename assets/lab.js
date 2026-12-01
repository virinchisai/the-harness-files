const functions = {
  bug: prices => {
    if (prices.length === 0) throw new Error('Cannot read the first item of an empty cart');
    let subtotal = prices[0];
    for (const price of prices.slice(1)) subtotal += price;
    return subtotal;
  },
  zero: prices => 0,
  sum: prices => prices.reduce((subtotal, price) => subtotal + price, 0)
};
const code = {
  bug: 'function total(prices) {\n  if (prices.length === 0) throw new Error("Empty cart");\n  let subtotal = prices[0];\n  for (const price of prices.slice(1)) subtotal += price;\n  return subtotal;\n}',
  zero: 'function total(prices) {\n  return 0;\n}',
  sum: 'function total(prices) {\n  return prices.reduce((subtotal, price) => subtotal + price, 0);\n}'
};
const select = document.getElementById('fix');
const output = document.getElementById('test-output');
function showCode() {
  document.getElementById('function-code').textContent = code[select.value];
  output.textContent = 'Ready. Run both tests for this function.';
}
select.onchange = showCode;
document.getElementById('run-tests').onclick = () => {
  let passed = 0;
  const tests = [
    {name: 'Empty cart', prices: [], expected: 0},
    {name: 'Two items', prices: [125, 250], expected: 375}
  ];
  const results = tests.map(test => {
    try {
      const actual = functions[select.value](test.prices);
      const ok = actual === test.expected;
      if (ok) passed++;
      return (ok ? 'PASS' : 'FAIL') + ' · ' + test.name + '\nExpected ' + test.expected + ', received ' + actual;
    } catch (error) {
      return 'FAIL · ' + test.name + '\n' + error.message;
    }
  });
  output.textContent = results.join('\n\n') + '\n\n' + passed + ' / 2 tests passed';
};
showCode();
