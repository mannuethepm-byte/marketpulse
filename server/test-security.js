// Security testing script for MarketPulse API
import fetch from 'node-fetch';

const API_BASE = 'http://localhost:5000/api';

// Test configuration
const tests = {
  authentication: [
    {
      name: 'SQL Injection Attempt',
      test: async () => {
        const response = await fetch(`${API_BASE}/auth/login`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            email: "' OR '1'='1",
            password: "password"
          })
        });
        return response.status === 400 || response.status === 401;
      }
    },
    {
      name: 'XSS Attempt in Login',
      test: async () => {
        const response = await fetch(`${API_BASE}/auth/login`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            email: '<script>alert("xss")</script>@test.com',
            password: "password"
          })
        });
        return response.status === 400 || response.status === 401;
      }
    },
    {
      name: 'Rate Limiting Test',
      test: async () => {
        let blocked = false;
        for (let i = 0; i < 10; i++) {
          const response = await fetch(`${API_BASE}/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              email: `test${i}@example.com`,
              password: "password"
            })
          });
          if (response.status === 429) {
            blocked = true;
            break;
          }
        }
        return blocked;
      }
    }
  ],
  
  api: [
    {
      name: 'Malicious Payload in Price Submission',
      test: async () => {
        const response = await fetch(`${API_BASE}/prices`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            item: '<script>alert("xss")</script>',
            category: 'grains',
            price: { amount: 100, currency: 'USD' },
            unit: 'kg',
            market: {
              name: 'Test Market',
              coordinates: [0, 0],
              city: 'Test City',
              country: 'US'
            }
          })
        });
        return response.status === 401 || response.status === 400;
      }
    },
    {
      name: 'Large Payload Test',
      test: async () => {
        const largeString = 'a'.repeat(1000000); // 1MB string
        const response = await fetch(`${API_BASE}/prices`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            item: largeString,
            category: 'grains',
            price: { amount: 100, currency: 'USD' },
            unit: 'kg',
            market: {
              name: 'Test Market',
              coordinates: [0, 0],
              city: 'Test City',
              country: 'US'
            }
          })
        });
        return response.status === 413 || response.status === 400;
      }
    }
  ],
  
  headers: [
    {
      name: 'Security Headers Check',
      test: async () => {
        const response = await fetch(`${API_BASE}/health`);
        const headers = response.headers;
        
        const requiredHeaders = [
          'x-content-type-options',
          'x-frame-options',
          'x-xss-protection',
          'strict-transport-security'
        ];
        
        return requiredHeaders.every(header => headers.get(header));
      }
    }
  ]
};

// Run security tests
async function runSecurityTests() {
  console.log('🔒 Running MarketPulse Security Tests...\n');
  
  let totalTests = 0;
  let passedTests = 0;
  
  for (const [category, categoryTests] of Object.entries(tests)) {
    console.log(`\n📂 Testing ${category.toUpperCase()}:\n`);
    
    for (const test of categoryTests) {
      totalTests++;
      try {
        const result = await test.test();
        if (result) {
          console.log(`✅ ${test.name} - PASSED`);
          passedTests++;
        } else {
          console.log(`❌ ${test.name} - FAILED`);
        }
      } catch (error) {
        console.log(`⚠️  ${test.name} - ERROR: ${error.message}`);
      }
    }
  }
  
  console.log(`\n📊 Test Results:`);
  console.log(`Total Tests: ${totalTests}`);
  console.log(`Passed: ${passedTests}`);
  console.log(`Failed: ${totalTests - passedTests}`);
  console.log(`Success Rate: ${((passedTests / totalTests) * 100).toFixed(1)}%`);
  
  if (passedTests === totalTests) {
    console.log('\n🎉 All security tests passed!');
  } else {
    console.log('\n⚠️  Some security tests failed. Review the results above.');
  }
}

// Additional security utilities
export const securityUtils = {
  // Test for common vulnerabilities
  testPasswordStrength: (password) => {
    const issues = [];
    
    if (password.length < 12) issues.push('Too short (min 12 chars)');
    if (!/[A-Z]/.test(password)) issues.push('Missing uppercase');
    if (!/[a-z]/.test(password)) issues.push('Missing lowercase');
    if (!/\d/.test(password)) issues.push('Missing numbers');
    if (!/[!@#$%^&*(),.?":{}|<>]/.test(password)) issues.push('Missing special chars');
    if (/(.)\1{2,}/.test(password)) issues.push('Repeating characters');
    if (/123|abc|qwe|password/i.test(password)) issues.push('Common patterns');
    
    return {
      strong: issues.length === 0,
      issues
    };
  },
  
  // Check for XSS vulnerabilities
  testXSSProtection: async (url) => {
    const xssPayloads = [
      '<script>alert("xss")</script>',
      'javascript:alert("xss")',
      '<img src=x onerror=alert("xss")>',
      '"><script>alert("xss")</script>',
      "'><script>alert('xss')</script>"
    ];
    
    for (const payload of xssPayloads) {
      try {
        const response = await fetch(url, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ test: payload })
        });
        
        const text = await response.text();
        if (text.includes(payload)) {
          return { vulnerable: true, payload };
        }
      } catch (error) {
        // Network error, continue
      }
    }
    
    return { vulnerable: false };
  },
  
  // Test rate limiting
  testRateLimit: async (endpoint, maxRequests = 10) => {
    const requests = [];
    
    for (let i = 0; i < maxRequests; i++) {
      const start = Date.now();
      try {
        const response = await fetch(endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ test: i })
        });
        const end = Date.now();
        
        requests.push({
          status: response.status,
          time: end - start
        });
        
        if (response.status === 429) {
          break;
        }
      } catch (error) {
        requests.push({ error: error.message, time: Date.now() - start });
      }
    }
    
    const blocked = requests.some(req => req.status === 429);
    return { blocked, requests };
  }
};

// Run tests if this file is executed directly
if (import.meta.url === `file://${process.argv[1]}`) {
  runSecurityTests().catch(console.error);
}

export { runSecurityTests, tests };
