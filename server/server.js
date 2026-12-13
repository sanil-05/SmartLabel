const dns = require('dns');

// Force Node.js to use Google's Public DNS
dns.setServers(['8.8.8.8', '8.8.4.4']);
require('dotenv').config(); // Loads .env variables

const connectDB = require('./db'); 
// Call the connection function
connectDB();

const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose'); // Added mongoose import since schema is here
const { GoogleGenerativeAI } = require("@google/generative-ai");

const app = express();

// CORS Middleware with complete HTTP method handling
app.use(cors({
  origin: '*', 
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  allowedHeaders: ['Content-Type']
}));

app.use(express.json({ limit: '50mb' })); // Allow large image data
app.use(express.urlencoded({ limit: '50mb', extended: true }));

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

// Define the Model Product Schema explicitly here (or import from your models/Product file)
const productSchema = new mongoose.Schema({
    productName: String,
    price: Number,
    pricePerUnit: Number,
    capturedAt: { type: Date, default: Date.now },
    notes: { type: String, default: "" } 
});

const Product = mongoose.models.Product || mongoose.model('Product', productSchema);


/* ==========================================================================
   ROUTE 1: AI BATCH IDENTIFICATION (POST)
   ========================================================================== */
app.post('/api/identify-batch', async (req, res) => {
  console.log("Full Request Body Received"); 
  
  if (!req.body.images) {
    console.log("❌ ERROR: 'images' property is missing from the request!");
    return res.status(404).send("Data property not found");
  }

  try {
    const { images } = req.body;
    
    const model = genAI.getGenerativeModel({ 
      model: "gemini-2.5-flash",
      generationConfig: {
        responseMimeType: "application/json",
      }
    });

    const prompt = `
      Extract product details from these labels. 
      Return a JSON array of objects with keys: name, price (number), weight (number), unit.
      Example: [{"name": "Coke", "price": 1.50, "weight": 500, "unit": "ml"}]
    `;

    const imageParts = images.map(img => ({
      inlineData: { 
        data: img.split(',')[1], 
        mimeType: "image/jpeg" 
      }
    }));

    const result = await model.generateContent([prompt, ...imageParts]);
    const response = await result.response;
    
    res.json(JSON.parse(response.text()));

  } catch (error) {
    console.error("AI Service Error:", error);
    res.status(500).json({ error: "Failed to parse images. Check image size/clarity." });
  }
});


/* ==========================================================================
   ROUTE 2: SAVE PRODUCT TO CLOUD (POST)
   ========================================================================== */
app.post('/api/save-product', async (req, res) => {
    try {
        const { productName, price, quantity, unit, pricePerUnit } = req.body;

        const newProduct = new Product({
            productName,
            price,
            quantity,
            unit,
            pricePerUnit
        });

        await newProduct.save();
        res.status(201).json({ message: "Product saved to Cloud!" });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});


/* ==========================================================================
   ROUTE 3: READ ALL SAVED PRODUCTS (GET)
   ========================================================================== */
app.get('/api/products', async (req, res) => {
    try {
        const products = await Product.find().sort({ capturedAt: -1 }); // Newest first
        res.status(200).json(products);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});


/* ==========================================================================
   ROUTE 4: DELETE PRODUCT (DELETE)
   ========================================================================== */
app.delete('/api/products/:id', async (req, res) => {
  try {
    const deletedItem = await Product.findByIdAndDelete(req.params.id);
    if (!deletedItem) return res.status(404).json({ error: "Item not found" });
    res.status(200).json({ message: "Item deleted successfully" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});


/* ==========================================================================
   ROUTE 5: UPDATE NOTES PROP (PUT)
   ========================================================================== */
app.put('/api/products/:id', async (req, res) => {
  try {
    const updatedItem = await Product.findByIdAndUpdate(
      req.params.id, 
      { notes: req.body.notes }, 
      { new: true } // Returns the modified document
    );
    res.status(200).json(updatedItem);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});


// Start up configuration
const PORT = process.env.PORT || 5000;

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Backend running on port ${PORT}`);
});