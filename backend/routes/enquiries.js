import express from 'express';
import Enquiry from '../models/Enquiry.js';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();

// Get all enquiries
router.get('/', authenticateToken, async (req, res) => {
  try {
    const enquiries = await Enquiry.find()
      .populate('takenBy', 'name email')
      .populate('followUp', 'name email')
      .sort({ enquiryDate: -1 });
    
    res.json(enquiries);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get single enquiry
router.get('/:id', authenticateToken, async (req, res) => {
  try {
    const enquiry = await Enquiry.findById(req.params.id)
      .populate('takenBy', 'name email')
      .populate('followUp', 'name email');
    
    if (!enquiry) {
      return res.status(404).json({ message: 'Enquiry not found' });
    }
    
    res.json(enquiry);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Create enquiry
router.post('/', authenticateToken, async (req, res) => {
  try {
    const enquiry = new Enquiry({
      ...req.body,
      takenBy: req.user.userId,
      followUp: req.user.userId // Initially set to the same staff member
    });
    await enquiry.save();
    
    const populatedEnquiry = await Enquiry.findById(enquiry._id)
      .populate('takenBy', 'name email')
      .populate('followUp', 'name email');
    
    res.status(201).json(populatedEnquiry);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Update enquiry
router.put('/:id', authenticateToken, async (req, res) => {
  try {
    // Update followUp to the current user when editing
    const updateData = {
      ...req.body,
      followUp: req.user.userId
    };
    
    const enquiry = await Enquiry.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true, runValidators: true }
    )
    .populate('takenBy', 'name email')
    .populate('followUp', 'name email');
    
    if (!enquiry) {
      return res.status(404).json({ message: 'Enquiry not found' });
    }
    
    res.json(enquiry);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Delete enquiry
router.delete('/:id', authenticateToken, async (req, res) => {
  try {
    const enquiry = await Enquiry.findByIdAndDelete(req.params.id);
    
    if (!enquiry) {
      return res.status(404).json({ message: 'Enquiry not found' });
    }
    
    res.json({ message: 'Enquiry deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;

