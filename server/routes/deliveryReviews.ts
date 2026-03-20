import express from 'express';
import DeliveryReview from '../models/DeliveryReview';
import Order from '../models/Order';
import User from '../models/User';
import { authenticate } from '../middleware/auth';

const router = express.Router();

router.post('/', authenticate, async (req: any, res) => {
  try {
    const { orderId, rating, comment } = req.body;
    const userId = req.user.id;

    const order = await Order.findOne({
      where: { id: orderId, userId, status: 'delivered' }
    });

    if (!order) {
      return res.status(403).json({ message: 'You can only review delivery for delivered orders.' });
    }

    if (!order.deliveryPartnerId) {
      return res.status(400).json({ message: 'No delivery partner assigned to this order.' });
    }

    // Check if already reviewed
    const existingReview = await DeliveryReview.findOne({
      where: { orderId }
    });

    if (existingReview) {
      return res.status(400).json({ message: 'You have already reviewed the delivery for this order.' });
    }

    const review = await DeliveryReview.create({
      userId,
      deliveryPartnerId: order.deliveryPartnerId,
      orderId,
      rating,
      comment
    });

    // Update delivery partner average rating
    const partner = await User.findByPk(order.deliveryPartnerId);
    if (partner) {
      const reviews = await DeliveryReview.findAll({ where: { deliveryPartnerId: order.deliveryPartnerId } });
      const avgRating = reviews.reduce((acc, r) => acc + r.rating, 0) / reviews.length;
      
      // We need to add rating fields to User model if we want to store them there
      // For now, we just return the review
    }

    res.status(201).json(review);
  } catch (error: any) {
    res.status(400).json({ message: error.message });
  }
});

export default router;
