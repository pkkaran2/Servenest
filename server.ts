import express from 'express';
import path from 'path';
import http from 'http';
import { Server } from 'socket.io';
import cors from 'cors';
import dotenv from 'dotenv';
import { createServer as createViteServer } from 'vite';
import bcrypt from 'bcryptjs';
import { DataTypes } from 'sequelize';
import sequelize from './server/config/db';
import User from './server/models/User';
import Product from './server/models/Product';
import Review from './server/models/Review';
import AppSetting from './server/models/AppSetting';
import Order from './server/models/Order';
import OrderItem from './server/models/OrderItem';
import Notification from './server/models/Notification';
import ContactMessage from './server/models/ContactMessage';
import Offer from './server/models/Offer';
import DeliveryReview from './server/models/DeliveryReview';

// Routes
import authRoutes from './server/routes/auth';
import productRoutes from './server/routes/products';
import orderRoutes from './server/routes/orders';
import adminRoutes from './server/routes/admin';
import notificationRoutes from './server/routes/notifications';
import contactRoutes from './server/routes/contact';
import offerRoutes from './server/routes/offers';
import deliveryReviewRoutes from './server/routes/deliveryReviews';

dotenv.config();

async function startServer() {
  const app = express();
  const server = http.createServer(app);
  const PORT = Number(process.env.PORT) || 3000;

  // Socket.io setup
  const io = new Server(server, {
    cors: {
      origin: '*',
      methods: ['GET', 'POST']
    }
  });

  app.use(cors());
  app.use(express.json({ limit: '50mb' }));
  app.use(express.urlencoded({ limit: '50mb', extended: true }));

  // API Routes
  app.use('/api/auth', authRoutes);
  app.use('/api/products', productRoutes);
  app.use('/api/orders', orderRoutes);
  app.use('/api/admin', adminRoutes);
  app.use('/api/notifications', notificationRoutes);
  app.use('/api/contact', contactRoutes);
  app.use('/api/offers', offerRoutes);
  app.use('/api/delivery-reviews', deliveryReviewRoutes);

  // Database Sync
  try {
    await sequelize.authenticate();
    console.log('Database connected...');
    
    // Manual column addition if missing
    const queryInterface = sequelize.getQueryInterface();
    const tables = await queryInterface.showAllTables();
    
    if (tables.includes('orders')) {
      const tableDescription = await queryInterface.describeTable('orders');
      if (!tableDescription.lat) {
        await queryInterface.addColumn('orders', 'lat', { type: DataTypes.FLOAT, allowNull: true });
      }
      if (!tableDescription.lng) {
        await queryInterface.addColumn('orders', 'lng', { type: DataTypes.FLOAT, allowNull: true });
      }
    }
    
    if (tables.includes('users')) {
      const tableDescription = await queryInterface.describeTable('users');
      if (!tableDescription.lat) {
        await queryInterface.addColumn('users', 'lat', { type: DataTypes.FLOAT, allowNull: true });
      }
      if (!tableDescription.lng) {
        await queryInterface.addColumn('users', 'lng', { type: DataTypes.FLOAT, allowNull: true });
      }
    }

    await sequelize.sync({ alter: true });
    console.log('Models synced...');

    // Seed Default App Settings
    const settings = [
      { key: 'orders_enabled', value: true },
      { key: 'order_start_time', value: '09:00' },
      { key: 'order_end_time', value: '22:00' },
      { key: 'maintenance_mode', value: false },
      { key: 'gst_percentage', value: 5 },
      { key: 'other_fees', value: 10 },
      { key: 'delivery_price_per_km', value: 15 },
      { key: 'shop_latitude', value: 20.2961 }, // Bhubaneswar center
      { key: 'shop_longitude', value: 85.8245 },
      { key: 'admin_notification_mobile', value: '9876543210' },
    ];

    for (const setting of settings) {
      const exists = await AppSetting.findOne({ where: { key: setting.key } });
      if (!exists) {
        await AppSetting.create(setting);
      }
    }
    console.log('App settings seeded...');

    // Seed Default Admin
    const adminExists = await User.findOne({ where: { role: 'admin' } });
    if (!adminExists) {
      const hashedPassword = await bcrypt.hash('admin123', 10);
      await User.create({
        name: 'System Admin',
        email: 'admin@servenest.com',
        phone: '1234567890',
        password: hashedPassword,
        role: 'admin',
        address: 'ServeNest HQ'
      });
      console.log('Default admin created: admin@servenest.com / admin123');
    }

    // Seed some initial products if none exist
    const productsCount = await Product.count();
    if (productsCount < 12) {
      await Product.destroy({ where: {} }); // Clear existing to avoid duplicates
      await Product.bulkCreate([
        { 
          name: 'Odia Dalma', 
          price: 180, 
          category: 'Traditional Odia', 
          description: 'Traditional Odia lentil and vegetable stew, slow-cooked with aromatic spices and roasted cumin.', 
          image: 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=800&q=80',
          images: [
            'https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=800&q=80',
            'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=800&q=80'
          ],
          metaTitle: 'Authentic Odia Dalma',
          metaDescription: 'Order the best traditional Odia Dalma in Bhubaneswar. Healthy, nutritious, and packed with authentic flavors.'
        },
        { 
          name: 'Chhena Poda', 
          price: 120, 
          category: 'Desserts', 
          description: 'The legendary roasted cheese dessert of Odisha, caramelized to perfection with a smoky flavor.', 
          image: 'https://images.unsplash.com/photo-1589119678537-919afaf88061?auto=format&fit=crop&w=800&q=80',
          images: [
            'https://images.unsplash.com/photo-1589119678537-919afaf88061?auto=format&fit=crop&w=800&q=80',
            'https://images.unsplash.com/photo-1551024601-bec78aea704b?auto=format&fit=crop&w=800&q=80'
          ],
          metaTitle: 'Famous Chhena Poda',
          metaDescription: 'Satisfy your sweet tooth with authentic Nayagarh style Chhena Poda delivered to your doorstep.'
        },
        { 
          name: 'Pakhala Bhata', 
          price: 150, 
          category: 'Traditional Odia', 
          description: 'Fermented rice served with fried fish, saga, and roasted vegetables. Perfect for summer days.', 
          image: 'https://images.unsplash.com/photo-1626777552726-4a6b54c97e46?auto=format&fit=crop&w=800&q=80',
          images: [
            'https://images.unsplash.com/photo-1626777552726-4a6b54c97e46?auto=format&fit=crop&w=800&q=80',
            'https://images.unsplash.com/photo-1536304929831-ee1ca9d44906?auto=format&fit=crop&w=800&q=80'
          ],
          metaTitle: 'Traditional Pakhala Bhata Thali',
          metaDescription: 'Beat the heat with our special Pakhala Bhata thali, complete with traditional Odia side dishes.'
        },
        { 
          name: 'Mutton Kassa', 
          price: 450, 
          category: 'Traditional Odia', 
          description: 'Slow-cooked tender mutton in a rich, spicy gravy. A Sunday special in every Bhubaneswar household.', 
          image: 'https://images.unsplash.com/photo-1544124499-58912cbddaad?auto=format&fit=crop&w=800&q=80',
          images: [
            'https://images.unsplash.com/photo-1544124499-58912cbddaad?auto=format&fit=crop&w=800&q=80',
            'https://images.unsplash.com/photo-1603360946369-dc9bb6258143?auto=format&fit=crop&w=800&q=80'
          ]
        },
        { 
          name: 'Dahi Bara Aloodum', 
          price: 80, 
          category: 'Street Food', 
          description: 'Bhubaneswar\'s favorite street food - soft lentil dumplings soaked in yogurt, served with spicy potato curry and ghugni.', 
          image: 'https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=800&q=80',
          images: [
            'https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=800&q=80',
            'https://images.unsplash.com/photo-1589301760014-d929f39ce9b1?auto=format&fit=crop&w=800&q=80'
          ]
        },
        { 
          name: 'Chicken Dum Biryani', 
          price: 280, 
          category: 'Biryani', 
          description: 'Fragrant basmati rice layered with marinated chicken and secret spices, cooked in dum style.', 
          image: 'https://images.unsplash.com/photo-1563379091339-03b1cbb8e79a?auto=format&fit=crop&w=800&q=80',
          images: [
            'https://images.unsplash.com/photo-1563379091339-03b1cbb8e79a?auto=format&fit=crop&w=800&q=80',
            'https://images.unsplash.com/photo-1589302168068-964664d93dc0?auto=format&fit=crop&w=800&q=80'
          ]
        },
        { 
          name: 'Machha Besara', 
          price: 220, 
          category: 'Traditional Odia', 
          description: 'Fried Rohu fish cooked in a pungent and flavorful mustard gravy, a staple in Odia coastal cuisine.', 
          image: 'https://images.unsplash.com/photo-1599084993091-1cb5c0721cc6?auto=format&fit=crop&w=800&q=80',
          images: [
            'https://images.unsplash.com/photo-1599084993091-1cb5c0721cc6?auto=format&fit=crop&w=800&q=80',
            'https://images.unsplash.com/photo-1615486171448-4ffaf6816527?auto=format&fit=crop&w=800&q=80'
          ]
        },
        { 
          name: 'Rasabali', 
          price: 140, 
          category: 'Desserts', 
          description: 'Deep-fried flattened cheese patties soaked in thickened, sweetened milk. Originating from Kendrapara.', 
          image: 'https://images.unsplash.com/photo-1551024506-0cb9842cb47b?auto=format&fit=crop&w=800&q=80',
          images: [
            'https://images.unsplash.com/photo-1551024506-0cb9842cb47b?auto=format&fit=crop&w=800&q=80',
            'https://images.unsplash.com/photo-1605197132321-7082bf767f8b?auto=format&fit=crop&w=800&q=80'
          ]
        },
        { 
          name: 'Bara Ghuguni', 
          price: 60, 
          category: 'Street Food', 
          description: 'Crispy lentil fritters (Bara) served with a spicy yellow pea curry (Ghuguni). The perfect evening snack.', 
          image: 'https://images.unsplash.com/photo-1606491956689-2ea866880c84?auto=format&fit=crop&w=800&q=80',
          images: [
            'https://images.unsplash.com/photo-1606491956689-2ea866880c84?auto=format&fit=crop&w=800&q=80',
            'https://images.unsplash.com/photo-1589301760014-d929f39ce9b1?auto=format&fit=crop&w=800&q=80'
          ]
        },
        { 
          name: 'Santula', 
          price: 130, 
          category: 'Traditional Odia', 
          description: 'A healthy and lightly spiced mixed vegetable curry, tempered with garlic and green chilies.', 
          image: 'https://images.unsplash.com/photo-1546833998-877b37c2e5c6?auto=format&fit=crop&w=800&q=80',
          images: [
            'https://images.unsplash.com/photo-1546833998-877b37c2e5c6?auto=format&fit=crop&w=800&q=80',
            'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=800&q=80'
          ]
        },
        { 
          name: 'Khaja', 
          price: 160, 
          category: 'Desserts', 
          description: 'Crispy, layered sweet pastry from Puri, offered as Mahaprasad to Lord Jagannath.', 
          image: 'https://images.unsplash.com/photo-1624371414361-e670edf4898d?auto=format&fit=crop&w=800&q=80',
          images: [
            'https://images.unsplash.com/photo-1624371414361-e670edf4898d?auto=format&fit=crop&w=800&q=80',
            'https://images.unsplash.com/photo-1551024601-bec78aea704b?auto=format&fit=crop&w=800&q=80'
          ]
        },
        { 
          name: 'Chicken Kassa', 
          price: 260, 
          category: 'Traditional Odia', 
          description: 'Spicy and dry chicken curry, slow-cooked to perfection. Best enjoyed with paratha or rice.', 
          image: 'https://images.unsplash.com/photo-1604908176997-125f25cc6f3d?auto=format&fit=crop&w=800&q=80',
          images: [
            'https://images.unsplash.com/photo-1604908176997-125f25cc6f3d?auto=format&fit=crop&w=800&q=80',
            'https://images.unsplash.com/photo-1588166524941-3bf61a9c41db?auto=format&fit=crop&w=800&q=80'
          ]
        }
      ]);
      console.log('Relevant Odia dishes seeded with multiple images...');
    }

    // Seed some initial offers
    const offersCount = await Offer.count();
    if (offersCount === 0) {
      await Offer.bulkCreate([
        {
          title: 'First Order Special',
          description: 'Get 50% off on your first order up to ₹150',
          code: 'WELCOME50',
          discountPercentage: 50,
          type: 'special',
          imageUrl: 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=800&q=80'
        },
        {
          title: 'Weekend Feast',
          description: 'Flat ₹100 off on orders above ₹500',
          code: 'WEEKEND100',
          discountAmount: 100,
          type: 'special',
          imageUrl: 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&w=800&q=80'
        },
        {
          title: 'Flash Sale: Lunch Hour',
          description: '30% off on all traditional Odia thalis',
          code: 'LUNCH30',
          discountPercentage: 30,
          type: 'flash',
          imageUrl: 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=800&q=80'
        }
      ]);
      console.log('Initial offers seeded...');
    }
  } catch (err) {
    console.error('Database connection error:', err);
  }

  // Socket connection
  io.on('connection', (socket) => {
    console.log('A user connected:', socket.id);
    
    socket.on('joinOrder', (orderId) => {
      socket.join(`order_${orderId}`);
    });

    socket.on('joinUser', (userId) => {
      socket.join(`user_${userId}`);
    });

    socket.on('joinAdmin', () => {
      socket.join('admin');
    });

    socket.on('updateLocation', async (data) => {
      // Broadcast location update to admins
      io.emit('locationUpdate', data);

      // Find active orders for this delivery partner and notify specific order rooms
      try {
        const activeOrders = await Order.findAll({
          where: {
            deliveryPartnerId: data.userId,
            status: 'out_for_delivery'
          }
        });

        for (const order of activeOrders) {
          io.to(`order_${order.id}`).emit('locationUpdate', {
            ...data,
            orderId: order.id
          });
        }
      } catch (error) {
        console.error('Error broadcasting location update:', error);
      }
    });

    socket.on('disconnect', () => {
      console.log('User disconnected');
    });
  });

  // Export io for use in routes
  (global as any).io = io;

  // Vite middleware for development
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  server.listen(PORT, '0.0.0.0', () => {
    console.log(`ServeNest is live on port ${PORT}`);
  });
}

startServer();
