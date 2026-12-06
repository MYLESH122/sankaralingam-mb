const express = require('express');
const rateLimit = require('express-rate-limit');
const contactController = require('../controllers/contactController');
const { requireAdmin } = require('../middleware/auth');
const { validateUuidParam } = require('../middleware/validate');

const router = express.Router();

const contactLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many messages sent from this device. Please try again in 15 minutes.' },
});

router.post('/', contactLimiter, contactController.submitMessage);
router.get('/', requireAdmin, contactController.listMessages);
router.patch('/:id/read', requireAdmin, validateUuidParam('id'), contactController.toggleMessageRead);
router.delete('/:id', requireAdmin, validateUuidParam('id'), contactController.deleteMessage);

module.exports = router;
