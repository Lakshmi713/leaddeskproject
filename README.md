# LeadDesk – Customer Enquiry Management System

LeadDesk is a web-based customer enquiry management system that allows visitors to submit enquiries and administrators to manage, track, search, filter, and update customer leads through a secure dashboard.

## 1. Features

### Public Enquiry Portal
- Customer enquiry submission form.
- Input validation for name, email, phone, company, budget, and message.
- Duplicate enquiry detection using email or phone within 24 hours.
- Existing enquiries are updated instead of creating duplicate records.
- Honeypot spam protection.
- Rate limiting: maximum 5 submissions per IP within a one-hour window.

### Admin Authentication
- Password-based administrator login.
- Secure session using HMAC-SHA256.
- HTTP-only session cookie.
- Eight-hour session expiration.
- Protected administrator routes.
- Logout functionality.

### Lead Management Dashboard
- View customer enquiries.
- Search leads by name, email, and phone.
- Filter leads by budget.
- View lead details and activity history.
- Update lead status:
  - New
  - Contacted
  - Qualified
  - Converted
  - Lost
- Delete leads.
- Dashboard summary cards.
- Export filtered leads to CSV.

## 2. Technology Stack

| Component | Technology |
|---|---|
| Frontend | Next.js, React |
| Styling | Tailwind CSS |
| Backend | Next.js API Routes |
| Database | MongoDB Atlas |
| Authentication | HMAC-SHA256 signed sessions |
| Runtime | Node.js |
| Deployment | Vercel |

## 3. Project Setup

### Prerequisites

- Node.js
- npm
- MongoDB Atlas account

### Installation

Clone the repository:

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
```

Navigate into the project:

```bash
cd leaddeskproject
```

Install dependencies:

```bash
npm install
```

### Environment Variables

Create a `.env.local` file in the project root.

Add the following variables:

```env
MONGODB_URI=your_mongodb_connection_string
ADMIN_PASSWORD=your_admin_password
ADMIN_SESSION_SECRET=your_long_random_secret
```

**Important:**
- Replace the example values with your actual credentials.
- Never upload `.env.local` to GitHub.
- Use strong passwords and a randomly generated session secret.
- Configure the same variables in your deployment platform.

### Run Development Server

```bash
npm run dev
```

Open:

http://localhost:3000

### Production Build

```bash
npm run build
```

### Run Production Server Locally

```bash
npm run start
```

## 4. Database Structure

MongoDB database: `leaddesk`

### leads Collection

Stores customer enquiry information, including:

- Customer name
- Email
- Phone
- Company
- Budget
- Message
- Lead status
- Creation and update timestamps
- Status history

### rateLimitCounters Collection

Stores IP-based rate-limit counters, including:

- IP address
- Window start time
- Submission count

## 5. API Endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/leads` | Submit a customer enquiry |
| POST | `/api/admin/login` | Administrator login |
| POST | `/api/admin/logout` | Administrator logout |
| GET | `/api/admin/leads` | Retrieve leads |
| PATCH | `/api/admin/leads` | Update lead status |
| DELETE | `/api/admin/leads` | Delete a lead |
| GET | `/api/admin/leads/[id]` | Retrieve individual lead |
| PATCH | `/api/admin/leads/[id]` | Update individual lead |
| DELETE | `/api/admin/leads/[id]` | Delete individual lead |

Administrator endpoints require a valid admin session.

## 6. Security Measures

- Server-side input validation.
- Email and phone format validation.
- Duplicate enquiry prevention.
- Honeypot spam protection.
- IP-based rate limiting.
- Secure administrator authentication.
- HTTP-only session cookies.
- Session expiration.
- Protected admin APIs.
- Environment variables for sensitive credentials.
- Git exclusion of environment files.
- CSV formula-injection protection.

## 7. Future Improvements (Next Two Days)

1. Add automated unit and integration tests for API endpoints.
2. Implement rate limiting for repeated failed administrator login attempts.
3. Improve pagination and database indexing for larger lead volumes.
4. Consolidate duplicate lead-update and deletion API handlers.
5. Add monitoring, logging, and improved error reporting.
6. Perform deployment testing and security verification.

## 8. AI Usage Disclosure

AI assistance was used during development for code explanations, debugging support, reviewing implementation approaches, and documentation preparation.

The application code and functionality were reviewed and tested during development.

## 9. Deployment

The application can be deployed using Vercel.

Deployment steps:

1. Push the project to GitHub.
2. Import the repository into Vercel.
3. Configure the required environment variables.
4. Deploy the application.
5. Verify the public enquiry form and administrator dashboard.

---

**LeadDesk – Customer Enquiry Management System**