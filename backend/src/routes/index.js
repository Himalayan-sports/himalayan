const { Router } = require('express');
const authRoutes = require('./auth.routes');
const clubRoutes = require('./club.routes');
const sportsRoutes = require('./sports.routes');
const galleryRoutes = require('./gallery.routes');

const router = Router();

router.get('/health', (req, res) => res.json({ status: 'ok' }));
router.use('/auth', authRoutes);
router.use('/club', clubRoutes);
router.use('/sports', sportsRoutes);
router.use('/gallery', galleryRoutes);

module.exports = router;
