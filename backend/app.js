const express = require('express');
const cors = require('cors');
const requestLogger = require('./middleware/requestLogger');
const notFound = require('./middleware/notFound');
const errorHandler = require('./middleware/errorHandler');

const app = express();

app.use(requestLogger);                                   // 1. global logger
app.use(cors({ exposedHeaders: ['X-Cache'] }));
app.use(express.json());                                  // 2. body parser

app.use('/api/v1/auth', require('./routes/authRoutes'));
app.use('/api/v1/hubs', require('./routes/hubRoutes'));
app.use('/api/v1/parcels', require('./routes/parcelRoutes'));

app.use(notFound);                                        // 3. 404
app.use(errorHandler);                                    // 4. error handler (last)

module.exports = app;
