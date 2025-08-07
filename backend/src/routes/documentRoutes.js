import express from 'express';
import { protect } from '../middleware/auth.js';
import { createDocument, getMyDocuments, getDocumentById, updateDocument, rollbackVersion, searchUsers, inviteCollaborator, acceptCollaboration, getInvitationsForUser, getSharedWithMe, deleteDocument, getRecentActivity } from '../controllers/documentController.js';

const router = express.Router();

router.post('/', protect, createDocument);
router.get('/invitations', protect, getInvitationsForUser);
router.get('/shared', protect, getSharedWithMe);
router.get('/recent-activity', protect, getRecentActivity);
router.get('/', protect, getMyDocuments);
router.get('/:id', protect, getDocumentById);
router.put('/:id', protect, updateDocument);
router.post('/:id/rollback', protect, rollbackVersion);
router.get('/search/users', protect, searchUsers);
router.post('/:id/invite', protect, inviteCollaborator);
router.post('/:id/accept', protect, acceptCollaboration);
router.delete('/:id', protect, deleteDocument);

export default router;
