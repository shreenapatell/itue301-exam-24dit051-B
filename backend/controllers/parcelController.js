const Parcel = require('../models/Parcel');
const Hub = require('../models/Hub');
const Customer = require('../models/Customer');
const AppError = require('../utils/AppError');
const calculateCharge = require('../utils/charge');
const parcelEvents = require('../events/parcelEvents');

const FLOW = ['booked', 'in-transit', 'out-for-delivery', 'delivered'];

const generateTrackingId = () => 'SP' + Date.now() + Math.floor(1000 + Math.random() * 9000);

exports.createParcel = async (req, res, next) => {
  try {
    const { originHubId, destinationCity, weightKg, serviceType = 'standard' } = req.body;

    const hub = await Hub.findById(originHubId);
    if (!hub || !hub.isOperational) {
      throw new AppError('Origin hub does not exist or is not operational', 400);
    }

    const parcel = await Parcel.create({
      trackingId: generateTrackingId(),
      customerId: req.user.id,
      originHubId,
      destinationCity,
      weightKg,
      serviceType,
      charge: calculateCharge(weightKg, serviceType), // any client-sent charge is ignored
    });

    const customer = await Customer.findById(req.user.id).lean();

    // fire-and-forget: the response does NOT wait for the notification
    parcelEvents.emit('parcel-booked', {
      trackingId: parcel.trackingId,
      destinationCity: parcel.destinationCity,
      email: customer ? customer.email : 'unknown',
    });

    res.status(201).json({ success: true, data: parcel });
  } catch (err) {
    next(err);
  }
};

exports.myParcels = async (req, res, next) => {
  try {
    const parcels = await Parcel.find({ customerId: req.user.id })
      .sort({ createdAt: -1 })
      .populate('originHubId', 'name city');
    res.status(200).json({ success: true, data: parcels });
  } catch (err) {
    next(err);
  }
};

exports.cancelParcel = async (req, res, next) => {
  try {
    const parcel = await Parcel.findById(req.params.id);
    if (!parcel) throw new AppError('Parcel not found', 404);
    if (String(parcel.customerId) !== String(req.user.id)) {
      throw new AppError('You can only cancel your own parcel', 403);
    }
    if (parcel.status !== 'booked') {
      throw new AppError('Only parcels with status "booked" can be cancelled', 400);
    }
    parcel.status = 'cancelled';
    await parcel.save();
    await parcel.populate('originHubId', 'name city');
    res.status(200).json({ success: true, data: parcel });
  } catch (err) {
    next(err);
  }
};

// Moves forward only. Optional body { status } is validated: must be exactly the next step.
exports.updateStatus = async (req, res, next) => {
  try {
    const parcel = await Parcel.findById(req.params.id);
    if (!parcel) throw new AppError('Parcel not found', 404);

    const current = FLOW.indexOf(parcel.status);
    if (current === -1) {
      throw new AppError(`Parcel is ${parcel.status} and cannot be moved`, 400);
    }
    if (current === FLOW.length - 1) {
      throw new AppError('Parcel is already delivered', 400);
    }
    const requested = req.body && req.body.status;
    if (requested !== undefined && FLOW.indexOf(requested) !== current + 1) {
      throw new AppError(
        `Invalid move: ${parcel.status} -> ${requested}. Only forward, one step at a time`,
        400
      );
    }
    parcel.status = FLOW[current + 1];
    await parcel.save();
    res.status(200).json({ success: true, data: parcel });
  } catch (err) {
    next(err);
  }
};
