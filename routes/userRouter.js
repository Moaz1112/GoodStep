const express = require('express');

const {
    retrieveUser,
    updateUser
} = require('../controllers/userController');

const {
    verifyToken
} = require('../middlewares/authMiddlewares');

const userRouter = express.Router();

userRouter.get('/me', verifyToken, retrieveUser);

userRouter.put('/me', verifyToken, updateUser);

module.exports = userRouter;