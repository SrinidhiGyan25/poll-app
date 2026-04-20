const router = require('express').Router();
const { auth, adminOnly } = require('../middleware/auth');
const Poll = require('../models/Poll');
const Vote = require('../models/Vote');
const Transaction = require('../models/Transaction');
const User = require('../models/User');

// POST /api/admin/poll/create
router.post('/poll/create', auth, adminOnly, async (req, res) => {
  try {
    const { title, teamA, teamB, stakeAmount, deadline } = req.body;
    if (!title || !teamA || !teamB || !stakeAmount || !deadline)
      return res.status(400).json({ message: 'All fields are required' });
    if (new Date(deadline) <= new Date())
      return res.status(400).json({ message: 'Deadline must be in the future' });

    const poll = await Poll.create({ title, teamA, teamB, stakeAmount: Number(stakeAmount), deadline });
    res.status(201).json(poll);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/admin/polls — all polls with participation
router.get('/polls', auth, adminOnly, async (req, res) => {
  try {
    const polls = await Poll.find().sort({ createdAt: -1 });

    const pollsWithData = await Promise.all(polls.map(async (poll) => {
      const votes = await Vote.find({ pollId: poll._id });
      return {
        ...poll.toObject(),
        teamACount: votes.filter(v => v.selectedTeam === 'teamA').length,
        teamBCount: votes.filter(v => v.selectedTeam === 'teamB').length,
        totalVotes: votes.length,
        totalPool: votes.length * poll.stakeAmount
      };
    }));

    res.json(pollsWithData);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/admin/polls/:id — detailed poll view
router.get('/polls/:id', auth, adminOnly, async (req, res) => {
  try {
    const poll = await Poll.findById(req.params.id);
    if (!poll) return res.status(404).json({ message: 'Poll not found' });

    const votes = await Vote.find({ pollId: poll._id }).populate('userId', 'username');
    const transactions = await Transaction.find({ pollId: poll._id }).populate('userId', 'username');

    res.json({
      poll,
      votes: votes.map(v => ({
        username: v.userId.username,
        selectedTeam: v.selectedTeam,
        teamName: v.selectedTeam === 'teamA' ? poll.teamA : poll.teamB,
        updatedAt: v.updatedAt
      })),
      transactions,
      teamACount: votes.filter(v => v.selectedTeam === 'teamA').length,
      teamBCount: votes.filter(v => v.selectedTeam === 'teamB').length,
      totalPool: votes.length * poll.stakeAmount
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/admin/poll/declare-winner
router.post('/poll/declare-winner', auth, adminOnly, async (req, res) => {
  try {
    const { pollId, winner } = req.body;
    if (!pollId || !winner)
      return res.status(400).json({ message: 'pollId and winner required' });
    if (!['teamA', 'teamB'].includes(winner))
      return res.status(400).json({ message: 'winner must be teamA or teamB' });

    const poll = await Poll.findById(pollId);
    if (!poll) return res.status(404).json({ message: 'Poll not found' });
    if (poll.resultCalculated) return res.status(400).json({ message: 'Result already calculated' });
    if (new Date() < new Date(poll.deadline))
      return res.status(400).json({ message: 'Cannot declare winner before deadline' });

    // Get all votes
    const votes = await Vote.find({ pollId }).populate('userId');
    const winners = votes.filter(v => v.selectedTeam === winner);
    const losers = votes.filter(v => v.selectedTeam !== winner);

    const totalLosersPool = losers.length * poll.stakeAmount;
    const perWinnerProfit = winners.length > 0 && losers.length > 0
      ? parseFloat((totalLosersPool / winners.length).toFixed(2))
      : 0;

    const transactions = [];
    const userUpdates = [];

    // Process losers
    for (const vote of losers) {
      transactions.push({
        userId: vote.userId._id,
        pollId: poll._id,
        amount: -poll.stakeAmount,
        type: 'loss'
      });
      userUpdates.push({
        updateOne: {
          filter: { _id: vote.userId._id },
          update: { $inc: { walletBalance: -poll.stakeAmount } }
        }
      });
    }

    // Process winners
    for (const vote of winners) {
      if (perWinnerProfit > 0) {
        transactions.push({
          userId: vote.userId._id,
          pollId: poll._id,
          amount: perWinnerProfit,
          type: 'win'
        });
        userUpdates.push({
          updateOne: {
            filter: { _id: vote.userId._id },
            update: { $inc: { walletBalance: perWinnerProfit } }
          }
        });
      }
    }

    // Execute all updates
    if (transactions.length > 0) await Transaction.insertMany(transactions);
    if (userUpdates.length > 0) await User.bulkWrite(userUpdates);

    // Mark poll as completed
    poll.winner = winner;
    poll.status = 'completed';
    poll.resultCalculated = true;
    await poll.save();

    res.json({
      message: 'Winner declared and results calculated',
      summary: {
        winner: winner === 'teamA' ? poll.teamA : poll.teamB,
        totalVotes: votes.length,
        winners: winners.length,
        losers: losers.length,
        totalLosersPool,
        perWinnerProfit
      }
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/admin/users — all users
router.get('/users', auth, adminOnly, async (req, res) => {
  try {
    const users = await User.find({ role: 'user' }).select('-password').sort({ walletBalance: -1 });
    res.json(users);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
