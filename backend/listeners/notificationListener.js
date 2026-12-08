const parcelEvents = require('../events/parcelEvents');

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

parcelEvents.on('parcel-booked', async ({ trackingId, destinationCity, email }) => {
  try {
    console.log(`[NOTIFY] start  ${new Date().toISOString()} -> ${email} | ${trackingId} to ${destinationCity}`);
    await delay(2000); // simulate a slow SMS gateway
    console.log(`[NOTIFY] done   ${new Date().toISOString()} -> SMS sent for ${trackingId}`);
  } catch (err) {
    // never crash the server because of a notification failure
    console.error('[NOTIFY] failed:', err.message);
  }
});
