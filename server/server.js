const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

const DB_PATH = path.join(__dirname, 'data', 'db.json');

// Utility function to read data
const readData = () => {
    const data = fs.readFileSync(DB_PATH, 'utf-8');
    return JSON.parse(data);
};

// Utility function to write data
const writeData = (data) => {
    fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2));
};

// --- AUTH ROUTES ---
// Register User
app.post('/api/auth/register', (req, res) => {
    const { name, email, password } = req.body;
    const db = readData();

    if (db.users.find(u => u.email === email)) {
        return res.status(400).json({ message: 'User already exists' });
    }

    let role = "guest";
    const lowerEmail = email.toLowerCase();
    if (lowerEmail.endsWith('.worker@gmail.com')) role = 'worker';
    else if (lowerEmail.endsWith('.owner@gmail.com')) role = 'owner';
    else if (lowerEmail.endsWith('.manager@gmail.com')) role = 'manager';
    else if (lowerEmail.endsWith('.admin@gmail.com')) role = 'admin';

    const newUser = {
        id: Date.now(),
        name,
        email,
        password,
        role
    };

    db.users.push(newUser);
    writeData(db);

    const { password: _, ...userWithoutPassword } = newUser;
    res.status(201).json(userWithoutPassword);
});

// Login User
app.post('/api/auth/login', (req, res) => {
    const { email, password } = req.body;
    const db = readData();

    const user = db.users.find(u => u.email === email && u.password === password);
    if (!user) {
        return res.status(401).json({ message: 'Invalid credentials' });
    }

    // Admin Email Restriction
    if (user.role === 'admin' && !email.endsWith('.admin@gmail.com')) {
        return res.status(401).json({ message: 'Only emails of the format name.admin@gmail.com can log in as admin.' });
    }

    const { password: _, ...userWithoutPassword } = user;
    res.status(200).json(userWithoutPassword);
});

// Update User Profile
app.put('/api/users/:id', (req, res) => {
    const { name, email, phone } = req.body;
    const db = readData();
    const id = parseInt(req.params.id);

    const userIndex = db.users.findIndex(u => u.id === id);
    if (userIndex === -1) {
        return res.status(404).json({ message: 'User not found' });
    }

    const emailExists = db.users.find(u => u.email === email && u.id !== id);
    if (emailExists) {
        return res.status(400).json({ message: 'Email already in use' });
    }

    db.users[userIndex] = { ...db.users[userIndex], name, email, phone };
    writeData(db);

    const { password: _, ...userWithoutPassword } = db.users[userIndex];
    res.json(userWithoutPassword);
});

// --- RESORT ROUTES ---
app.get('/api/resorts', (req, res) => {
    const db = readData();
    res.json(db.resorts);
});

// --- ANALYTICS ROUTES ---
app.get('/api/analytics', (req, res) => {
    const db = readData();
    const totalBookings = db.bookings?.length || 0;
    const revenue = db.bookings?.reduce((sum, b) => sum + (b.totalCost || 0), 0) || 0;
    
    // Calculate total possible rooms across resorts vs currently occupied
    const totalRooms = db.resorts?.reduce((sum, r) => sum + 15, 0) || 0; 
    const activeRooms = db.resorts?.reduce((sum, r) => sum + (15 - (r.availableRooms != null ? r.availableRooms : 15)), 0) || 0;
    const occupancyRate = totalRooms > 0 ? Math.round((activeRooms / totalRooms) * 100) + "%" : "0%";

    res.json({ totalBookings, revenue, occupancyRate });
});

// --- BOOKING ROUTES ---

// Create Event Booking
app.post('/api/events/book', (req, res) => {
    const { userId, eventName, timing } = req.body;
    const db = readData();
    if (!db.eventBookings) db.eventBookings = [];
    const newBooking = { id: Date.now(), userId, eventName, timing, status: 'Confirmed', createdAt: new Date().toISOString() };
    db.eventBookings.push(newBooking);
    writeData(db);
    res.status(201).json(newBooking);
});

// Get Event Bookings by User
app.get('/api/events/book/:userId', (req, res) => {
    const db = readData();
    const userBookings = (db.eventBookings || []).filter(b => b.userId === parseInt(req.params.userId));
    res.json(userBookings);
});

// Create Dining Booking
app.post('/api/dining/book', (req, res) => {
    const { userId, restaurantName, date, time, guests } = req.body;
    const db = readData();
    if (!db.diningBookings) db.diningBookings = [];
    const newBooking = { id: Date.now(), userId, restaurantName, date, time, guests, status: 'Confirmed', createdAt: new Date().toISOString() };
    db.diningBookings.push(newBooking);
    writeData(db);
    res.status(201).json(newBooking);
});

// Get Dining Bookings by User
app.get('/api/dining/book/:userId', (req, res) => {
    const db = readData();
    const userBookings = (db.diningBookings || []).filter(b => b.userId === parseInt(req.params.userId));
    res.json(userBookings);
});

// Create Booking
app.post('/api/bookings', (req, res) => {
    const { userId, resortId, checkIn, checkOut, roomType, guests, guestDetails, status, totalCost, paymentStatus } = req.body;
    const db = readData();

    const newBooking = {
        id: Date.now(),
        userId,
        resortId,
        checkIn,
        checkOut,
        roomType,
        guests,
        guestDetails: guestDetails || [],
        status: status || 'Confirmed',
        totalCost: totalCost || 0,
        paymentStatus: paymentStatus || 'Pending',
        createdAt: new Date().toISOString()
    };

    const resortIndex = db.resorts.findIndex(r => r.id === parseInt(resortId));
    if (resortIndex !== -1 && db.resorts[resortIndex].availableRooms > 0) {
        db.resorts[resortIndex].availableRooms -= 1;
    }

    db.bookings.push(newBooking);
    writeData(db);

    res.status(201).json(newBooking);
});

// Get Bookings by User
app.get('/api/bookings/:userId', (req, res) => {
    const db = readData();
    const userBookings = db.bookings.filter(b => b.userId === parseInt(req.params.userId));
    
    // Attach resort data for the frontend
    const enrichedBookings = userBookings.map(booking => {
        const resort = db.resorts.find(r => r.id === booking.resortId);
        return { ...booking, resort };
    });

    res.json(enrichedBookings);
});

// Cancel/Delete Booking
app.delete('/api/bookings/:bookingId', (req, res) => {
    const db = readData();
    const id = parseInt(req.params.bookingId);
    
    const initialLength = db.bookings.length;
    db.bookings = db.bookings.filter(b => b.id !== id);
    
    if (db.bookings.length === initialLength) {
        return res.status(404).json({ message: 'Booking not found' });
    }

    writeData(db);
    res.json({ message: 'Booking cancelled successfully' });
});

// --- ADMIN ROUTES ---

// Get all bookings (with resort and user details)
app.get('/api/admin/bookings', (req, res) => {
    const db = readData();
    
    const enrichedBookings = db.bookings.map(booking => {
        const resort = db.resorts.find(r => r.id === booking.resortId);
        const user = db.users.find(u => u.id === booking.userId);
        
        // Remove password from returned user object
        const safeUser = user ? { id: user.id, name: user.name, email: user.email } : null;
        
        return { ...booking, resort, user: safeUser };
    });
    
    // Sort by newest first
    enrichedBookings.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    
    res.json(enrichedBookings);
});

// Get all users
app.get('/api/admin/users', (req, res) => {
    const db = readData();
    const users = db.users.map(u => {
        const { password, ...safeUser } = u;
        return safeUser;
    });
    res.json(users);
});

// Update booking status
app.put('/api/admin/bookings/:id', (req, res) => {
    const db = readData();
    const id = parseInt(req.params.id);
    const { status } = req.body;
    
    const bookingIndex = db.bookings.findIndex(b => b.id === id);
    if (bookingIndex === -1) {
        return res.status(404).json({ message: 'Booking not found' });
    }
    
    db.bookings[bookingIndex].status = status;
    writeData(db);
    
    res.json(db.bookings[bookingIndex]);
});
// --- CHAT API ---
app.post('/api/chat', (req, res) => {
    const { message } = req.body;
    let response = "I'm sorry, I didn't quite catch that. How can I assist you with your stay at Serenity Resorts?";
    const msg = message ? message.toLowerCase() : "";

    if (msg.includes('book') || msg.includes('room') || msg.includes('reservation')) {
        response = "To book a room, you can click the 'Book Now' button in the navigation bar, or go to the 'Booking' section.";
    } else if (msg.includes('contact') || msg.includes('support') || msg.includes('help')) {
        response = "For support, please call us at +91 98765 43210 or email namaste@serenityindia.com.";
    } else if (msg.includes('hi') || msg.includes('hello') || msg.includes('hey')) {
        response = "Hello! Welcome to Serenity Resorts. How can I help you today?";
    } else if (msg.includes('my bookings') || msg.includes('booking history')) {
        response = "You can view your bookings by visiting your Guest Dashboard. Just log into your account!";
    } else if (msg.includes('amenit') || msg.includes('service') || msg.includes('spa')) {
        response = "We offer a variety of services including Spa, Room Service, Housekeeping, and dining. You can request these from your dashboard.";
    }

    res.json({ response });
});

// --- TASKS API ---
app.get('/api/tasks', (req, res) => {
    const db = readData();
    res.json(db.tasks || []);
});

app.post('/api/tasks', (req, res) => {
    const { type, description, assignedTo } = req.body;
    const db = readData();
    
    if (!db.tasks) db.tasks = [];

    const newTask = {
        id: Date.now(),
        type,
        description,
        status: 'Pending',
        assignedTo: assignedTo || 'worker',
        createdAt: new Date().toISOString()
    };

    db.tasks.push(newTask);
    writeData(db);
    res.status(201).json(newTask);
});

app.put('/api/tasks/:id', (req, res) => {
    const db = readData();
    const id = parseInt(req.params.id);
    const { status } = req.body;

    if (!db.tasks) db.tasks = [];
    const taskIndex = db.tasks.findIndex(t => t.id === id);

    if (taskIndex === -1) {
        return res.status(404).json({ message: 'Task not found' });
    }

    db.tasks[taskIndex].status = status;
    writeData(db);
    res.json(db.tasks[taskIndex]);
});

// --- ANALYTICS API ---
app.get('/api/analytics', (req, res) => {
    const db = readData();
    const totalBookings = db.bookings ? db.bookings.length : 0;
    // We assume every booking has realistic totalCost, if missing we provide a fallback baseline
    const revenue = db.bookings 
        ? db.bookings.reduce((sum, b) => sum + (b.totalCost || 25000), 0)
        : 0;
    
    // Generate mock occupancy based on total bookings
    const occupancyRate = Math.min(100, Math.max(15, (totalBookings * 12))).toFixed(1);

    res.json({
        totalBookings,
        revenue,
        occupancyRate: `${occupancyRate}%`
    });
});

app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});
