const { Router } = require('express');
const { list, getBySlug, events } = require('../controllers/sports.controller');

const router = Router();

router.get('/', list);
router.get('/events', events);
router.get('/:slug', getBySlug);

module.exports = router;
