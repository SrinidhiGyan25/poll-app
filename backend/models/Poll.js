const mongoose = require('mongoose');

const pollSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  teamA: { type: String, required: true, trim: true },
  teamB: { type: String, required: true, trim: true },
  stakeAmount: { type: Number, required: true, min: 1 },
  deadline: { type: Date, required: true },
  status: { type: String, enum: ['active', 'completed'], default: 'active' },
  winner: { type: String, enum: ['teamA', 'teamB', null], default: null },
  resultCalculated: { type: Boolean, default: false }
}, { timestamps: true });

module.exports = mongoose.model('Poll', pollSchema);
