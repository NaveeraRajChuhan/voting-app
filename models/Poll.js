const mongoose = require('mongoose');

const pollSchema = new mongoose.Schema({
    question: {
        type: String,
        required: [true, 'Please add a question'],
        trim: true,
        maxlength: [200, 'Question cannot be more than 200 characters']
    },
    options: [{
        text: {
            type: String,
            required: true,
            trim: true
        },
        votes: {
            type: Number,
            default: 0
        }
    }],
    totalVotes: {
        type: Number,
        default: 0
    },
    createdBy: {
        type: String,
        default: 'Anonymous'
    },
    createdAt: {
        type: Date,
        default: Date.now
    },
    expiresAt: {
        type: Date,
        default: () => new Date(+new Date() + 30*24*60*60*1000) // 30 days default
    },
    isActive: {
        type: Boolean,
        default: true
    }
});

// Method to check if poll is expired
pollSchema.methods.isExpired = function() {
    return new Date() > this.expiresAt;
};

// Method to add vote
pollSchema.methods.addVote = function(optionIndex) {
    if (optionIndex >= 0 && optionIndex < this.options.length) {
        this.options[optionIndex].votes += 1;
        this.totalVotes += 1;
        return true;
    }
    return false;
};

module.exports = mongoose.model('Poll', pollSchema);