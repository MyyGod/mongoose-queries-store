const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
  id: String,
  name: String,
  description: String,
  tags: [String],
  stock: Number,
  suppliers: [{
    supplierId: mongoose.Schema.Types.Mixed, // 兼容ObjectId和字符串两种格式
    name: String,
    price: Number,
    date: Date
  }],
  lastRestockSupplier: String
}, { collection: 'Products' }); // 严格对应集合名

module.exports = mongoose.model('Product', productSchema);