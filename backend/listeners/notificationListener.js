const parcelEvents = require('../events/parcelEvents');

parcelEvents.on('parcel-booked', async ({ trackingId, destinationCity, customerEmail }) => {
  try {
    console.log(
      `[NOTIFY] start [${new Date().toISOString()}] Sending SMS notification for parcel ${trackingId} to ${customerEmail || 'customer'} (destination: ${destinationCity})`
    );
    await new Promise((resolve) => setTimeout(resolve, 2000));
    console.log(
      `[NOTIFY] done [${new Date().toISOString()}] SMS notification sent for parcel ${trackingId}`
    );
  } catch (err) {
    console.error(`[NOTIFY] error [${new Date().toISOString()}]:`, err.message);
  }
});
