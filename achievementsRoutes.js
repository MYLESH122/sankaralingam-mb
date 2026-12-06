const express = require('express');
const achievementsController = require('../controllers/achievementsController');
const { requireAdmin } = require('../middleware/auth');
const { uploadMedia } = require('../middleware/upload');
const { validateUuidParam } = require('../middleware/validate');

const router = express.Router();

router.get('/', achievementsController.listAchievements);
router.post('/', requireAdmin, uploadMedia.single('file'), achievementsController.createAchievement);
router.put('/:id', requireAdmin, validateUuidParam('id'), uploadMedia.single('file'), achievementsController.updateAchievement);
router.delete('/:id', requireAdmin, validateUuidParam('id'), achievementsController.deleteAchievement);

module.exports = router;
