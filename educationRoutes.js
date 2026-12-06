const express = require('express');
const educationController = require('../controllers/educationController');
const { requireAdmin } = require('../middleware/auth');
const { validateUuidParam } = require('../middleware/validate');

const router = express.Router();

router.get('/', educationController.listEducation);
router.post('/', requireAdmin, educationController.createEducation);
router.put('/:id', requireAdmin, validateUuidParam('id'), educationController.updateEducation);
router.delete('/:id', requireAdmin, validateUuidParam('id'), educationController.deleteEducation);

module.exports = router;
