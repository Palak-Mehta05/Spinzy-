const express = require('express');
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = 3000;

// Enable CORS for all routes (allows frontend to communicate with backend)
app.use(cors());

// Parse incoming JSON requests so we can access req.body
app.use(express.json());

// Serve the frontend automatically from the same directory
app.use(express.static(__dirname));

// In-memory array to store all our laundry orders (acts as a simple database)
let orders = [];

// Helper function to generate a random order ID (like LC-1234)
function generateOrderId() {
    return 'LC-' + Math.floor(1000 + Math.random() * 9000);
}

// ==========================================
// ROUTE 1: CREATE A LAUNDRY ORDER (POST /order)
// ==========================================
// This route takes the details from the frontend form and saves them.
app.post('/order', (req, res) => {
    const { customerName, roomNumber, clothesCount, serviceType, pickupTime } = req.body;
    
    // Check if required fields exist
    if (!customerName || !roomNumber) {
        return res.status(400).json({ error: 'Customer Name and Room Number are required.' });
    }

    // Create a new order object
    const newOrder = {
        orderId: generateOrderId(),
        customerName: customerName,
        roomNumber: roomNumber,
        clothesCount: clothesCount,
        serviceType: serviceType,
        pickupTime: pickupTime,
        status: 'Pending' // Initial status is always Pending
    };

    // Add the new order to our array
    orders.push(newOrder);

    // Send a success response back to the frontend with the saved order
    res.status(201).json({ message: 'Order created successfully', order: newOrder });
});

// ==========================================
// ROUTE 2: SHOW ALL ORDERS (GET /orders)
// ==========================================
// This route returns all orders currently stored in the memory array.
app.get('/orders', (req, res) => {
    res.json(orders);
});

// ==========================================
// ROUTE 3: GET A SINGLE ORDER BY ID (GET /order/:id)
// ==========================================
// This route searches for an order using the unique orderId.
app.get('/order/:id', (req, res) => {
    const requestedId = req.params.id; // Extract ID from the URL
    
    // Find the order that matches the requested ID
    const foundOrder = orders.find(order => order.orderId === requestedId);

    if (foundOrder) {
        res.json(foundOrder); // Return the order if found
    } else {
        res.status(404).json({ error: 'Order not found' }); // Return error if not found
    }
});

// ==========================================
// ROUTE 4: UPDATE ORDER STATUS (PUT /order/:id)
// ==========================================
// This route allows updating the status of an existing order.
// Valid statuses: Pending -> Picked Up -> Washing -> Delivered
app.put('/order/:id', (req, res) => {
    const requestedId = req.params.id;
    const { status } = req.body; // Extract new status from the request body

    // Find the order index in our array
    const orderIndex = orders.findIndex(o => o.orderId === requestedId);

    if (orderIndex === -1) {
        return res.status(404).json({ error: 'Order not found' });
    }

    // Update the status of the selected order
    orders[orderIndex].status = status;

    // Send the updated order back
    res.json({ message: 'Order status updated', order: orders[orderIndex] });
});

// ==========================================
// START THE SERVER
// ==========================================
app.listen(PORT, () => {
    console.log(`Server is running at http://localhost:${PORT}`);
    console.log('You can view your frontend by visiting the above URL in your browser.');
});
