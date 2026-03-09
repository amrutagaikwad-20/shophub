require('dotenv').config();
const mongoose = require('mongoose');

async function showData() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✅ Connected to MongoDB\n');

    const db = mongoose.connection.db;
    const collections = await db.listCollections().toArray();

    console.log('📊 DATABASE COLLECTIONS:\n');

    for (const collection of collections) {
      const name = collection.name;
      const count = await db.collection(name).countDocuments();
      console.log(`📁 ${name}: ${count} documents`);

      // Show first 3 documents
      const docs = await db.collection(name).find().limit(3).toArray();
      if (docs.length > 0) {
        console.log('   Sample data:');
        docs.forEach((doc, i) => {
          console.log(`   ${i + 1}. ${JSON.stringify(doc, null, 2).substring(0, 200)}...`);
        });
      }
      console.log('');
    }

    mongoose.disconnect();
  } catch (err) {
    console.error('❌ Error:', err.message);
  }
}

showData();