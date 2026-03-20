import express from 'express';
import Razorpay from 'razorpay';
import Order from '../models/Order';
import OrderItem from '../models/OrderItem';
import Product from '../models/Product';
import User from '../models/User';
import Notification from '../models/Notification';
import Review from '../models/Review';
import DeliveryReview from '../models/DeliveryReview';
import { authenticate, authorize } from '../middleware/auth';
import { Op } from 'sequelize';
const router = express.Router();

const getIO = () => (global as any).io;

const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID || 'rzp_test_xxxx',
  key_secret: process.env.RAZORPAY_KEY_SECRET || 'xxxx',
});

router.post('/create', authenticate, async (req: any, res) => {
  try {
    const { items, totalAmount, subtotal, gstAmount, otherFees, deliveryFee, distance, paymentMethod, address, lat, lng } = req.body;
    
    const order = await Order.create({
      userId: req.user.id,
      totalAmount,
      subtotal,
      gstAmount,
      otherFees,
      deliveryFee,
      distance,
      paymentMethod,
      address,
      lat,
      lng,
      status: 'pending',
      paymentStatus: 'pending'
    });

    for (const item of items) {
      await OrderItem.create({
        orderId: order.id,
        productId: item.id,
        quantity: item.quantity,
        price: item.price
      });
      
      // Increment salesCount for the product
      const product = await Product.findByPk(item.id);
      if (product) {
        await product.increment('salesCount', { by: item.quantity });
      }
    }

    // Create notification for user
    const userNotification = await Notification.create({
      userId: req.user.id,
      title: 'Order Placed',
      message: `Your order #${order.id} has been placed successfully.`,
      type: 'order',
      link: `/order-tracking/${order.id}`
    });

    // Notify user via socket
    getIO().to(`user_${req.user.id}`).emit('newNotification', userNotification);

    // Notify admin via socket
    getIO().emit('newOrder', { orderId: order.id, totalAmount });

    // Find admin users and create notifications for them
    const admins = await User.findAll({ where: { role: 'admin' } });
    for (const admin of admins) {
      const adminNotif = await Notification.create({
        userId: admin.id,
        title: 'New Order Received',
        message: `Order #${order.id} has been placed by ${req.user.name || 'a customer'}.`,
        type: 'system',
        link: `/admin/orders`
      });
      getIO().to(`user_${admin.id}`).emit('newNotification', adminNotif);
    }

    if (['razorpay', 'upi', 'card', 'netbanking'].includes(paymentMethod)) {
      const options = {
        amount: Math.round(totalAmount * 100), // in paise
        currency: 'INR',
        receipt: `order_${order.id}`,
      };
      const rzpOrder = await razorpay.orders.create(options);
      return res.json({ order, rzpOrder });
    }

    res.status(201).json({ order });
  } catch (error: any) {
    console.error('Order creation error:', error);
    res.status(400).json({ message: error.message });
  }
});

router.get('/user', authenticate, async (req: any, res) => {
  try {
    const orders = await Order.findAll({
      where: { userId: req.user.id },
      include: [
        { model: OrderItem, as: 'items', include: [{ model: Product, as: 'product' }] },
        { model: Review, as: 'reviews' },
        { model: DeliveryReview, as: 'deliveryReview' }
      ],
      order: [['createdAt', 'DESC']]
    });
    res.json(orders);
  } catch (error: any) {
    console.error('Error in /user orders:', error);
    res.status(500).json({ message: error.message });
  }
});

router.get('/admin', authenticate, authorize(['admin']), async (req, res) => {
  try {
    const orders = await Order.findAll({
      include: [
        { model: User, as: 'customer' },
        { model: OrderItem, as: 'items', include: [{ model: Product, as: 'product' }] }
      ],
      order: [['createdAt', 'DESC']]
    });
    res.json(orders);
  } catch (error: any) {
    console.error('Error in /admin orders:', error);
    res.status(500).json({ message: error.message });
  }
});

router.get('/delivery', authenticate, authorize(['delivery']), async (req: any, res) => {
  try {
    const orders = await Order.findAll({
      where: { deliveryPartnerId: req.user.id },
      include: [
        { model: User, as: 'customer', attributes: ['name', 'phone', 'address'] },
        { model: OrderItem, as: 'items', include: [{ model: Product, as: 'product' }] }
      ],
      order: [['createdAt', 'DESC']]
    });
    res.json(orders);
  } catch (error: any) {
    console.error('Error in /delivery orders:', error);
    res.status(500).json({ message: error.message });
  }
});

router.get('/available-deliveries', authenticate, authorize(['delivery']), async (req: any, res) => {
  try {
    const orders = await Order.findAll({
      where: { 
        deliveryPartnerId: null,
        status: {
          [Op.in]: ['accepted', 'preparing']
        }
      },
      include: [
        { model: User, as: 'customer', attributes: ['name', 'phone', 'address'] },
        { model: OrderItem, as: 'items', include: [{ model: Product, as: 'product' }] }
      ],
      order: [['createdAt', 'DESC']]
    });
    res.json(orders);
  } catch (error: any) {
    console.error('Error in /available-deliveries orders:', error);
    res.status(500).json({ message: error.message });
  }
});

router.get('/:id', authenticate, async (req: any, res) => {
  try {
    const order = await Order.findByPk(req.params.id, {
      include: [
        { model: OrderItem, as: 'items', include: [{ model: Product, as: 'product' }] },
        { model: User, as: 'deliveryPartner', attributes: ['id', 'name', 'phone', 'lat', 'lng'] },
        { model: DeliveryReview, as: 'deliveryReview' },
        { model: Review, as: 'reviews' }
      ]
    });
    if (!order) return res.status(404).json({ message: 'Order not found' });
    
    // Check if user is owner or admin or delivery partner
    if (order.userId !== req.user.id && req.user.role !== 'admin' && order.deliveryPartnerId !== req.user.id) {
      return res.status(403).json({ message: 'Access denied' });
    }
    
    res.json(order);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
});

router.post('/self-assign', authenticate, authorize(['delivery']), async (req: any, res) => {
  try {
    const { orderId } = req.body;
    const order = await Order.findByPk(orderId);
    
    if (!order) return res.status(404).json({ message: 'Order not found' });
    if (order.deliveryPartnerId) return res.status(400).json({ message: 'Order already assigned to another partner' });
    
    await order.update({ deliveryPartnerId: req.user.id });
    
    getIO().emit('orderUpdate', { orderId, status: order.status, deliveryPartnerId: req.user.id });
    
    // Notify the admin
    const admins = await User.findAll({ where: { role: 'admin' } });
    for (const admin of admins) {
      const adminNotif = await Notification.create({
        userId: admin.id,
        title: 'Delivery Partner Assigned',
        message: `Order #${order.id} has been picked up by ${req.user.name || 'a delivery partner'}.`,
        type: 'system',
        link: `/admin/orders`
      });
      getIO().to(`user_${admin.id}`).emit('newNotification', adminNotif);
    }

    res.json(order);
  } catch (error: any) {
    res.status(400).json({ message: error.message });
  }
});

router.post('/assign-delivery', authenticate, authorize(['admin']), async (req, res) => {
  try {
    const { orderId, deliveryPartnerId } = req.body;
    const order = await Order.findByPk(orderId);
    if (!order) return res.status(404).json({ message: 'Order not found' });
    
    await order.update({ deliveryPartnerId, status: 'accepted' });
    
    getIO().emit('orderUpdate', { orderId, status: 'accepted' });
    
    // Notify the delivery partner
    const partnerNotification = await Notification.create({
      userId: deliveryPartnerId,
      title: 'New Delivery Assigned',
      message: `You have been assigned to deliver Order #${order.id}.`,
      type: 'system',
      link: `/delivery`
    });
    getIO().to(`user_${deliveryPartnerId}`).emit('newNotification', partnerNotification);

    res.json(order);
  } catch (error: any) {
    res.status(400).json({ message: error.message });
  }
});

router.post('/update-status', authenticate, async (req: any, res) => {
  try {
    const { orderId, status } = req.body;
    const order = await Order.findByPk(orderId);
    if (!order) return res.status(404).json({ message: 'Order not found' });

    // Authorization check: Admin can update any, Delivery can update assigned
    if (req.user.role === 'delivery' && order.deliveryPartnerId !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    await order.update({ status });
    getIO().emit('orderUpdate', { orderId, status });
    res.json(order);
  } catch (error: any) {
    res.status(400).json({ message: error.message });
  }
});

router.post('/update-location', authenticate, authorize(['delivery']), async (req: any, res) => {
  try {
    const { lat, lng } = req.body;
    const user = await User.findByPk(req.user.id);
    if (!user) return res.status(404).json({ message: 'User not found' });

    await user.update({ lat, lng });
    
    // Emit location update to all orders assigned to this partner
    const activeOrders = await Order.findAll({
      where: {
        deliveryPartnerId: req.user.id,
        status: 'out_for_delivery'
      }
    });

    for (const order of activeOrders) {
      getIO().emit('locationUpdate', { orderId: order.id, lat, lng });
    }

    res.json({ success: true });
  } catch (error: any) {
    res.status(400).json({ message: error.message });
  }
});

router.put('/:id/status', authenticate, authorize(['admin']), async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    const order = await Order.findByPk(id);
    if (!order) return res.status(404).json({ message: 'Order not found' });

    await order.update({ status });
    
    // Emit to specific order room
    getIO().to(`order_${id}`).emit('orderUpdate', { orderId: id, status });
    
    const statusMessage = `Your order #${id} has been ${status === 'accepted' ? 'accepted' : status === 'cancelled' ? 'cancelled' : status.replace('_', ' ')}.`;

    // Create notification for user
    const userNotification = await Notification.create({
      userId: order.userId,
      title: 'Order Status Updated',
      message: statusMessage,
      type: 'order',
      link: `/order-tracking/${id}`
    });

    // Emit to user's room for global notification
    getIO().to(`user_${order.userId}`).emit('newNotification', userNotification);
    getIO().to(`user_${order.userId}`).emit('orderNotification', { 
      orderId: id, 
      status,
      message: statusMessage
    });
    
    res.json(order);
  } catch (error: any) {
    res.status(400).json({ message: error.message });
  }
});

export default router;
