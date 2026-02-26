1. **auth.app** (Priority 1: Core для всіх).
   - **Структура** (як ви описали):
     ```
     apps/auth.app/
     ├── src/
     │   └── ui/
     │       ├── api/
     │       │   └── AuthMiddleware.js  # Middleware для server (check token/roles)
     │       └── react-bootstrap/       # UI (React for editor? Or vanilla? Assume Bootstrap CSS + JS)
     │           └── Editor/
     │               ├── Users/
     │               │   ├── List.jsx   # Table of users (filter by role)
     │               │   ├── Create.jsx # Reg form (Membership fields)
     │               │   ├── Update.jsx # Edit profile/roles
     │               │   ├── Access.jsx # Role assignments (drag-drop?)
     │               │   └── Delete.jsx # Bulk delete
     │               └── Roles/
     │                   ├── List.jsx   # Roles table (from config)
     │                   ├── Create.jsx # New role + perms
     │                   ├── Update.jsx
     │                   ├── Access.jsx # Assign to users/groups
     │                   └── Delete.jsx
     │               └── Tokens/
     │                   └── List.jsx   # Active tokens (revoke)
     └── package.json              # deps: react-bootstrap, Membership from auth-core
     ├── README.md.js              # Tests/docs
     └── index.js                  # Export as per pattern
     ```
   - **Реалізація**: Vanilla core + React for Editor (if needed; else Bootstrap JS). Middleware: Extend http-node (add to req.user = Membership).
   - **Тести (README.md.js + test:scenes)**:
     - Unit: "How to create user with membership?" – new Membership({roles: ['user']}), assert.can('read', 'news').
     - Scenes (Playwright): Open auth.app → Register → Verify → Login → Edit roles → Assert redirect to dashboard.
   - **Export**:
     ```js
     import AuthMiddleware from './src/ui/api/AuthMiddleware.js'
     import UsersList from './src/ui/react-bootstrap/Editor/Users/List.jsx'

     export default {
       App: class AuthApp { /* init UI */ },
       ui: {
         api: { Router: null, Middleware: AuthMiddleware },
         "react-bootstrap": {
           components: [["UsersList", () => import('./src/ui/react-bootstrap/Editor/Users/List.jsx')]],
           // ... other (Create, Update, etc.)
         }
       }
     }
     ```
   - **Мілстоун**: Working reg/login + role UI. pnpm test + test:scenes = green.
