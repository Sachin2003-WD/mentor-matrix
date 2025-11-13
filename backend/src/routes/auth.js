const express = require('express');
const router = express.Router();
const { firebaseLogin, getMe, logout } = require('../controllers/authController');
const { protect } = require('../middleware/auth');

router.post('/firebase-login', firebaseLogin);
router.get('/me', protect, getMe);
router.post('/logout', protect, logout);

module.exports = router;