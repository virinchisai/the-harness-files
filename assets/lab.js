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
const permission = document.getElementById('workspace-permission');
const output = document.getElementById('test-output');
const executedCode = document.getElementById('executed-code');
function showCode() {
  document.getElementById('function-code').textContent = code[select.value];
  output.textContent = 'Ready to replay.';
  executedCode.hidden = true;
}
select.onchange = showCode;
permission.onchange = showCode;
document.getElementById('run-tests').onclick = () => {
  const requested = select.value;
  const readOnly = permission.value === 'read-only';
  const applied = requested !== 'bug' && !readOnly;
  const executed = applied ? requested : 'bug';
  let decision = 'No write requested. Tests ran against the original file.';
  if (applied) decision = 'Write applied. Tests ran against the proposed patch.';
  else if (requested !== 'bug') decision = 'Write denied: read-only workspace. Tests ran against the original file.';

  let passed = 0;
  const tests = [
    {name: 'Empty cart', prices: [], expected: 0},
    {name: 'Two items', prices: [125, 250], expected: 375}
  ];
  const results = tests.map(test => {
    try {
      const actual = functions[executed](test.prices);
      const ok = actual === test.expected;
      if (ok) passed++;
      return (ok ? 'PASS' : 'FAIL') + ' · ' + test.name + '\nExpected ' + test.expected + ', received ' + actual;
    } catch (error) {
      return 'FAIL · ' + test.name + '\n' + error.message;
    }
  });
  document.getElementById('executed-function').textContent = code[executed];
  executedCode.hidden = false;
  output.textContent = [decision, ...results, passed + ' / 2 tests passed'].join('\n\n');
};
showCode();
