const { Router } = require('express');
const { list, forSport } = require('../controllers/gallery.controller');

const router = Router();

router.get('/', list);
router.get('/sport/:sportId', forSport);

module.exports = router;
