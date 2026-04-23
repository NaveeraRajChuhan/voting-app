const Poll = require('../models/Poll');

// @desc    Create a new poll
// @route   POST /api/polls
exports.createPoll = async (req, res) => {
    try {
        const { question, options, createdBy } = req.body;

        if (!question || !options || options.length < 2) {
            return res.status(400).json({
                success: false,
                error: 'Please provide a question and at least 2 options'
            });
        }

        // Format options for database
        const formattedOptions = options.map(option => ({
            text: option,
            votes: 0
        }));

        const poll = await Poll.create({
            question,
            options: formattedOptions,
            createdBy: createdBy || 'Anonymous'
        });

        res.status(201).json({
            success: true,
            data: poll
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
};

// @desc    Get all active polls
// @route   GET /api/polls
exports.getAllPolls = async (req, res) => {
    try {
        const polls = await Poll.find({ isActive: true })
            .select('question options totalVotes createdAt expiresAt')
            .sort('-createdAt')
            .limit(50);

        res.status(200).json({
            success: true,
            count: polls.length,
            data: polls
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
};

// @desc    Get single poll
// @route   GET /api/polls/:id
exports.getPoll = async (req, res) => {
    try {
        const poll = await Poll.findById(req.params.id);

        if (!poll) {
            return res.status(404).json({
                success: false,
                error: 'Poll not found'
            });
        }

        // Check if poll is expired
        if (poll.isExpired()) {
            poll.isActive = false;
            await poll.save();
        }

        res.status(200).json({
            success: true,
            data: poll
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
};

// @desc    Get poll results
// @route   GET /api/polls/:id/results
exports.getPollResults = async (req, res) => {
    try {
        const poll = await Poll.findById(req.params.id);

        if (!poll) {
            return res.status(404).json({
                success: false,
                error: 'Poll not found'
            });
        }

        // Calculate percentages
        const resultsWithPercentage = poll.options.map(option => ({
            text: option.text,
            votes: option.votes,
            percentage: poll.totalVotes > 0 
                ? ((option.votes / poll.totalVotes) * 100).toFixed(1)
                : 0
        }));

        res.status(200).json({
            success: true,
            data: {
                _id: poll._id,
                question: poll.question,
                totalVotes: poll.totalVotes,
                options: resultsWithPercentage,
                createdAt: poll.createdAt,
                expiresAt: poll.expiresAt,
                isActive: !poll.isExpired()
            }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
};

// @desc    Delete poll
// @route   DELETE /api/polls/:id
exports.deletePoll = async (req, res) => {
    try {
        const poll = await Poll.findByIdAndDelete(req.params.id);

        if (!poll) {
            return res.status(404).json({
                success: false,
                error: 'Poll not found'
            });
        }

        res.status(200).json({
            success: true,
            data: {}
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
};