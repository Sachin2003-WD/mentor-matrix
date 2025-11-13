const express = require('express');
const router = express.Router();
const {
  sendMessage,
  getConversationMessages,
  getUserConversations,
  markMessagesAsRead,
  getUnreadCount,
  deleteMessage,
  getMessagesByBranch
} = require('../controllers/messageController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);

router.post('/', sendMessage);
router.get('/conversations', getUserConversations);
router.get('/conversation/:conversationId', getConversationMessages);
router.put('/read/:conversationId', markMessagesAsRead);
router.get('/unread/count', getUnreadCount);
router.delete('/:messageId', deleteMessage);
router.get('/branch/:branch', authorize('admin'), getMessagesByBranch);

module.exports = router;