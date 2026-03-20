import express from 'express';
import ContactMessage from '../models/ContactMessage';

const router = express.Router();

// Submit a contact message
router.post('/', async (req, res) => {
  try {
    const { name, email, subject, message } = req.body;

    if (!name || !email || !subject || !message) {
      return res.status(400).json({ message: 'All fields are required' });
    }

    const newMessage = await ContactMessage.create({
      name,
      email,
      subject,
      message,
    });

    res.status(201).json({
      message: 'Your message has been received. We will get back to you soon!',
      data: newMessage,
    });
  } catch (error) {
    console.error('Error submitting contact message:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// Admin: Get all contact messages (protected route)
// router.get('/', authenticate, isAdmin, async (req, res) => { ... });

export default router;
