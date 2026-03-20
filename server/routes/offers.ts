import express from 'express';
import Offer from '../models/Offer';
import { authenticate, authorize } from '../middleware/auth';

const router = express.Router();

// Get all active offers
router.get('/', async (req, res) => {
  try {
    const offers = await Offer.findAll({
      where: { isActive: true },
      order: [['createdAt', 'DESC']]
    });
    res.json(offers);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching offers' });
  }
});

// Admin: Get all offers (including inactive)
router.get('/admin', authenticate, authorize(['admin']), async (req, res) => {
  try {
    const offers = await Offer.findAll({
      order: [['createdAt', 'DESC']]
    });
    res.json(offers);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching offers' });
  }
});

// Admin: Create offer
router.post('/', authenticate, authorize(['admin']), async (req, res) => {
  try {
    const offer = await Offer.create(req.body);
    res.status(201).json(offer);
  } catch (error) {
    res.status(400).json({ message: 'Error creating offer' });
  }
});

// Admin: Update offer
router.put('/:id', authenticate, authorize(['admin']), async (req, res) => {
  try {
    const offer = await Offer.findByPk(req.params.id);
    if (!offer) return res.status(404).json({ message: 'Offer not found' });
    
    await offer.update(req.body);
    res.json(offer);
  } catch (error) {
    res.status(400).json({ message: 'Error updating offer' });
  }
});

// Admin: Delete offer
router.delete('/:id', authenticate, authorize(['admin']), async (req, res) => {
  try {
    const offer = await Offer.findByPk(req.params.id);
    if (!offer) return res.status(404).json({ message: 'Offer not found' });
    
    await offer.destroy();
    res.json({ message: 'Offer deleted' });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting offer' });
  }
});

export default router;
