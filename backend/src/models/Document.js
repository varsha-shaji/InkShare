import mongoose from 'mongoose';

const versionSchema = new mongoose.Schema({
  content: { type: String, required: true }, // Tiptap JSON string
  editedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  editedAt: { type: Date, default: Date.now },
});

const documentSchema = new mongoose.Schema({
  name: { type: String, required: true },
  content: { type: String, default: '' }, // Tiptap JSON string
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  collaborators: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  lastEditedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  versions: [versionSchema],
  pendingInvites: [{
    email: { type: String, required: true },
    invitedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    invitedAt: { type: Date, default: Date.now }
  }],
}, { timestamps: true });

const Document = mongoose.model('Document', documentSchema);
export default Document;
