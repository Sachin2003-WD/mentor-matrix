const express = require('express');
const router = express.Router();
const {
  updateProfile,
  uploadProfilePicture,
  changePassword,
  getProfile
} = require('../controllers/profileController');
const { protect } = require('../middleware/auth');
const upload = require('../middleware/upload');

router.use(protect);

router.get('/', getProfile);
router.put('/', updateProfile);
router.post('/picture', upload.single('profilePicture'), uploadProfilePicture);
router.put('/password', changePassword);

module.exports = router;