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
    const token = loginData.token;

    // Create an order
    const createRes = await fetch('http://localhost:3000/api/orders/create', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({
        items: [{ id: 1, quantity: 2, price: 180 }],
        totalAmount: 360,
        subtotal: 360,
        gstAmount: 18,
        otherFees: 10,
        deliveryFee: 15,
        distance: 5,
        paymentMethod: 'cod',
        address: 'Test Address'
      })
    });
    const createData = await createRes.json();
    console.log('Create Status:', createRes.status);
    console.log('Create Data:', createData);

    // Fetch orders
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
      console.log('Success, orders count:', data.length);
    }
  } catch (e) {
    console.error(e);
  }
}

test();
