const Poll = require('../models/Poll');

// Store voted polls in memory (in production, use Redis or database)
const votedPolls = new Set();

// @desc    Vote on a poll
// @route   POST /api/votes/:pollId
exports.vote = async (req, res) => {
    try {
        const { pollId } = req.params;
        const { optionIndex, voterId } = req.body;

        // Check if voter has already voted (simple prevention)
        const voterKey = `${pollId}_${voterId || req.ip}`;
        if (votedPolls.has(voterKey)) {
            return res.status(400).json({
                success: false,
                error: 'You have already voted in this poll'
            });
        }

        const poll = await Poll.findById(pollId);

        if (!poll) {
            return res.status(404).json({
                success: false,
                error: 'Poll not found'
            });
        }

        // Check if poll is expired
        if (poll.isExpired()) {
            return res.status(400).json({
                success: false,
                error: 'This poll has expired'
            });
        }

        // Add vote
        if (poll.addVote(parseInt(optionIndex))) {
            await poll.save();
            
            // Record that this voter has voted
            votedPolls.add(voterKey);
            
            // Clean up after 24 hours (optional)
            setTimeout(() => votedPolls.delete(voterKey), 24 * 60 * 60 * 1000);

            res.status(200).json({
                success: true,
                message: 'Vote recorded successfully',
                data: {
                    totalVotes: poll.totalVotes,
                    optionVotes: poll.options[optionIndex].votes
                }
            });
        } else {
            res.status(400).json({
                success: false,
                error: 'Invalid option'
            });
        }
    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
};