import Document from '../models/Document.js';
import mongoose from 'mongoose';
import User from '../models/User.js';

export async function createDocument(req, res) {
  try {
    const { name } = req.body;
    if (!name) return res.status(400).json({ message: 'Name is required' });
    const doc = new Document({
      name,
      content: '{}', // Use '{}' instead of ''
      createdBy: req.user._id,
      collaborators: [],
      lastEditedBy: req.user._id,
      versions: [{ content: '{}', editedBy: req.user._id, editedAt: new Date() }],
    });
    await doc.save();
    res.status(201).json({ document: doc });
  } catch (err) {
    console.error('createDocument error:', err, 'req.user:', req.user, 'req.body:', req.body);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
}

export async function getInvitationsForUser(req, res) {
  try {
    const userEmail = req.user.email;
    const invitations = await Document.find({ 'pendingInvites.email': userEmail })
      .select('name _id pendingInvites createdBy')
      .lean();
    // Add invitedBy info for display
    for (const doc of invitations) {
      const invite = doc.pendingInvites.find(inv => inv.email === userEmail);
      if (invite && invite.invitedBy) {
        const inviter = await User.findById(invite.invitedBy).select('email fullName');
        doc.invitedByEmail = inviter?.email;
        doc.invitedByName = inviter?.fullName;
      }
    }
    return res.json({ invitations });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
}

// Update getMyDocuments to only show owned/created documents
export async function getMyDocuments(req, res) {
  try {
    const userId = req.user._id;
    const docs = await Document.find({ $or: [
      { owner: userId },
      { createdBy: userId }
    ] }).sort({ updatedAt: -1 });
    res.json({ documents: docs });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
}

// Add getSharedWithMe endpoint
export async function getSharedWithMe(req, res) {
  try {
    const userId = req.user._id;
    const docs = await Document.find({ collaborators: userId }).sort({ updatedAt: -1 });
    res.json({ documents: docs });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
}

export async function getDocumentById(req, res) {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) return res.status(400).json({ message: 'Invalid document id' });
    const doc = await Document.findById(id).lean();
    if (!doc) return res.status(404).json({ message: 'Document not found' });
    const userId = req.user._id.toString();
    if (
      doc.createdBy.toString() !== userId &&
      (!doc.collaborators || !doc.collaborators.map(String).includes(userId))
    ) {
      return res.status(403).json({ message: 'Forbidden' });
    }
    // Populate editedBy for each version
    const userIds = doc.versions.map(v => v.editedBy).filter(Boolean);
    const userMap = {};
    if (userIds.length) {
      const users = await User.find({ _id: { $in: userIds } }).select('fullName email _id');
      users.forEach(u => { userMap[u._id.toString()] = { fullName: u.fullName, email: u.email }; });
    }
    doc.versions = doc.versions.map(v => ({
      ...v,
      editedBy: userMap[v.editedBy?.toString()] || v.editedBy
    }));
    res.json({ document: doc });
  } catch (err) {
    console.error('getDocumentById error:', err, 'req.user:', req.user);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
}

export async function updateDocument(req, res) {
  try {
    const { id } = req.params;
    const { content } = req.body;
    if (!mongoose.Types.ObjectId.isValid(id)) return res.status(400).json({ message: 'Invalid document id' });
    const doc = await Document.findById(id);
    if (!doc) return res.status(404).json({ message: 'Document not found' });
    const userId = req.user._id.toString();
    if (
      doc.createdBy.toString() !== userId &&
      (!doc.collaborators || !doc.collaborators.map(String).includes(userId))
    ) {
      return res.status(403).json({ message: 'Forbidden' });
    }
    doc.versions.push({ content: doc.content, editedBy: req.user._id, editedAt: new Date() });
    doc.content = content;
    doc.lastEditedBy = req.user._id;
    doc.updatedAt = new Date();
    await doc.save();
    // Populate editedBy for each version
    const leanDoc = doc.toObject();
    const userIds = leanDoc.versions.map(v => v.editedBy).filter(Boolean);
    const userMap = {};
    if (userIds.length) {
      const users = await User.find({ _id: { $in: userIds } }).select('fullName email _id');
      users.forEach(u => { userMap[u._id.toString()] = { fullName: u.fullName, email: u.email }; });
    }
    leanDoc.versions = leanDoc.versions.map(v => ({
      ...v,
      editedBy: userMap[v.editedBy?.toString()] || v.editedBy
    }));
    res.json({ document: leanDoc });
  } catch (err) {
    console.error('updateDocument error:', err, 'req.user:', req.user, 'req.body:', req.body);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
}

export async function rollbackVersion(req, res) {
  try {
    const { id } = req.params;
    const { versionIdx } = req.body;
    if (!mongoose.Types.ObjectId.isValid(id)) return res.status(400).json({ message: 'Invalid document id' });
    const doc = await Document.findById(id);
    if (!doc) return res.status(404).json({ message: 'Document not found' });
    const userId = req.user._id.toString();
    if (
      doc.createdBy.toString() !== userId &&
      (!doc.collaborators || !doc.collaborators.map(String).includes(userId))
    ) {
      return res.status(403).json({ message: 'Forbidden' });
    }
    if (!doc.versions[versionIdx]) return res.status(400).json({ message: 'Invalid version' });

    // Restore content to the selected version's content
    doc.content = doc.versions[versionIdx].content;
    doc.lastEditedBy = req.user._id;
    doc.updatedAt = new Date();

    // Remove all versions after the restored one (including any unsaved/unsynced content)
    doc.versions = doc.versions.slice(0, versionIdx + 1);

    await doc.save();
    // Populate editedBy for each version
    const leanDoc = doc.toObject();
    const userIds = leanDoc.versions.map(v => v.editedBy).filter(Boolean);
    const userMap = {};
    if (userIds.length) {
      const users = await User.find({ _id: { $in: userIds } }).select('fullName email _id');
      users.forEach(u => { userMap[u._id.toString()] = { fullName: u.fullName, email: u.email }; });
    }
    leanDoc.versions = leanDoc.versions.map(v => ({
      ...v,
      editedBy: userMap[v.editedBy?.toString()] || v.editedBy
    }));
    res.json({ document: leanDoc });
  } catch (err) {
    console.error('rollbackVersion error:', err, 'req.user:', req.user, 'req.body:', req.body);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
}

export async function searchUsers(req, res) {
  try {
    const { search } = req.query;
    if (!search) return res.json({ users: [] });
    const users = await User.find({ email: { $regex: search, $options: 'i' } }).select('email _id fullName');
    res.json({ users });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
}

export async function inviteCollaborator(req, res) {
  try {
    const { id } = req.params;
    const { email } = req.body;
    const doc = await Document.findById(id);
    if (!doc) return res.status(404).json({ message: 'Document not found' });
    const user = await User.findOne({ email });
    if (!user) return res.status(404).json({ message: 'User not found. Ask them to register.' });
    if (doc.collaborators.includes(user._id)) return res.status(400).json({ message: 'User is already a collaborator.' });
    if (doc.pendingInvites.some(inv => inv.email === email)) return res.status(400).json({ message: 'Invite already sent.' });
    doc.pendingInvites.push({ email, invitedBy: req.user._id });
    await doc.save();
    res.json({ message: 'Invite sent.' });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
}

export async function acceptCollaboration(req, res) {
  try {
    const { id } = req.params;
    const doc = await Document.findById(id);
    if (!doc) return res.status(404).json({ message: 'Document not found' });
    const user = req.user;
    const inviteIdx = doc.pendingInvites.findIndex(inv => inv.email === user.email);
    if (inviteIdx === -1) return res.status(400).json({ message: 'No invite found for this user.' });
    doc.collaborators.push(user._id);
    doc.pendingInvites.splice(inviteIdx, 1);
    await doc.save();
    res.json({ message: 'Collaboration accepted.' });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
}

export async function deleteDocument(req, res) {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) return res.status(400).json({ message: 'Invalid document id' });
    const doc = await Document.findById(id);
    if (!doc) return res.status(404).json({ message: 'Document not found' });
    if (doc.createdBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Only the creator can delete this document.' });
    }
    await doc.deleteOne();
    res.json({ message: 'Document deleted.' });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
}

export async function getRecentActivity(req, res) {
  try {
    const userId = req.user._id;
    // Find all docs where user is creator or collaborator
    const docs = await Document.find({
      $or: [
        { createdBy: userId },
        { collaborators: userId }
      ]
    }).select('name _id versions');
    // Aggregate all versions edited by user
    let activities = [];
    docs.forEach(doc => {
      (doc.versions || []).forEach(v => {
        if (v.editedBy && v.editedBy.toString() === userId.toString()) {
          activities.push({
            docId: doc._id,
            docName: doc.name,
            editedAt: v.editedAt,
          });
        }
      });
    });
    // Sort by editedAt desc and take top 10
    activities.sort((a, b) => new Date(b.editedAt) - new Date(a.editedAt));
    activities = activities.slice(0, 10);
    res.json({ activities });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
}


