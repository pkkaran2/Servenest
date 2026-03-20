import dotenv from 'dotenv';
dotenv.config();
import Order from './server/models/Order';
import OrderItem from './server/models/OrderItem';
import Product from './server/models/Product';
import User from './server/models/User';

async function test() {
  try {
    const orders = await Order.findAll({
      include: [
        { model: User, as: 'customer' },
        { model: OrderItem, as: 'items', include: [{ model: Product, as: 'product' }] }
      ],
      order: [['createdAt', 'DESC']]
    });
    console.log('Success:', orders.length);
  } catch (error) {
    console.error('Error:', error);
  }
}

test();
