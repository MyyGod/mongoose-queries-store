const mongoose = require('mongoose');

const supplierSchema = new mongoose.Schema({
  id: String,
  name: String,
  phoneNumber: String,
  address: {
    city: String,
    street: String,
    house: String,
    office: String
  }
}, { collection: 'Suppliers' }); // 严格对应集合名

module.exports = mongoose.model('Supplier', supplierSchema);