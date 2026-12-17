const { ApiError } = require('../middleware/error.middleware');
const Sport = require('../models/Sport');

function list(req, res, next) {
  try {
    res.json(Sport.all());
  } catch (err) {
    next(err);
  }
}

function getBySlug(req, res, next) {
  try {
    const sport = Sport.findBySlug(req.params.slug);
    if (!sport) throw new ApiError(404, `No sport found for slug "${req.params.slug}"`);

    res.json({
      sport,
      coaches: Sport.coachesFor(sport.id),
      events: Sport.eventsFor(sport.id),
    });
  } catch (err) {
    next(err);
  }
}

function events(req, res, next) {
  try {
    res.json(Sport.allEvents());
  } catch (err) {
    next(err);
  }
}

module.exports = { list, getBySlug, events };
