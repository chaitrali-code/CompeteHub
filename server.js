import express from 'express';
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import cors from 'cors';
import authRoutes from './routes/authRoutes.js';
import competitionRoutes from './routes/competitionRoutes.js';
import userRoutes from './routes/userRoutes.js';

const app = express();
import jwt from 'jsonwebtoken';
dotenv.config();
// Middleware
app.use(express.json());
app.use(cors())
// Routes
app.use('/auth', authRoutes);
app.use('/competitions', competitionRoutes);
app.use('/users', userRoutes);
//connect to mongodb 
mongoose.connect(process.env.MONGO_URI)
.then(() => console.log('Connected to MongoDB'))
.catch(err => console.error('Error connecting to MongoDB:', err));


// Start Server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));

app.get('/test', (req, res) => { // '/test' is URL path GET method handles req-request res-respond
  res.send('Server is working!');
});

import bcrypt from 'bcrypt'; // Library for hashing passwords
import User from './models/user.js';

app.post('/auth/signup', async (req, res) => {
    const { username, email, password, college, role } = req.body;

    try {
        // Check if email already exists
        const existingUser = await user.findOne({ email });
        if (existingUser) {
            return res.status(400).send('User already exists');
        }

        // Hash the password
        const hashedPassword = await bcrypt.hash(password, 10);

        // Create and save the user in the database
        const newUser = new User({ username, email, password: hashedPassword, college, role });
        await newUser.save();

        res.status(201).send('User registered successfully!');
    } catch (err) {
        console.error(err);
        res.status(500).send('Server error');
    }
});

