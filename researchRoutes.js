const express = require('express');
const researchController = require('../controllers/researchController');
const { requireAdmin } = require('../middleware/auth');
const { validateUuidParam } = require('../middleware/validate');

const router = express.Router();

router.get('/', researchController.listResearch);
router.post('/', requireAdmin, researchController.createResearch);
router.put('/:id', requireAdmin, validateUuidParam('id'), researchController.updateResearch);
router.delete('/:id', requireAdmin, validateUuidParam('id'), researchController.deleteResearch);

module.exports = router;
