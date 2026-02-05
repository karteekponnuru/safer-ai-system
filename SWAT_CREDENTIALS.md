# SWAT Authentication Credentials

## Default SWAT User Accounts

The system has been pre-configured with three SWAT reviewer accounts for testing:

### Account 1
- **Username:** `alice.reviewer`
- **Password:** `SaferAI2026!`
- **Full Name:** Alice Reviewer
- **Email:** alice.reviewer@company.com

### Account 2
- **Username:** `bob.swat`
- **Password:** `SaferAI2026!`
- **Full Name:** Bob SWAT
- **Email:** bob.swat@company.com

### Account 3
- **Username:** `charlie.security`
- **Password:** `SaferAI2026!`
- **Full Name:** Charlie Security
- **Email:** charlie.security@company.com

## Login URL

Access the SWAT login page at: `/swat/login`

## How It Works

1. **Separate Authentication**: SWAT users have their own authentication system independent of developer OAuth
2. **Session Management**: SWAT sessions are stored in cookies and last for 8 hours
3. **Audit Logging**: Every decision made by a SWAT reviewer is logged with their username
4. **Password Security**: Passwords are hashed using SHA-256 (for production, consider bcrypt or argon2)

## Changing Passwords

To change a SWAT user's password, use the password hashing utility:

```javascript
import { hashPassword } from './server/swatAuth';
const newHash = hashPassword('your-new-password');
// Update the database: UPDATE swatUsers SET passwordHash = 'newHash' WHERE username = 'username';
```

## Adding New SWAT Users

To add new SWAT reviewers:

```sql
INSERT INTO swatUsers (username, passwordHash, fullName, email, isActive)
VALUES ('new.user', 'hashed_password_here', 'Full Name', 'email@company.com', true);
```

## Security Notes

- All SWAT authentication is separate from developer OAuth
- SWAT sessions expire after 8 hours of inactivity
- Failed login attempts are not rate-limited (consider adding this for production)
- Passwords are currently hashed with SHA-256 (upgrade to bcrypt/argon2 for production)
