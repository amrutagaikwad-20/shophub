const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
  name: { type: String, required: true },
  category: { type: String, required: true },
  price: { type: Number, required: true },
  stock: { type: Number, default: 0 },
  icon: { type: String, default: '📦' },
  image: { type: String, default: null }, // New image field
  rating: { type: Number, default: 4.5, min: 0, max: 5 },
  badge: { type: String, default: null }
});

module.exports = mongoose.model('Product', productSchema);