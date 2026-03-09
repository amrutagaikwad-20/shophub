require('dotenv').config();
const mongoose = require('mongoose');
const fs = require('fs');
const csv = require('csv-parser');
const Product = require('./models/Product');
const User = require('./models/User');

mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log('Connected to MongoDB'))
  .catch(err => { console.error(err); process.exit(1); });

const products = new Map(); // use a Map to avoid duplicates (by name)

fs.createReadStream('customer_shopping_behavior -Data set.csv')
  .pipe(csv())
  .on('data', (row) => {
    const name = row['Item Purchased']?.trim();
    const category = row['Category']?.trim();
    const price = parseFloat(row['Purchase Amount (USD)']) || 0;
    const rating = parseFloat(row['Review Rating']) || 4.5;

    if (name && category && !products.has(name)) {
      // Generate image URL based on category
      const categoryImages = {
        'Clothing': 'https://picsum.photos/300/300?random=1',
        'Footwear': 'https://picsum.photos/300/300?random=2',
        'Accessories': 'https://picsum.photos/300/300?random=3',
        'Outerwear': 'https://picsum.photos/300/300?random=4',
        'Books': 'https://picsum.photos/300/300?random=5',
        'Electronics': 'https://picsum.photos/300/300?random=6',
        'Home': 'https://picsum.photos/300/300?random=7',
        'Sports': 'https://picsum.photos/300/300?random=8'
      };
      const imageUrl = categoryImages[category] || 'https://picsum.photos/300/300?random=9';

      products.set(name, {
        name,
        category,
        price,
        stock: Math.floor(Math.random() * 50) + 10, // random stock
        icon: '📦',
        image: imageUrl,
        rating: isNaN(rating) ? 4.5 : rating,
        badge: null
      });
    }
  })
  .on('end', async () => {
    const productArray = Array.from(products.values());
    await Product.deleteMany({});
    await Product.insertMany(productArray);
    console.log(`Inserted ${productArray.length} products`);

    // Create default users if they don't exist
    const adminExists = await User.findOne({ username: 'admin' });
    if (!adminExists) {
      await User.create({ username: 'admin', password: 'admin123', role: 'admin' });
    }
    const customerExists = await User.findOne({ username: 'customer' });
    if (!customerExists) {
      await User.create({ username: 'customer', password: 'pass123', role: 'customer' });
    }
    console.log('Default users created');
    mongoose.disconnect();
  });