const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
    productName: { type: String, required: true },
    price: { type: Number, required: true },
    quantity: { type: Number },
    unit: { type: String }, // gm, ml, kg
    pricePerUnit: { type: Number }, // This is our "Best Deal" math
    capturedAt: { type: Date, default: Date.now },
    //imageUri: { type: String } // We store the image path or base64
});

module.exports = mongoose.model('Product', productSchema);