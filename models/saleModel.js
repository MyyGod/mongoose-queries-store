const mongoose = require('mongoose');

const saleSchema = new mongoose.Schema({
  date: String,
  productsSold: [{
    productId: mongoose.Schema.Types.ObjectId,
    quantity: Number,
    price: Number
  }]
}, { collection: 'Sales' }); // 严格对应集合名

module.exports = mongoose.model('Sale', saleSchema);