import express from 'express';
import { getCompetitions, createCompetition, registerForCompetition } from '../controllers/competitioncontroller.js';
import { verifyToken, checkRole } from '../middleware/authmiddleware.js';

const router = express.Router();

// Middleware to restrict route to organizers
const isOrganizer = checkRole('organizer');

// Define routes
router.get('/', verifyToken, getCompetitions); // Public endpoint to get competitions
router.post('/create', verifyToken, isOrganizer, createCompetition); // Restricted to organizers
router.post('/register/:id', verifyToken, registerForCompetition); // User registration for a competition

export default router;
