const express = require('express');
const projectsController = require('../controllers/projectsController');
const { requireAdmin } = require('../middleware/auth');
const { uploadImage } = require('../middleware/upload');
const { validateUuidParam } = require('../middleware/validate');

const router = express.Router();

router.get('/', projectsController.listProjects);
router.post('/', requireAdmin, uploadImage.single('image'), projectsController.createProject);
router.put('/:id', requireAdmin, validateUuidParam('id'), uploadImage.single('image'), projectsController.updateProject);
router.delete('/:id', requireAdmin, validateUuidParam('id'), projectsController.deleteProject);

module.exports = router;
