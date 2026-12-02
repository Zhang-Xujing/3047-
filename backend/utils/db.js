const path = require('node:path');
const dns = require('node:dns');
const { MongoClient, ObjectId } = require('mongodb');

require('dotenv').config({ path: path.join(__dirname, '..', '.env'), quiet: true });

const uri = process.env.MONGODB_URI || 'mongodb://localhost:27017';
if (uri.startsWith('mongodb+srv://')) {
    dns.setServers(['1.1.1.1', '1.0.0.1']);
}
const client = new MongoClient(uri, { serverSelectionTimeoutMS: 5000 });

async function connectToDB() {
    const connectedClient = await client.connect();
    return connectedClient.db('bookingsDB');
}

async function shutdown() {
    try {
        await client.close();
    } finally {
        process.exit(0);
    }
}

process.once('SIGINT', shutdown);
process.once('SIGTERM', shutdown);

module.exports = { connectToDB, ObjectId };
