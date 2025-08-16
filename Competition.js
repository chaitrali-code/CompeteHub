const mongoose = require('mongoose');

const competitionSchema = new mongoose.Schema({
    name: { type: String, required: true },
    domain: { type: String, required: true },
    date: { type: Date, required: true },
    venue: { type: String, required: true },
    registrationLink: { type: String, required: true },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }
});

module.exports = mongoose.model('Competition', competitionSchema);
