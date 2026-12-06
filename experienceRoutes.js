const express = require('express');
const experienceController = require('../controllers/experienceController');
const { requireAdmin } = require('../middleware/auth');
const { validateUuidParam } = require('../middleware/validate');

const router = express.Router();

router.get('/', experienceController.listExperience);
router.post('/', requireAdmin, experienceController.createExperience);
router.put('/:id', requireAdmin, validateUuidParam('id'), experienceController.updateExperience);
router.delete('/:id', requireAdmin, validateUuidParam('id'), experienceController.deleteExperience);

module.exports = router;
