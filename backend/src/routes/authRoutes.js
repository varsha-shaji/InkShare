import express from 'express';
import { register, login, updateProfile, changePassword, updateProfileImage, getProfile } from '../controllers/authController.js';
import multer from 'multer';
import path from 'path';
import { sessionAuth, protect } from '../middleware/auth.js';

const router = express.Router();

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, 'uploads/');
  },
  filename: function (req, file, cb) {
    const ext = path.extname(file.originalname);
    cb(null, file.fieldname + '-' + Date.now() + ext);
  }
});
const upload = multer({ storage });


router.post('/register', upload.single('avatar'), register);
router.post('/login', login);
router.get('/profile', protect, getProfile);
router.put('/profile', protect, updateProfile);
router.put('/change-password', protect, changePassword);
router.put('/profile-image', protect, upload.single('avatar'), updateProfileImage);

export default router;