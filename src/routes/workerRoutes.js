const express = require('express');
const router = express.Router();
const { getWorkers, getNearbyWorkers, updateWorkerLocation } = require('../controllers/workerController');

router.get('/', getWorkers);
router.get('/nearby', getNearbyWorkers);
router.put('/:id/location', updateWorkerLocation);

module.exports = router;
