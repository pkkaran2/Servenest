import dotenv from 'dotenv';
dotenv.config();

async function test() {
  try {
    // Register delivery
    await fetch('http://localhost:3000/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'Delivery Guy', email: 'delivery@servenest.com', phone: '1231231234', password: 'password', role: 'delivery', address: 'HQ' })
    });

    // Login
    const loginRes = await fetch('http://localhost:3000/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ identifier: 'delivery@servenest.com', password: 'password' })
    });
    const loginData = await loginRes.json();
    const token = loginData.token;

    // Fetch available deliveries
    const res = await fetch('http://localhost:3000/api/orders/available-deliveries', {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });
    const data = await res.json();
    console.log('Orders Status:', res.status);
    if (res.status !== 200) {
      console.log('Orders Data:', data);
    } else {
      console.log('Success, available deliveries count:', data.length);
    }
  } catch (e) {
    console.error(e);
  }
}

test();
