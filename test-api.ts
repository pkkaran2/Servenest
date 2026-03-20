import jwt from 'jsonwebtoken';
import dotenv from 'dotenv';
dotenv.config();

async function test() {
  try {
    const token = jwt.sign({ id: 1, role: 'admin' }, process.env.JWT_SECRET || 'your_jwt_secret_key_here');
    const res = await fetch('http://localhost:3000/api/orders/admin', {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });
    const data = await res.json();
    console.log(res.status);
    console.log(data);
  } catch (e) {
    console.error(e);
  }
}

test();
