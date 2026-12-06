const express = require('express');
const profileController = require('../controllers/profileController');
const { requireAdmin } = require('../middleware/auth');
const { uploadImage, uploadPdf } = require('../middleware/upload');

const router = express.Router();

router.get('/', profileController.getProfile);
router.put('/', requireAdmin, profileController.updateProfile);
router.post('/photo', requireAdmin, uploadImage.single('photo'), profileController.uploadProfilePhoto);
router.delete('/photo', requireAdmin, profileController.deleteProfilePhoto);
router.post('/resume', requireAdmin, uploadPdf.single('resume'), profileController.uploadResume);
router.delete('/resume', requireAdmin, profileController.deleteResume);

module.exports = router;
