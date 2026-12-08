const NodeCache = require('node-cache');
// One shared in-memory cache, 60-second TTL
module.exports = new NodeCache({ stdTTL: 60 });
