import express from 'express';
import User from '../models/User';
import Order from '../models/Order';
import Product from '../models/Product';
import Review from '../models/Review';
import DeliveryReview from '../models/DeliveryReview';
import ContactMessage from '../models/ContactMessage';
import AppSetting from '../models/AppSetting';
import { Op } from 'sequelize';
import * as XLSX from 'xlsx';
import bcrypt from 'bcryptjs';
import { authenticate, authorize } from '../middleware/auth';

const router = express.Router();

// Get all reviews
router.get('/reviews', authenticate, authorize(['admin']), async (req, res) => {
  try {
    const reviews = await Review.findAll({
      include: [
        { model: User, as: 'user', attributes: ['name', 'email'] },
        { model: Product, as: 'product', attributes: ['name'] }
      ],
      order: [['createdAt', 'DESC']]
    });
    res.json(reviews);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
});

// Delete a review
router.delete('/reviews/:id', authenticate, authorize(['admin']), async (req, res) => {
  try {
    const { id } = req.params;
    const review = await Review.findByPk(id);
    if (!review) {
      return res.status(404).json({ message: 'Review not found' });
    }

    const productId = review.productId;
    await review.destroy();

    // Recalculate product rating
    const product = await Product.findByPk(productId);
    if (product) {
      const reviews = await Review.findAll({ where: { productId } });
      const totalReviews = reviews.length;
      const averageRating = totalReviews > 0 
        ? reviews.reduce((acc, r) => acc + r.rating, 0) / totalReviews 
        : 0;
      
      await product.update({
        averageRating,
        reviewCount: totalReviews
      });
    }

    res.json({ message: 'Review deleted successfully' });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
});

// Get all users
router.get('/users', async (req, res) => {
  try {
    const users = await User.findAll({
      attributes: { exclude: ['password', 'resetPasswordToken', 'resetPasswordExpires'] }
    });
    res.json(users);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
});

// Update user (block/unblock or edit)
router.put('/users/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { name, email, phone, role, isBlocked } = req.body;
    const user = await User.findByPk(id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    user.name = name !== undefined ? name : user.name;
    user.email = email !== undefined ? email : user.email;
    user.phone = phone !== undefined ? phone : user.phone;
    user.role = role !== undefined ? role : user.role;
    user.isBlocked = isBlocked !== undefined ? isBlocked : user.isBlocked;
    
    await user.save();
    res.json({ message: 'User updated successfully', user });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
});

// Get all delivery partners
router.get('/delivery-partners', async (req, res) => {
  try {
    const partners = await User.findAll({
      where: { role: 'delivery' },
      attributes: ['id', 'name', 'email', 'phone', 'isBlocked']
    });
    res.json(partners);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
});

// Create delivery partner
router.post('/delivery-partners', async (req, res) => {
  try {
    const { name, email, phone, password } = req.body;
    
    const existingUser = await User.findOne({ where: { email } });
    if (existingUser) {
      return res.status(400).json({ message: 'Email already in use' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    
    const partner = await User.create({
      name,
      email,
      phone,
      password: hashedPassword,
      role: 'delivery',
      address: 'Delivery Partner'
    });
    
    res.status(201).json({ message: 'Delivery partner created successfully', partner });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
});

// Export Users to Excel
router.get('/users/export', async (req, res) => {
  try {
    const users = await User.findAll({
      attributes: ['id', 'name', 'email', 'phone', 'role', 'address', 'isBlocked', 'createdAt'],
      raw: true
    });

    const worksheet = XLSX.utils.json_to_sheet(users);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Users");
    
    const buffer = XLSX.write(workbook, { type: 'buffer', bookType: 'xlsx' });
    
    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', 'attachment; filename=users.xlsx');
    res.send(buffer);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
});

// Import Users from Excel (JSON payload from frontend)
router.post('/users/import', async (req, res) => {
  try {
    const { users } = req.body;
    if (!Array.isArray(users)) {
      return res.status(400).json({ message: 'Invalid data format' });
    }

    // Basic validation and bulk create
    const usersToCreate = users.map(u => ({
      name: u.name,
      email: u.email,
      phone: u.phone?.toString(),
      role: u.role || 'user',
      password: u.password || 'default123', // In real app, force reset or send email
      address: u.address
    }));

    await User.bulkCreate(usersToCreate, { ignoreDuplicates: true });
    res.json({ message: `${usersToCreate.length} users imported successfully` });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
});

// Export Orders to Excel
router.get('/orders/export', async (req, res) => {
  try {
    const orders = await Order.findAll({
      include: [{ model: User, as: 'customer', attributes: ['name', 'email'] }],
      raw: true,
      nest: true
    });

    const flattenedOrders = orders.map(o => ({
      ID: o.id,
      Customer: o.customer?.name,
      Email: o.customer?.email,
      Amount: o.totalAmount,
      Status: o.status,
      Payment: o.paymentStatus,
      Date: o.createdAt
    }));

    const worksheet = XLSX.utils.json_to_sheet(flattenedOrders);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Orders");
    
    const buffer = XLSX.write(workbook, { type: 'buffer', bookType: 'xlsx' });
    
    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', 'attachment; filename=orders.xlsx');
    res.send(buffer);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
});

// Get analytics
router.get('/analytics', async (req, res) => {
  try {
    const totalOrders = await Order.count();
    const totalRevenue = await Order.sum('totalAmount') || 0;
    const totalUsers = await User.count();
    const totalProducts = await Product.count();

    // Monthly revenue (last 6 months)
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

    const orders = await Order.findAll({
      where: {
        createdAt: { [Op.gte]: sixMonthsAgo }
      }
    });

    const monthlyRevenue = orders.reduce((acc: any, order: any) => {
      const month = new Date(order.createdAt).toLocaleString('default', { month: 'short' });
      acc[month] = (acc[month] || 0) + order.totalAmount;
      return acc;
    }, {});

    res.json({
      stats: {
        totalOrders,
        totalRevenue,
        totalUsers,
        totalProducts
      },
      monthlyRevenue
    });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
});

// Get all contact messages
router.get('/contact-messages', authenticate, authorize(['admin']), async (req, res) => {
  try {
    const messages = await ContactMessage.findAll({
      order: [['createdAt', 'DESC']]
    });
    res.json(messages);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
});

// Get delivery partner analytics
router.get('/delivery-analytics', authenticate, authorize(['admin']), async (req, res) => {
  try {
    const partners = await User.findAll({
      where: { role: 'delivery' },
      attributes: ['id', 'name']
    });

    const analytics = await Promise.all(partners.map(async (partner) => {
      const orders = await Order.findAll({
        where: { deliveryPartnerId: partner.id, status: 'delivered' }
      });

      const totalDeliveries = orders.length;
      let totalDeliveryTime = 0;
      let totalDistance = 0;

      orders.forEach(order => {
        const deliveryTime = order.updatedAt.getTime() - order.createdAt.getTime();
        totalDeliveryTime += deliveryTime;
        totalDistance += order.distance || 0;
      });

      const averageDeliveryTime = totalDeliveries > 0 ? (totalDeliveryTime / totalDeliveries) / 60000 : 0; // in minutes

      // Fetch ratings for this partner
      const reviews = await DeliveryReview.findAll({
        where: { deliveryPartnerId: partner.id }
      });
      const totalRating = reviews.reduce((acc, r) => acc + r.rating, 0);
      const averageRating = reviews.length > 0 ? totalRating / reviews.length : 0;

      return {
        partnerName: partner.name,
        totalDeliveries,
        averageDeliveryTime: averageDeliveryTime.toFixed(2),
        totalDistance: totalDistance.toFixed(2),
        averageRating: averageRating.toFixed(1)
      };
    }));

    res.json(analytics);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
});

// Update contact message status
router.put('/contact-messages/:id', authenticate, authorize(['admin']), async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    const message = await ContactMessage.findByPk(id);
    if (!message) {
      return res.status(404).json({ message: 'Message not found' });
    }
    message.status = status;
    await message.save();
    res.json({ message: 'Status updated successfully', data: message });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
});

// Delete contact message
router.delete('/contact-messages/:id', authenticate, authorize(['admin']), async (req, res) => {
  try {
    const { id } = req.params;
    const message = await ContactMessage.findByPk(id);
    if (!message) {
      return res.status(404).json({ message: 'Message not found' });
    }
    await message.destroy();
    res.json({ message: 'Message deleted successfully' });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
});

// Settings Routes
router.get('/settings', async (req, res) => {
  try {
    const settings = await AppSetting.findAll();
    const settingsMap = settings.reduce((acc: any, s) => {
      acc[s.key] = s.value;
      return acc;
    }, {});
    res.json(settingsMap);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
});

router.post('/settings', async (req, res) => {
  try {
    const { settings } = req.body;
    for (const [key, value] of Object.entries(settings)) {
      await AppSetting.upsert({ key, value });
    }
    res.json({ message: 'Settings updated successfully' });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
});

export default router;
