const router = require('express').Router();
const { auth } = require('../middleware/auth');
const Poll = require('../models/Poll');
const Vote = require('../models/Vote');
const Transaction = require('../models/Transaction');
const User = require('../models/User');

// GET /api/polls — all polls with vote counts
router.get('/polls', auth, async (req, res) => {
  try {
    const polls = await Poll.find().sort({ createdAt: -1 });

    const pollsWithData = await Promise.all(polls.map(async (poll) => {
      const votes = await Vote.find({ pollId: poll._id });
      const userVote = votes.find(v => v.userId.toString() === req.user._id.toString());
      const teamACount = votes.filter(v => v.selectedTeam === 'teamA').length;
      const teamBCount = votes.filter(v => v.selectedTeam === 'teamB').length;

      return {
        ...poll.toObject(),
        teamACount,
        teamBCount,
        totalVotes: votes.length,
        userVote: userVote ? userVote.selectedTeam : null
      };
    }));

    res.json(pollsWithData);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/polls/:id — single poll detail
router.get('/polls/:id', auth, async (req, res) => {
  try {
    const poll = await Poll.findById(req.params.id);
    if (!poll) return res.status(404).json({ message: 'Poll not found' });

    const votes = await Vote.find({ pollId: poll._id }).populate('userId', 'username');
    const userVote = votes.find(v => v.userId._id.toString() === req.user._id.toString());
    const teamACount = votes.filter(v => v.selectedTeam === 'teamA').length;
    const teamBCount = votes.filter(v => v.selectedTeam === 'teamB').length;

    res.json({
      ...poll.toObject(),
      teamACount,
      teamBCount,
      totalVotes: votes.length,
      userVote: userVote ? userVote.selectedTeam : null,
      votes: votes.map(v => ({
        username: v.userId.username,
        selectedTeam: v.selectedTeam
      }))
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/vote — cast or update vote
router.post('/vote', auth, async (req, res) => {
  try {
    const { pollId, selectedTeam } = req.body;
    if (!pollId || !selectedTeam)
      return res.status(400).json({ message: 'pollId and selectedTeam required' });
    if (!['teamA', 'teamB'].includes(selectedTeam))
      return res.status(400).json({ message: 'Invalid team selection' });

    const poll = await Poll.findById(pollId);
    if (!poll) return res.status(404).json({ message: 'Poll not found' });
    if (poll.status === 'completed') return res.status(400).json({ message: 'Poll is completed' });
    if (new Date() > new Date(poll.deadline)) return res.status(400).json({ message: 'Voting deadline has passed' });

    const vote = await Vote.findOneAndUpdate(
      { userId: req.user._id, pollId },
      { selectedTeam, updatedAt: new Date() },
      { upsert: true, new: true }
    );

    res.json({ message: 'Vote recorded', vote });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/results/:pollId — results for a poll
router.get('/results/:pollId', auth, async (req, res) => {
  try {
    const poll = await Poll.findById(req.params.pollId);
    if (!poll) return res.status(404).json({ message: 'Poll not found' });

    const votes = await Vote.find({ pollId: poll._id }).populate('userId', 'username walletBalance');
    const transactions = await Transaction.find({ pollId: poll._id });

    const results = votes.map(vote => {
      const tx = transactions.find(t => t.userId.toString() === vote.userId._id.toString());
      const isWinner = poll.winner && vote.selectedTeam === poll.winner;
      return {
        userId: vote.userId._id,
        username: vote.userId.username,
        selectedTeam: vote.selectedTeam,
        teamName: vote.selectedTeam === 'teamA' ? poll.teamA : poll.teamB,
        isWinner: poll.resultCalculated ? isWinner : null,
        amount: tx ? tx.amount : null,
        type: tx ? tx.type : null,
        isCurrentUser: vote.userId._id.toString() === req.user._id.toString()
      };
    });

    results.sort((a, b) => {
      if (a.isCurrentUser) return -1;
      if (b.isCurrentUser) return 1;
      return 0;
    });

    res.json({
      poll,
      results,
      teamACount: votes.filter(v => v.selectedTeam === 'teamA').length,
      teamBCount: votes.filter(v => v.selectedTeam === 'teamB').length
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/wallet — user wallet + transactions
router.get('/wallet', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select('username walletBalance');
    const transactions = await Transaction.find({ userId: req.user._id })
      .populate('pollId', 'title teamA teamB winner')
      .sort({ createdAt: -1 });

    res.json({ user, transactions });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
