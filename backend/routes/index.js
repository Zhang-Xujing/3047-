var express = require('express');
var router = express.Router();
const { connectToDB } = require('../utils/db');

/* GET home page. */
router.get('/', function(req, res, next) {
  res.render('index', { title: 'Express' });
});

/* Handle the Form */
router.post('/booking', async function (req, res) {
  try {
    const db = await connectToDB();
    const booking = { ...req.body };
    const numTickets = parseInt(booking.numTickets ?? booking.ticketQuantity, 10);
    booking.numTickets = Number.isNaN(numTickets) ? null : numTickets;
    booking.terms = Boolean(booking.terms);
    booking.created_at = new Date();
    delete booking.ticketQuantity;
    delete booking.password;
    delete booking._id;

    const result = await db.collection('bookings').insertOne(booking);
    res.status(201).json({ id: result.insertedId });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

/* Display all Bookings */
router.get('/booking', async function (req, res) {
  try {
    const db = await connectToDB();
    const bookings = await db.collection('bookings').find().toArray();
    res.render('bookings', { bookings });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
