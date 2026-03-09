require('dotenv').config();
const mongoose = require('mongoose');
const Order = require('./models/Order');
const User = require('./models/User');
const Product = require('./models/Product');

async function createTestOrder() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✅ Connected to MongoDB\n');

    // Get a user
    const user = await User.findOne({ username: 'admin' });
    if (!user) {
      console.log('❌ Admin user not found');
      mongoose.disconnect();
      return;
    }

    // Get some products
    const products = await Product.find().limit(5);
    if (products.length === 0) {
      console.log('❌ No products found');
      mongoose.disconnect();
      return;
    }

    console.log('📝 Creating test order with', products.length, 'products');

    // Create an order with these products
    const items = products.map(p => ({
      product: p._id,
      quantity: Math.floor(Math.random() * 3) + 1,
      price: p.price
    }));

    const total = items.reduce((sum, item) => sum + (item.price * item.quantity), 0);

    const order = new Order({
      user: user._id,
      items,
      total,
      status: 'completed'
    });

    await order.save();
    console.log('✅ Test order created:\n');

    // Fetch and populate it
    const populatedOrder = await Order.findById(order._id)
      .populate('user', 'username')
      .populate({
        path: 'items.product',
        select: 'name category price'
      });

    console.log(JSON.stringify(populatedOrder, null, 2));

    // Test analytics
    const catChart = {};
    populatedOrder.items.forEach(item => {
      if (item.product && item.product.category) {
        const cat = item.product.category;
        catChart[cat] = (catChart[cat] || 0) + (item.price * item.quantity);
      }
    });

    console.log('\n💰 Revenue by Category:');
    Object.entries(catChart).forEach(([cat, revenue]) => {
      console.log(`   ${cat}: $${revenue.toFixed(2)}`);
    });

    mongoose.disconnect();
  } catch (err) {
    console.error('❌ Error:', err.message);
  }
}

createTestOrder();