const http = require('http');

const BASE_URL = process.env.TEST_URL || 'http://localhost:3000';

let testsPassed = 0;
let testsFailed = 0;

function makeRequest(method, path, body = null) {
  return new Promise((resolve, reject) => {
    const url = new URL(BASE_URL + path);
    const options = {
      hostname: url.hostname,
      port: url.port || (url.protocol === 'https:' ? 443 : 80),
      path: url.pathname,
      method: method,
      headers: {
        'Content-Type': 'application/json',
      }
    };

    const req = http.request(options, (res) => {
      let data = '';
      res.on('data', (chunk) => data += chunk);
      res.on('end', () => {
        try {
          resolve({
            status: res.statusCode,
            data: JSON.parse(data)
          });
        } catch (e) {
          resolve({
            status: res.statusCode,
            data: data
          });
        }
      });
    });

    req.on('error', reject);
    if (body) req.write(JSON.stringify(body));
    req.end();
  });
}

async function runTest(name, testFn) {
  try {
    await testFn();
    console.log(`✅ PASS: ${name}`);
    testsPassed++;
  } catch (error) {
    console.log(`❌ FAIL: ${name}`);
    console.log(`   Error: ${error.message}`);
    testsFailed++;
  }
}

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

async function runTests() {
  console.log('\n🧪 Starting API Tests...\n');

  // Health endpoint tests
  await runTest('GET /health - Returns 200', async () => {
    const res = await makeRequest('GET', '/health');
    assert(res.status === 200, `Expected 200, got ${res.status}`);
  });

  await runTest('GET /health - Has correct structure', async () => {
    const res = await makeRequest('GET', '/health');
    assert(res.data.is_success === true, 'is_success should be true');
    assert(res.data.official_email, 'Should have official_email');
  });

  // Fibonacci tests
  await runTest('POST /BJAJ - Fibonacci 7', async () => {
    const res = await makeRequest('POST', '/BJAJ', { fibonacci: 7 });
    assert(res.status === 200, `Expected 200, got ${res.status}`);
    assert(res.data.is_success === true, 'is_success should be true');
    assert(JSON.stringify(res.data.data) === JSON.stringify([0,1,1,2,3,5,8]), 
      `Expected [0,1,1,2,3,5,8], got ${JSON.stringify(res.data.data)}`);
  });

  await runTest('POST /BJAJ - Fibonacci 0', async () => {
    const res = await makeRequest('POST', '/BJAJ', { fibonacci: 0 });
    assert(res.status === 200, `Expected 200, got ${res.status}`);
    assert(JSON.stringify(res.data.data) === JSON.stringify([]), 
      `Expected [], got ${JSON.stringify(res.data.data)}`);
  });

  await runTest('POST /BJAJ - Fibonacci 1', async () => {
    const res = await makeRequest('POST', '/BJAJ', { fibonacci: 1 });
    assert(res.status === 200, `Expected 200, got ${res.status}`);
    assert(JSON.stringify(res.data.data) === JSON.stringify([0]), 
      `Expected [0], got ${JSON.stringify(res.data.data)}`);
  });

  // Prime tests
  await runTest('POST /BJAJ - Prime numbers', async () => {
    const res = await makeRequest('POST', '/BJAJ', { prime: [2, 4, 7, 9, 11] });
    assert(res.status === 200, `Expected 200, got ${res.status}`);
    assert(JSON.stringify(res.data.data) === JSON.stringify([2, 7, 11]), 
      `Expected [2,7,11], got ${JSON.stringify(res.data.data)}`);
  });

  await runTest('POST /BJAJ - Prime with no primes', async () => {
    const res = await makeRequest('POST', '/BJAJ', { prime: [4, 6, 8, 9] });
    assert(res.status === 200, `Expected 200, got ${res.status}`);
    assert(JSON.stringify(res.data.data) === JSON.stringify([]), 
      `Expected [], got ${JSON.stringify(res.data.data)}`);
  });

  // LCM tests
  await runTest('POST /BJAJ - LCM calculation', async () => {
    const res = await makeRequest('POST', '/BJAJ', { lcm: [12, 18, 24] });
    assert(res.status === 200, `Expected 200, got ${res.status}`);
    assert(res.data.data === 72, `Expected 72, got ${res.data.data}`);
  });

  await runTest('POST /BJAJ - LCM with two numbers', async () => {
    const res = await makeRequest('POST', '/BJAJ', { lcm: [4, 6] });
    assert(res.status === 200, `Expected 200, got ${res.status}`);
    assert(res.data.data === 12, `Expected 12, got ${res.data.data}`);
  });

  // HCF tests
  await runTest('POST /BJAJ - HCF calculation', async () => {
    const res = await makeRequest('POST', '/BJAJ', { hcf: [24, 36, 60] });
    assert(res.status === 200, `Expected 200, got ${res.status}`);
    assert(res.data.data === 12, `Expected 12, got ${res.data.data}`);
  });

  await runTest('POST /BJAJ - HCF with two numbers', async () => {
    const res = await makeRequest('POST', '/BJAJ', { hcf: [48, 18] });
    assert(res.status === 200, `Expected 200, got ${res.status}`);
    assert(res.data.data === 6, `Expected 6, got ${res.data.data}`);
  });

  // Validation tests
  await runTest('POST /BJAJ - Empty object', async () => {
    const res = await makeRequest('POST', '/BJAJ', {});
    assert(res.status === 400, `Expected 400, got ${res.status}`);
    assert(res.data.is_success === false, 'is_success should be false');
  });

  await runTest('POST /BJAJ - Multiple keys', async () => {
    const res = await makeRequest('POST', '/BJAJ', { fibonacci: 5, prime: [2, 3] });
    assert(res.status === 400, `Expected 400, got ${res.status}`);
    assert(res.data.is_success === false, 'is_success should be false');
  });

  await runTest('POST /BJAJ - Invalid key', async () => {
    const res = await makeRequest('POST', '/BJAJ', { invalid: 123 });
    assert(res.status === 400, `Expected 400, got ${res.status}`);
    assert(res.data.is_success === false, 'is_success should be false');
  });

  await runTest('POST /BJAJ - Negative fibonacci', async () => {
    const res = await makeRequest('POST', '/BJAJ', { fibonacci: -5 });
    assert(res.status === 400, `Expected 400, got ${res.status}`);
    assert(res.data.is_success === false, 'is_success should be false');
  });

  await runTest('POST /BJAJ - Float instead of integer', async () => {
    const res = await makeRequest('POST', '/BJAJ', { fibonacci: 5.5 });
    assert(res.status === 400, `Expected 400, got ${res.status}`);
    assert(res.data.is_success === false, 'is_success should be false');
  });

  await runTest('POST /BJAJ - String instead of number', async () => {
    const res = await makeRequest('POST', '/BJAJ', { fibonacci: "5" });
    assert(res.status === 400, `Expected 400, got ${res.status}`);
    assert(res.data.is_success === false, 'is_success should be false');
  });

  await runTest('POST /BJAJ - Non-array for prime', async () => {
    const res = await makeRequest('POST', '/BJAJ', { prime: 5 });
    assert(res.status === 400, `Expected 400, got ${res.status}`);
    assert(res.data.is_success === false, 'is_success should be false');
  });

  await runTest('POST /BJAJ - Empty array for lcm', async () => {
    const res = await makeRequest('POST', '/BJAJ', { lcm: [] });
    assert(res.status === 400, `Expected 400, got ${res.status}`);
    assert(res.data.is_success === false, 'is_success should be false');
  });

  await runTest('POST /BJAJ - Single element for hcf', async () => {
    const res = await makeRequest('POST', '/BJAJ', { hcf: [12] });
    assert(res.status === 400, `Expected 400, got ${res.status}`);
    assert(res.data.is_success === false, 'is_success should be false');
  });

  await runTest('GET /nonexistent - 404 error', async () => {
    const res = await makeRequest('GET', '/nonexistent');
    assert(res.status === 404, `Expected 404, got ${res.status}`);
    assert(res.data.is_success === false, 'is_success should be false');
  });

  // Edge cases
  await runTest('POST /BJAJ - Large fibonacci', async () => {
    const res = await makeRequest('POST', '/BJAJ', { fibonacci: 20 });
    assert(res.status === 200, `Expected 200, got ${res.status}`);
    assert(res.data.data.length === 20, `Expected 20 elements`);
  });

  await runTest('POST /BJAJ - Array with duplicates', async () => {
    const res = await makeRequest('POST', '/BJAJ', { prime: [2, 2, 3, 3, 5] });
    assert(res.status === 200, `Expected 200, got ${res.status}`);
  });

  // Summary
  console.log('\n📊 Test Summary:');
  console.log(`   Passed: ${testsPassed}`);
  console.log(`   Failed: ${testsFailed}`);
  console.log(`   Total: ${testsPassed + testsFailed}`);
  console.log(`   Success Rate: ${((testsPassed / (testsPassed + testsFailed)) * 100).toFixed(2)}%\n`);

  process.exit(testsFailed > 0 ? 1 : 0);
}

// Run tests with a delay to allow server startup
setTimeout(runTests, 2000);