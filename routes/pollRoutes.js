const express = require('express');
const router = express.Router();
const {
    createPoll,
    getAllPolls,
    getPoll,
    getPollResults,
    deletePoll
} = require('../controllers/pollController');

router.route('/')
    .post(createPoll)
    .get(getAllPolls);

router.route('/:id')
    .get(getPoll)
    .delete(deletePoll);

router.route('/:id/results')
    .get(getPollResults);

module.exports = router;