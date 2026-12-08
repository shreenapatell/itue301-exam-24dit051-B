const router = require('express').Router();
const c = require('../controllers/parcelController');
const authGuard = require('../middleware/authGuard');
const authorize = require('../middleware/authorize');
const validateParcel = require('../middleware/validateParcel');

router.post('/', authGuard, authorize('customer'), validateParcel, c.createParcel);
router.get('/my', authGuard, authorize('customer'), c.myParcels);
router.patch('/:id/cancel', authGuard, authorize('customer'), c.cancelParcel); // owner check in controller
router.patch('/:id/status', authGuard, authorize('agent'), c.updateStatus);

module.exports = router;
