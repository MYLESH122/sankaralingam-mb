const express = require('express');
const skillsController = require('../controllers/skillsController');
const { requireAdmin } = require('../middleware/auth');
const { validateUuidParam } = require('../middleware/validate');

const router = express.Router();

router.get('/', skillsController.listSkills);
router.post('/', requireAdmin, skillsController.createSkill);
router.put('/:id', requireAdmin, validateUuidParam('id'), skillsController.updateSkill);
router.delete('/:id', requireAdmin, validateUuidParam('id'), skillsController.deleteSkill);

module.exports = router;
