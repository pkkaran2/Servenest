import dotenv from 'dotenv';
dotenv.config();

async function test() {
  try {
    // Login
    const loginRes = await fetch('http://localhost:3000/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ identifier: 'admin@servenest.com', password: 'admin123' })
    });
    const loginData = await loginRes.json();
    console.log('Login Status:', loginRes.status);
    
    if (loginRes.status !== 200) {
      console.log('Login failed:', loginData);
      return;
    }

    const token = loginData.token;

    // Fetch orders
    const res = await fetch('http://localhost:3000/api/orders/admin', {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });
    const data = await res.json();
    console.log('Orders Status:', res.status);
    if (res.status !== 200) {
      console.log('Orders Data:', data);
    } else {
      console.log('Success, orders count:', data.length);
    }
  } catch (e) {
    console.error(e);
  }
}

test();
