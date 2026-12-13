const { Router } = require('express');
const { getConfig, updateConfig } = require('../controllers/club.controller');
const { requireRole } = require('../middleware/auth.middleware');

const router = Router();

router.get('/config', getConfig);
router.put('/config', requireRole('ADMIN'), updateConfig);

module.exports = router;
