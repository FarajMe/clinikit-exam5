const availabilityService = require('../services/availability.service');

exports.getAvailability = async (req, res, next) => {
  try {
    const { doctorId, date } = req.query;
    const slotMinutes = parseInt(req.query.slotMinutes) || 30;

    const slots = await availabilityService.getAvailability({
      doctorId: parseInt(doctorId),
      date,
      slotMinutes
    });

    res.json(slots);
  } catch (error) {
    next(error);
  }
};