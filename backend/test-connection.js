require('dotenv').config();
const mongoose = require('mongoose');

console.log('Testing MongoDB Connection...\n');
console.log('MONGO_URI:', process.env.MONGO_URI);
console.log('\n⏳ Attempting to connect...\n');

mongoose.connect(process.env.MONGO_URI, {
  serverSelectionTimeoutMS: 5000,
  socketTimeoutMS: 5000,
})
  .then(() => {
    console.log('✅ MongoDB Connected Successfully!\n');
    console.log('Connection Details:');
    console.log('- Database:', mongoose.connection.db.name);
    console.log('- Host:', mongoose.connection.host);
    console.log('- Port:', mongoose.connection.port);
    mongoose.disconnect();
    process.exit(0);
  })
  .catch(err => {
    console.log('❌ MongoDB Connection Failed!\n');
    console.log('Error:', err.message);
    console.log('\nTroubleshooting:');
    if (err.message.includes('ECONNREFUSED')) {
      console.log('→ Connection refused. Check:');
      console.log('  1. MongoDB server is running');
      console.log('  2. Network connectivity');
      console.log('  3. MongoDB Atlas: Cluster is active');
      console.log('  4. MongoDB Atlas: IP whitelist includes your IP (0.0.0.0/0 for testing)');
      console.log('  5. Credentials are correct');
    }
    process.exit(1);
  });
