const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
    username: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    college: { type: String, required: true },
    role: { type: String, enum: ['user', 'organizer'], required: true },
    participatedCompetitions: { 
        type: [mongoose.Schema.Types.ObjectId], 
        ref: 'Competition', 
        default: [] 
    },
    createdCompetitions: { 
        type: [mongoose.Schema.Types.ObjectId], 
        ref: 'Competition', 
        default: [] 
    } // Only for organizers
});

module.exports = mongoose.model('User', userSchema);
