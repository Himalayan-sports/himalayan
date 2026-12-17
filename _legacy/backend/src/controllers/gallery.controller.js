const Gallery = require('../models/Gallery');

function list(req, res, next) {
  try {
    res.json(Gallery.all());
  } catch (err) {
    next(err);
  }
}

function forSport(req, res, next) {
  try {
    res.json(Gallery.forSport(req.params.sportId));
  } catch (err) {
    next(err);
  }
}

module.exports = { list, forSport };
