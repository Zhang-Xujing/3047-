var express = require('express');
var router = express.Router();
const { connectToDB } = require('../utils/db');

/* GET home page. */
router.get('/', function(req, res, next) {
  res.render('index', { title: 'Express' });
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
