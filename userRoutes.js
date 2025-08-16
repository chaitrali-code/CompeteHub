// In routes/userRoutes.js
import express from 'express';
import { verifyToken } from '../middleware/authmiddleware.js';
import User from '../models/user.js';
const router = express.Router();

router.get('/profile', verifyToken, async (req, res) => {
  try {
      const user = await User.findById(req.user.userId)
          .populate('participatedCompetitions')
          .populate('createdCompetitions');

      // Check if user exists
      if (!user) {
          return res.status(404).json({ message: 'User not found.' });
      }

      // Ensure populated fields are properly returned
      const participatedCompetitions = user.participatedCompetitions || [];
      const createdCompetitions = user.createdCompetitions || [];

      res.status(200).json({
          user: {
              username: user.username,
              email: user.email,
              college: user.college,
              role: user.role,
              participatedCompetitions: participatedCompetitions,
              createdCompetitions: createdCompetitions,
          },
      });
  } catch (error) {
      res.status(500).json({ message: error.message });
  }
});


export default router;