// Loads the store catalog (same items and shelf blocks the frontend demo uses) into MongoDB.
// Usage: MONGODB_URI=... node seed.js
require("dotenv").config({ path: [".env.local", ".env"] });
const mongoose = require('mongoose');
const Item = require('./Models/item.model');
const catalog = require('../frontend/src/lib/catalog.json');

(async () => {
    await mongoose.connect(process.env.ATLAS_MONGODB_URI || process.env.MONGODB_URI);
    await Item.deleteMany({});
    await Item.insertMany(catalog.map(({ name, unit, price, block }) => ({ name, unit, price, blockNo: block })));
    console.log(`Seeded ${catalog.length} items`);
    await mongoose.disconnect();
})().catch((err) => {
    console.error(err);
    process.exit(1);
});
