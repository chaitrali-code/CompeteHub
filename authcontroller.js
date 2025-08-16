import User from '../models/user.js'; // Correct import for ES Modules
import { compare, hash } from 'bcryptjs'; // Import bcrypt functions
import jwt from 'jsonwebtoken'; // Use jwt directly without require

export async function signIn(req, res) {
    try {
        const { email, password } = req.body;//email and password are retrieved from the HTTP request body (req.body)

        // Find the user by email in database
        const user = await User.findOne({ email }); // Ensure `User` module is imported correctly
        if (!user) {
            return res.status(404).json({ message: 'User not found' });//if no user found
        }

        // Compare the password
        const isMatch = await compare(password, user.password);
        if (!isMatch) {
            return res.status(400).json({ message: 'Invalid credentials' });
        }

        // Generate a JWT token
        const token = jwt.sign({ userId: user._id, role: user.role }, process.env.JWT_SECRET, { expiresIn: '24h' });

        // Return the token and user details in the response
        res.status(200).json({ 
            message: 'Sign in successful!', 
            token, 
            user 
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
}

export async function signUp(req, res) {
    try {
        const { username, email, password, college, role } = req.body;

        // Check if the email already exists
        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return res.status(400).json({ message: 'Email already exists' });
        }

        // Password strength validation
        const passwordRegex = /^(?=.*\d)(?=.*[a-z])(?=.*[A-Z])(?=.*[!@#$%^&*]).{8,}$/; //Uses a regex to check if the password meets security requirements
        if (!passwordRegex.test(password)) {
            return res.status(400).json({ 
                message: 'Password must be at least 8 characters long and include at least one uppercase letter, one lowercase letter, one number, and one special character.' 
            });
        }

        // Hash the password Hashes the password using bcryptjs.hash with a salt round of 10 This ensures the password is encrypted before storing it in the database
        const hashedPassword = await hash(password, 10);

        // Create a new user
        const newUser = new User({ username, email, password: hashedPassword, college, role });
        await newUser.save();

        // Generate a JWT token
        const token = jwt.sign({ userId: newUser._id, role: newUser.role }, process.env.JWT_SECRET, { expiresIn: '1h' });

        // Return the token and userId in the response
        res.status(201).json({ 
            message: 'User registered successfully!', 
            token, 
            userId: newUser._id 
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
}


export async function getProfile(req, res) {
  try {
    // Retrieve the user's information from the database
    const user = await User.findById(req.user.userId).select('-password'); // Exclude password for security

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Send the user data in the response
    res.status(200).json({
      username: user.username,
      email: user.email,
      college: user.college,
      role: user.role,
      createdCompetitions: user.createdCompetitions || [], // If organizer, show created competitions
      participatedCompetitions: user.participatedCompetitions || [], // If participant, show registrations
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
}

