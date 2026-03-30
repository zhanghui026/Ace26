---
title: Passwordless Login with Magic Links Implementation Plan
created: 2026-02-04
status: planning
---

# Passwordless Login with Magic Links - Implementation Plan

## Executive Summary

This document outlines a comprehensive implementation plan for integrating passwordless authentication via magic links into the existing authentication system. The current system uses OpenAuth with JWT tokens and supports GitHub/Google OAuth providers. This feature will add email-based passwordless authentication as an additional provider.

---

## 1. Architecture Overview

### Current State
- **Auth Provider**: OpenAuth (Cloudflare Workers)
- **Providers**: GitHub, Google OIDC
- **Storage**: MySQL with Drizzle ORM
- **Frontend**: SolidJS/React with TypeScript
- **Email Service**: SendGrid (pre-configured)
- **Database**: PostgreSQL with Drizzle ORM

### Magic Links Flow
```
User Email Input → Generate Token → Send Email → Token Validation → JWT Creation → Session
     ↓                  ↓              ↓              ↓              ↓           ↓
Browser          Database           SendGrid      URL Click     Subject       User Session
```

---

## 2. Database Schema Changes

### New Table: `MagicLinkTokens`
Store one-time use tokens for magic link authentication.

```typescript
// File: packages/console/core/src/schema/magic-link.sql.ts
export const MagicLinkTokenTable = mysqlTable(
  "magic_link_tokens",
  {
    id: id(), // Primary key (ULID)
    email: varchar("email", { length: 255 }).notNull(),
    token: varchar("token", { length: 255 }).notNull().unique(), // Secure random token
    accountID: ulid("account_id"), // Links to existing or new account
    isUsed: boolean("is_used").notNull().default(false),
    expiresAt: timestamp("expires_at").notNull(), // 15 min expiry
    createdAt: timestamp("created_at").notNull().defaultNow(),
    ...timestamps,
  },
  (table) => [
    primaryKey({ columns: [table.id] }),
    uniqueIndex("token_idx").on(table.token),
    index("email_idx").on(table.email),
    index("account_idx").on(table.accountID),
    index("expires_idx").on(table.expiresAt),
  ],
)
```

### Update: `AuthTable`
Add "email" as a provider option (already prepared in current code).

---

## 3. Backend Implementation

### 3.1 Magic Link Token Service
**File**: `packages/console/core/src/services/magic-link.service.ts`

**Responsibilities**:
- Generate cryptographically secure tokens
- Store tokens in database
- Validate token expiry and single-use constraint
- Clean up expired tokens (background job)

```typescript
// Pseudocode structure
export class MagicLinkService {
  // Generate 32-byte secure random token (base64 encoded)
  static generateToken(): string

  // Store token in database with 15-min expiry
  static async createMagicLink(email: string): Promise<string>

  // Verify token validity and mark as used
  static async validateAndConsumeMagicLink(token: string): Promise<{
    email: string
    accountID?: string
  }>

  // Cleanup expired tokens (run as periodic job)
  static async cleanupExpiredTokens(): Promise<number>

  // Resend token for existing email
  static async resendMagicLink(email: string): Promise<void>
}
```

### 3.2 Email Service Integration
**File**: `packages/console/mail/src/magic-link.email.ts`

**Use existing SendGrid configuration**:
- Template: Create transactional template in SendGrid dashboard
- Template ID: Store in `Resource` configuration
- Dynamic variables: `{magicLinkURL}`, `{expiryMinutes}`, `{userEmail}`

```typescript
// Pseudocode
export async function sendMagicLinkEmail(
  email: string,
  magicLinkURL: string,
  expiryMinutes: number = 15
): Promise<void> {
  // Use SendGrid template
  // Subject: "Your magic link to sign in"
  // Body: HTML with prominent button linking to {magicLinkURL}
  // Include expiry time warning
}
```

### 3.3 Auth Function Updates
**File**: `packages/console/function/src/auth.ts`

**Add Email Provider**:
- Uncomment the email provider section (currently commented out lines 55-97)
- Implement proper handler with magic link logic
- Add state machine: "email" → "verify-token"

### 3.4 Token Verification Endpoint
**File**: `packages/console/function/src/verify-magic-link.ts`

**New endpoint**: `POST /auth/verify-magic-link`

```typescript
export default {
  async fetch(request: Request, env: Env) {
    // Extract token from query param: ?token=XXX
    // Call MagicLinkService.validateAndConsumeMagicLink()
    // Create account if not exists
    // Return OpenAuth session/JWT
  },
}
```

---

## 4. Frontend Implementation

### 4.1 Email Input Page
**File**: `packages/console/app/src/routes/auth/email.tsx`

**Features**:
- Email input form with validation
- Loading state during submission
- Success message: "Check your email for the magic link"
- Error handling for invalid emails
- Rate limiting feedback (max 5 requests per hour per email)

### 4.2 Magic Link Callback Handler
**File**: `packages/console/app/src/routes/auth/magic-link-callback.tsx`

**Features**:
- Extract token from URL query parameter
- Verify token with backend
- Handle loading state
- Redirect to workspace on success
- Show error messages for expired/invalid tokens
- Auto-logout expired sessions before creating new one

### 4.3 Auth Flow Component Updates
**File**: `packages/console/app/src/context/auth.ts`

**Updates**:
- Add "email" provider option in UI
- Update AuthClient to support magic link flow
- Handle redirect from magic link callback

### 4.4 UI/UX Components
- **AuthTabs**: Add "Email" tab alongside GitHub/Google
- **MagicLinkForm**: Email input with validation
- **TokenExpiredModal**: Show when token expires
- **ResendLink**: Allow resending magic link (with cooldown)

---

## 5. Security Considerations

### Token Security
- **Generation**: Use `crypto.getRandomValues()` for 32-byte tokens
- **Storage**: Hash tokens in database using bcrypt or Argon2
- **Transmission**: HTTPS only, include in URL path (not query params if possible)
- **Expiry**: 15 minutes from creation
- **Single-use**: Mark consumed immediately, prevent reuse
- **Rotation**: No token reuse after consumption

### Rate Limiting
- **Per email**: Max 5 magic link requests per hour
- **Per IP**: Max 20 requests per hour
- **Verify requests**: Max 5 failed attempts before temporary lockout (30 min)

### Email Validation
- Verify email format before token generation
- Check for disposable email domains (optional)
- Implement double opt-in for new accounts

### Account Linking
- If email already associated with account: Use existing
- If email not found: Create new account
- If user has multiple OAuth providers: Link to existing account

---

## 6. Implementation Phases

### Phase 1: Backend Infrastructure (Days 1-3)
- [ ] Create `MagicLinkTokenTable` schema
- [ ] Implement `MagicLinkService` (token generation, validation, cleanup)
- [ ] Setup SendGrid email template
- [ ] Implement email sending function
- [ ] Add token verification endpoint
- [ ] Write unit tests for service layer

**Testing**:
- Token generation randomness and uniqueness
- Expiry validation logic
- Single-use enforcement
- Email delivery verification

### Phase 2: Auth Provider Integration (Days 4-5)
- [ ] Uncomment and implement email provider in OpenAuth
- [ ] Add email input UI handler
- [ ] Implement token verification flow
- [ ] Update AuthTable with email provider support
- [ ] Add state machine handling

**Testing**:
- End-to-end magic link flow
- Account creation/linking logic
- Provider conflict resolution

### Phase 3: Frontend UI (Days 6-7)
- [ ] Create email input page
- [ ] Create magic link callback handler
- [ ] Add "Email" tab to auth flow
- [ ] Implement error states and messaging
- [ ] Add resend magic link functionality

**Testing**:
- Form validation
- Token verification callback
- Error states and recovery
- Browser back/forward handling

### Phase 4: Testing & Deployment (Days 8-10)
- [ ] Integration testing across stack
- [ ] Security audit (token handling, rate limiting)
- [ ] Performance testing (email delivery)
- [ ] Load testing (concurrent magic link requests)
- [ ] Staging environment validation
- [ ] Production deployment

---

## 7. Configuration & Environment Variables

### Cloudflare Worker Environment (`wrangler.toml`)
```toml
[env.production]
vars = {
  MAGIC_LINK_EXPIRY_MINUTES = 15
  MAGIC_LINK_MAX_REQUESTS_PER_HOUR = 5
  SENDGRID_MAGIC_LINK_TEMPLATE_ID = "d-xxx..."
}
```

### Backend Configuration (`Resource` class)
```typescript
export const MagicLink = {
  expiryMinutes: 15,
  maxRequestsPerHour: 5,
  sendgridTemplateId: "d-xxx...",
}
```

### Frontend Environment (`.env.local`)
```
VITE_MAGIC_LINK_CALLBACK_URL=https://console.app/auth/magic-link-callback
```

---

## 8. Testing Strategy

### Unit Tests
- Token generation (randomness, length, encoding)
- Token validation logic
- Expiry calculations
- Rate limiting logic

### Integration Tests
- Magic link creation → email send → token verification
- Account creation vs linking
- Multiple provider linking
- Concurrent requests handling

### End-to-End Tests
- User signup via magic link
- User login via magic link
- Token expiry handling
- Email resend functionality
- Provider switching

### Security Tests
- Token reuse prevention
- Timing attack resistance
- Rate limiting enforcement
- Email enumeration protection

---

## 9. Success Criteria

- [ ] Magic links generated and sent successfully
- [ ] Tokens expire after 15 minutes
- [ ] Tokens are single-use (cannot be reused)
- [ ] Users can sign up with email
- [ ] Existing users can log in with email
- [ ] Rate limiting prevents abuse (5 req/hour per email)
- [ ] SendGrid email delivery confirmation
- [ ] Error messages are clear and actionable
- [ ] Performance: Email delivery < 5 seconds
- [ ] Performance: Token verification < 100ms
- [ ] 95%+ unit test coverage for MagicLinkService

---

## 10. Rollback Strategy

### Canary Deployment
1. Enable for 10% of users first
2. Monitor error rates and email delivery metrics
3. Gradually increase to 100%

### Kill Switch
- Feature flag: `ENABLE_MAGIC_LINKS=false` disables entire flow
- Fallback: Users can still use GitHub/Google OAuth

### Monitoring
- Token generation rate
- Email delivery success rate
- Token verification latency
- Error rate tracking

---

## 11. Documentation & Handoff

### Code Documentation
- JSDoc comments on all public methods
- README in `packages/console/core/src/services/`
- Architecture decision record (ADR)

### User Documentation
- Help article: "Sign in with Magic Link"
- Troubleshooting guide
- FAQ section

### Team Documentation
- Implementation runbook
- Monitoring dashboards
- Incident response procedures

---

## 12. Dependencies & External Services

### New Dependencies Needed
```json
{
  "crypto": "builtin",
  "argon2-browser": "^1.3.0"
}
```

### Existing Services
- SendGrid (configured, ready to use)
- PostgreSQL/MySQL (already in use)
- OpenAuth (already integrated)
- Cloudflare Workers (current auth platform)

---

## 13. File Structure Summary

```
packages/console/core/src/
├── schema/
│   └── magic-link.sql.ts (NEW)
├── services/
│   └── magic-link.service.ts (NEW)
└── ...

packages/console/mail/src/
├── magic-link.email.ts (NEW)
└── ...

packages/console/function/src/
├── auth.ts (UPDATE - uncomment email provider)
├── verify-magic-link.ts (NEW)
└── ...

packages/console/app/src/
├── routes/auth/
│   ├── email.tsx (NEW)
│   └── magic-link-callback.tsx (NEW)
├── context/
│   └── auth.ts (UPDATE)
└── components/
    └── auth/
        ├── EmailAuthForm.tsx (NEW)
        └── ResendMagicLink.tsx (NEW)
```

---

## 14. Risk Assessment

| Risk | Probability | Impact | Mitigation |
|------|-------------|--------|-----------|
| Email delivery failure | Medium | High | Test with SendGrid, implement retry logic, fallback to resend |
| Token collision | Very Low | High | Use crypto.getRandomValues, 32-byte tokens, unique constraint |
| Rate limit bypass | Low | Medium | Implement at multiple layers (email, IP, account) |
| Account takeover | Low | High | Add verification email, implement CAPTCHA on resend, audit logs |
| Performance degradation | Low | Medium | Cache token validation, async email sending, database indexing |

---

## 15. Next Steps

1. **Immediate**: Review this plan with team, get approval
2. **Week 1**: Begin Phase 1 (backend infrastructure)
3. **Week 2**: Complete Phase 2-3 (integration and UI)
4. **Week 3**: Testing and deployment
5. **Ongoing**: Monitor, optimize, and gather user feedback

---

## Appendix: Code Examples

### Example: Token Generation
```typescript
import { crypto } from 'crypto'

function generateMagicLinkToken(): string {
  const bytes = new Uint8Array(32)
  crypto.getRandomValues(bytes)
  return Array.from(bytes)
    .map(b => b.toString(16).padStart(2, '0'))
    .join('')
}
```

### Example: Magic Link URL
```
https://console.app/auth/magic-link-callback?token=a1b2c3d4e5f6g7h8...
```

### Example: Rate Limiting (Redis)
```typescript
const key = `magic-link:${email}:${new Date().toISOString().slice(0, 13)}`
const count = await redis.incr(key)
if (count === 1) await redis.expire(key, 3600) // 1 hour
if (count > 5) throw new Error('Too many requests')
```

---

**Document Status**: Ready for Implementation
**Last Updated**: 2026-02-04
**Approval**: Pending
