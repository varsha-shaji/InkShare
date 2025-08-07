# InkShare

A collaborative document management system with rich editing, version history, and real-time collaboration features.

## Features

- **User Authentication**
  - Register, login, and logout
  - Avatar image upload (not just URL)
  - JWT-based authentication
- **Protected Dashboard**
  - All dashboard tabs/pages require login
  - Logout redirects to login page
- **Profile Management**
  - View and update name and avatar
  - Change password (toggle section)
- **Sidebar Navigation**
  - User details (avatar, name, email)
  - Navigation: Dashboard, Profile, My Documents, Shared With Me, Invitations
  - Hover and active state styling
- **Document Management**
  - Create, view, edit, and delete documents
  - Create document via SweetAlert modal
  - Documents displayed as cards with content preview and Open button
  - Open document in new tab for editing
- **WYSIWYG Document Editor**
  - CKEditor 5 Classic (with image upload, tables, links, code blocks, etc.)with markdown support
  - (Optionally) Custom color picker for text color
  - Export as Word (.doc) and PDF
  - Fixed editor size, resizable images/tables
- **Version History**
  - Track document versions (content, editor, timestamp)
  - Rollback (revoke) to any version, trimming subsequent versions
  - Show who edited each version (name/email)
- **Collaboration**
  - Add collaborators by email (search and invite)
  - Invitations page to accept/reject invites
  - Shared With Me page for documents you collaborate on
- **UI/UX**
  - Animated gradient backgrounds for Home, Login, Register
  - Modern, responsive card and button styles
  - Header bar with "InkShare" branding
- **Backend**
  - Node.js, Express.js, MongoDB, Mongoose
  - MVC structure (controllers, models, routes)
  - Multer for file uploads (avatars, images)
  - CORS, JWT middleware
  - Static file serving for uploads

## Demo Images

![Home Page](./InkShare1.png)  
*Figure 1: Home Page of InkShare*

![Dashboard of user](./InkShare2.png)  
*Figure 2: Editor Interface*

![Documents list page of user](./InkShare3.png)  
*Figure 3: Collaboration View*

![Document Editor page with version history](./InkShare4.png)  
*Figure 4: Document History and Versioning*


---

## Getting Started

1. Clone the repo
2. Install dependencies in both `backend` and `frontend`
3. Set up your `.env` in `backend` with your MongoDB URI and JWT secret
4. Start backend and frontend servers
5. Register a user and explore all features!

---

## License
MIT
