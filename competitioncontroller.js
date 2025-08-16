import Competition from '../models/Competition.js'; 
import User from '../models/user.js';

export async function getCompetitions(req, res) {
  try {
    const competitions = await Competition.find().sort({ date: 1 }).populate('createdBy', 'username email');
    console.log('Fetched Competitions:', competitions); // Debug log
    res.json(competitions);
  } catch (err) {
    console.error('Error fetching competitions:', err);
    res.status(500).json({ error: err.message });
  }
}

export async function createCompetition(req, res) {
  try {
      const { name, domain, date, venue, registrationLink } = req.body;

      // Convert provided date to UTC(co ordinated universal time)
      const competitionDate = new Date(date).getTime();
      const currentDate = new Date().getTime();

      // Validate the date
      if (competitionDate <= currentDate) {
          return res.status(400).json({ message: 'Competition date must be in the future.' });
      }

      // Create and save the competition
      const competition = new Competition({ 
          name, 
          domain, 
          date: competitionDate, 
          venue, 
          registrationLink, 
          createdBy: req.user.userId 
      });
      await competition.save().catch(err => {
        return res.status(500).json({ message: 'Failed to save competition.' });
    });    

      // Add competition to the organizer's createdCompetitions list
      const user = await User.findById(req.user.userId);
      user.createdCompetitions.push(competition._id);
      await user.save();

      res.status(201).json({ message: 'Competition created successfully.', competition });
  } catch (err) {
      res.status(500).json({ error: err.message });
  }
}

export async function registerForCompetition(req, res) {
  try {
      const competitionId = req.params.id; // Get competition ID from request params
      const userId = req.user.userId; // Get user ID from the token

      // Find the user in the database
      const user = await User.findById(userId);
      if (!user) {
          return res.status(404).json({ message: 'User not found.' });
      }

      // Check if user is already registered for the competition
      if (user.participatedCompetitions.includes(competitionId)) {
          return res.status(400).json({ message: 'You are already registered for this competition.' });
      }

      // Add the competition to participatedCompetitions array
      user.participatedCompetitions.push(competitionId);
      await user.save();

      // Populate user's competitions and return updated user info
      const populatedUser = await User.findById(userId)
          .populate('participatedCompetitions')
          .populate('createdCompetitions');

      res.status(200).json({ 
          message: 'Registered successfully!', 
          user: populatedUser 
      });
  } catch (err) {
      res.status(500).json({ error: err.message });
  }
}
