import express from 'express';
import NameList from '../models/NameList.js';
import Enquiry from '../models/Enquiry.js';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();

// Get all name lists
router.get('/', authenticateToken, async (req, res) => {
  try {
    const nameLists = await NameList.find()
      .populate('bookedBy', 'name email')
      .populate('enquiryId', 'name tour')
      .sort({ bookingDate: -1 });
    
    res.json(nameLists);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get single name list
router.get('/:id', authenticateToken, async (req, res) => {
  try {
    const nameList = await NameList.findById(req.params.id)
      .populate('bookedBy', 'name email')
      .populate('enquiryId', 'name tour');
    
    if (!nameList) {
      return res.status(404).json({ message: 'Name list not found' });
    }
    
    res.json(nameList);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Create name list
router.post('/', authenticateToken, async (req, res) => {
  try {
    const { enquiryId, type, ...nameListData } = req.body;
    
    console.log('Received name list creation request:', { enquiryId, type, nameListData, userId: req.user.userId });
    
    // Validate required fields
    if (!enquiryId) {
      return res.status(400).json({ message: 'Enquiry ID is required' });
    }
    
    if (!type) {
      return res.status(400).json({ message: 'Type (Domestic/International) is required' });
    }
    
    // Check if enquiry exists
    const enquiry = await Enquiry.findById(enquiryId);
    if (!enquiry) {
      return res.status(404).json({ message: 'Enquiry not found' });
    }
    
    // Check if name list already exists for this enquiry
    const existingNameList = await NameList.findOne({ enquiryId });
    if (existingNameList) {
      return res.status(400).json({ message: 'Name list already exists for this enquiry' });
    }
    
    // Create name list
    const nameList = new NameList({
      ...nameListData,
      type,
      enquiryId,
      bookedBy: req.user.userId
    });
    
    console.log('Creating name list with data:', nameList.toObject());
    
    await nameList.save();
    
    console.log('Name list created successfully');
    
    // Update enquiry status to Booked
    enquiry.bookingStatus = 'Booked';
    await enquiry.save();
    
    console.log('Enquiry status updated to Booked');
    
    const populatedNameList = await NameList.findById(nameList._id)
      .populate('bookedBy', 'name email')
      .populate('enquiryId', 'name tour');
    
    res.status(201).json(populatedNameList);
  } catch (error) {
    console.error('Error creating name list:', error);
    
    // Handle validation errors
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map(err => err.message);
      return res.status(400).json({ 
        message: 'Validation error: ' + messages.join(', '),
        errors: messages 
      });
    }
    
    res.status(500).json({ message: error.message || 'Internal server error' });
  }
});

// Update name list
router.put('/:id', authenticateToken, async (req, res) => {
  try {
    const nameList = await NameList.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    )
    .populate('bookedBy', 'name email')
    .populate('enquiryId', 'name tour');
    
    if (!nameList) {
      return res.status(404).json({ message: 'Name list not found' });
    }
    
    res.json(nameList);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Delete name list
router.delete('/:id', authenticateToken, async (req, res) => {
  try {
    const nameList = await NameList.findById(req.params.id);
    
    if (!nameList) {
      return res.status(404).json({ message: 'Name list not found' });
    }
    
    // Update enquiry status back to Confirm
    await Enquiry.findByIdAndUpdate(
      nameList.enquiryId,
      { bookingStatus: 'Confirm' }
    );
    
    await NameList.findByIdAndDelete(req.params.id);
    
    res.json({ message: 'Name list deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;

