const Hub = require('../models/Hub');
const cache = require('../utils/cache');
const AppError = require('../utils/AppError');

const CACHE_KEY = 'hubs:all';

exports.listHubs = async (req, res, next) => {
  try {
    const cached = cache.get(CACHE_KEY);
    if (cached) {
      res.set('X-Cache', 'HIT');
      return res.status(200).json({ success: true, data: cached });
    }
    const hubs = await Hub.find().lean();
    cache.set(CACHE_KEY, hubs);
    res.set('X-Cache', 'MISS');
    res.status(200).json({ success: true, data: hubs });
  } catch (err) {
    next(err);
  }
};

exports.toggleHub = async (req, res, next) => {
  try {
    const hub = await Hub.findById(req.params.id);
    if (!hub) throw new AppError('Hub not found', 404);
    hub.isOperational = !hub.isOperational;
    await hub.save();
    cache.del(CACHE_KEY); // invalidate so next GET is a MISS
    res.status(200).json({ success: true, data: hub });
  } catch (err) {
    next(err);
  }
};
