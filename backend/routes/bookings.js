var express = require('express');
var router = express.Router();

const { connectToDB } = require('../utils/db');

router.get('/', async function (req, res) {
  try {
    const db = await connectToDB();
    const query = {};
    if (req.query.email) {
      query.email = { $regex: req.query.email };
    }
    if (req.query.numTickets) {
      query.numTickets = parseInt(req.query.numTickets, 10);
    }

    const page = parseInt(req.query.page, 10) || 1;
    const perPage = parseInt(req.query.perPage, 10) || 10;
    const skip = (page - 1) * perPage;

    const collection = db.collection('bookings');
    const bookings = await collection.find(query).skip(skip).limit(perPage).toArray();
    const total = await collection.countDocuments(query);

    res.json({ bookings, total, page, perPage });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

module.exports = router;
