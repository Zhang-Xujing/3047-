var express = require('express');
var router = express.Router();

const { connectToDB, ObjectId } = require('../utils/db');

// Read（查询列表）：GET http://localhost:3000/api/bookings (例如 ?page=1&perPage=10)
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

// Create（新增预约）：POST http://localhost:3000/api/bookings
router.post('/', async function (req, res) {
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
    res.status(400).json({ message: err.message });
  }
});

// Read（查询单条）：GET http://localhost:3000/api/bookings/:id
router.get('/:id', async function (req, res) {
  try {
    const id = new ObjectId(req.params.id);
    const db = await connectToDB();
    const booking = await db.collection('bookings').findOne({ _id: id });
    if (booking) {
      res.json(booking);
    } else {
      res.status(404).json({ message: 'Booking not found' });
    }
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// Update（修改预约）：PATCH http://localhost:3000/api/bookings/:id
router.patch('/:id', async function (req, res) {
  try {
    const id = new ObjectId(req.params.id);
    const db = await connectToDB();
    const booking = { ...req.body };
    if (booking.numTickets !== undefined || booking.ticketQuantity !== undefined) {
      const numTickets = parseInt(booking.numTickets ?? booking.ticketQuantity, 10);
      booking.numTickets = Number.isNaN(numTickets) ? null : numTickets;
    }
    if (booking.terms !== undefined) {
      booking.terms = Boolean(booking.terms);
    }
    booking.modified_at = new Date();
    delete booking.ticketQuantity;
    delete booking.password;
    delete booking._id;
    delete booking.created_at;

    const result = await db.collection('bookings').updateOne({ _id: id }, { $set: booking });
    if (result.matchedCount > 0) {
      res.status(200).json({ message: 'Booking updated' });
    } else {
      res.status(404).json({ message: 'Booking not found' });
    }
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// Delete（删除预约）：DELETE http://localhost:3000/api/bookings/:id
router.delete('/:id', async function (req, res) {
  try {
    const id = new ObjectId(req.params.id);
    const db = await connectToDB();
    const result = await db.collection('bookings').deleteOne({ _id: id });
    if (result.deletedCount > 0) {
      res.status(200).json({ message: 'Booking deleted' });
    } else {
      res.status(404).json({ message: 'Booking not found' });
    }
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

module.exports = router;
