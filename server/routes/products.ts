import express from 'express';
import Product from '../models/Product';
import Review from '../models/Review';
import User from '../models/User';
import Order from '../models/Order';
import OrderItem from '../models/OrderItem';
import { Op } from 'sequelize';
import { authenticate, authorize } from '../middleware/auth';

const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const products = await Product.findAll({ where: { isAvailable: true } });
    res.json(products);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
});

router.get('/trending', async (req, res) => {
  try {
    const trending = await Product.findAll({
      where: { isAvailable: true },
      order: [['salesCount', 'DESC']],
      limit: 8
    });
    res.json(trending);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const product = await Product.findByPk(req.params.id, {
      include: [{ model: Review, as: 'reviews', include: [{ model: User, as: 'user', attributes: ['name'] }] }]
    });
    if (!product) return res.status(404).json({ message: 'Product not found' });
    
    // Increment impressions
    await product.increment('impressions');
    
    res.json(product);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
});

router.post('/', authenticate, authorize(['admin']), async (req, res) => {
  try {
    const product = await Product.create(req.body);
    res.status(201).json(product);
  } catch (error: any) {
    res.status(400).json({ message: error.message });
  }
});

router.put('/:id', authenticate, authorize(['admin']), async (req, res) => {
  try {
    const product = await Product.findByPk(req.params.id);
    if (!product) return res.status(404).json({ message: 'Product not found' });
    await product.update(req.body);
    res.json(product);
  } catch (error: any) {
    res.status(400).json({ message: error.message });
  }
});

router.delete('/:id', authenticate, authorize(['admin']), async (req, res) => {
  try {
    const product = await Product.findByPk(req.params.id);
    if (!product) return res.status(404).json({ message: 'Product not found' });
    await product.destroy();
    res.json({ message: 'Product deleted' });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
});

// Review Routes
router.get('/:id/can-review', authenticate, async (req: any, res) => {
  try {
    const productId = req.params.id;
    const userId = req.user.id;
    const { orderId } = req.query;

    const whereClause: any = { userId, status: 'delivered' };
    if (orderId) {
      whereClause.id = orderId;
    }

    const order = await Order.findOne({
      where: whereClause,
      include: [{
        model: OrderItem,
        as: 'items',
        where: { productId }
      }],
      order: [['createdAt', 'DESC']]
    });

    if (!order) {
      return res.json({ canReview: false, message: orderId ? 'This product was not found in the specified delivered order.' : 'You can only review products from delivered orders.' });
    }

    // Check if already reviewed for this order
    const existingReview = await Review.findOne({
      where: { userId, productId, orderId: order.id }
    });

    if (existingReview) {
      return res.json({ canReview: false, message: 'You have already reviewed this product for this order.' });
    }

    res.json({ canReview: true, orderId: order.id });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
});

router.get('/:id/related', async (req, res) => {
  try {
    const product = await Product.findByPk(req.params.id);
    if (!product) return res.status(404).json({ message: 'Product not found' });

    const related = await Product.findAll({
      where: {
        category: product.category,
        id: { [Op.ne]: product.id },
        isAvailable: true
      },
      limit: 6
    });
    res.json(related);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
});

router.post('/:id/reviews', authenticate, async (req: any, res) => {
  try {
    const { rating, comment, suggestion, orderId } = req.body;
    const productId = req.params.id;
    const userId = req.user.id;

    // If orderId is provided, verify it
    // If not, try to find a delivered order that hasn't been reviewed yet
    let targetOrderId = orderId;

    if (!targetOrderId) {
      const order = await Order.findOne({
        where: { userId, status: 'delivered' },
        include: [{
          model: OrderItem,
          as: 'items',
          where: { productId }
        }],
        order: [['createdAt', 'DESC']]
      });

      if (!order) {
        return res.status(403).json({ message: 'You can only review products from delivered orders.' });
      }
      targetOrderId = order.id;
    } else {
      const order = await Order.findOne({
        where: { id: targetOrderId, userId, status: 'delivered' },
        include: [{
          model: OrderItem,
          as: 'items',
          where: { productId }
        }]
      });

      if (!order) {
        return res.status(403).json({ message: 'Invalid order or order not delivered.' });
      }
    }

    // Check if already reviewed for this order
    const existingReview = await Review.findOne({
      where: { userId, productId, orderId: targetOrderId }
    });

    if (existingReview) {
      return res.status(400).json({ message: 'You have already reviewed this product for this order.' });
    }

    const review = await Review.create({
      productId,
      userId,
      orderId: targetOrderId,
      rating,
      comment,
      suggestion
    });

    // Update product average rating and review count
    const product = await Product.findByPk(productId);
    if (product) {
      const reviews = await Review.findAll({ where: { productId } });
      const avgRating = reviews.reduce((acc, r) => acc + r.rating, 0) / reviews.length;
      await product.update({
        averageRating: avgRating,
        reviewCount: reviews.length
      });
    }

    res.status(201).json(review);
  } catch (error: any) {
    res.status(400).json({ message: error.message });
  }
});

export default router;
