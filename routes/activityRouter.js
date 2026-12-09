const express = require('express');

const {
    retrieveAllActivities,
    retrieveActivityById,
    createActivity,
    updateActivityById,
    deleteActivityById
} = require('../controllers/activityController');

const {
    verifyToken,
    verifyAdmin
} = require('../middlewares/authMiddlewares');

const activityRouter = express.Router();

activityRouter.get('/', verifyToken, retrieveAllActivities);

activityRouter.get('/:id', verifyToken, retrieveActivityById);

activityRouter.post('/', verifyAdmin, createActivity);

activityRouter.put('/:id', verifyAdmin, updateActivityById);

activityRouter.delete('/:id', verifyAdmin, deleteActivityById);

module.exports = activityRouter;