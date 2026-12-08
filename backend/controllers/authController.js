const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const Customer = require('../models/Customer');
const AppError = require('../utils/AppError');

exports.register = async (req, res, next) => {
  try {
    const { name, email, password, phone } = req.body;
    if (!password || password.length < 6) {
      throw new AppError('Password must be at least 6 characters', 400);
    }
    const hash = await bcrypt.hash(password, 10);
    // role is NEVER read from the body: always 'customer'
    const customer = await Customer.create({ name, email, password: hash, phone, role: 'customer' });
    res.status(201).json({
      success: true,
      data: { id: customer._id, name: customer.name, email: customer.email, phone: customer.phone, role: customer.role },
    });
  } catch (err) {
    next(err);
  }
};

exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) throw new AppError('Email and password are required', 400);

    const customer = await Customer.findOne({ email: String(email).toLowerCase() }).select('+password');
    const ok = customer && (await bcrypt.compare(password, customer.password));
    if (!ok) throw new AppError('Invalid email or password', 401);

    const token = jwt.sign({ id: customer._id, role: customer.role }, process.env.JWT_SECRET, { expiresIn: '1h' });
    res.status(200).json({
      success: true,
      token,
      customer: { id: customer._id, name: customer.name, email: customer.email, role: customer.role },
    });
  } catch (err) {
    next(err);
  }
};
