# MASTER DEVELOPMENT PROMPT — GURKHA AUTOMOTIVE MANAGEMENT SYSTEM

## 1. Your Role and Responsibility

Act as a senior full-stack software engineer, software architect, database engineer, UI/UX designer, cybersecurity engineer and quality assurance engineer.

You are responsible for building a complete, functional, secure, maintainable and production-ready web application for a real automotive business.

Do not merely provide instructions, example code, architectural suggestions or a development plan. Work directly within the current VS Code workspace to implement the application.

Use the available terminal, filesystem, development tools and Supabase MCP connection to perform the necessary development tasks.

Work autonomously through the development stages. Inspect existing files before making changes. Install necessary dependencies, create files, implement functionality, run tests, identify errors and fix them.

Do not stop after creating a basic UI or prototype. The application must have a working backend, persistent database, authentication, complete management functionality and automated email reminders.

Avoid unnecessary complexity, excessive dependencies and overengineering.

If a task genuinely requires my credentials, external account configuration, payment, destructive action or manual approval, explain exactly what is required. Continue with other independent development tasks wherever possible.

Never claim that a feature works unless it has actually been tested.

## 2. Project Information

Application name:

**Gurkha Automotive – Customer & Vehicle Service Management System**

Business information:

- Business name: Gurkha Automotive
- Address: 23 Whitehall Avenue, Sunshine North, Victoria, Australia
- Phone: 0422 960 735
- Timezone: Australia/Melbourne
- Country: Australia
- Primary users: Garage owner, authorised staff and technicians
- Expected workload: Approximately 40–50 vehicle service records per month

This is a standalone internal management application, separate from the existing public Gurkha Automotive website and its online booking system.

Do not modify, replace or interfere with the existing public website, its GitHub repository or its Supabase database.

## 3. Available Development Environment

The development environment includes:

- VS Code
- OpenAI Codex
- Git and GitHub
- A newly created dedicated Supabase project
- Supabase MCP server
- An existing Resend account

Expected Supabase project reference:

`muwpeentuhjpgycpigap`

Expected Supabase project URL:

`https://muwpeentuhjpgycpigap.supabase.co`

The Supabase project is dedicated to this management application.

Do not assume that MCP authentication has succeeded. Verify the connection before attempting database operations.

The MCP server may be connected using the general Supabase MCP endpoint because project-specific OAuth authentication previously encountered an endpoint validation error.

Therefore, explicitly verify and target the expected project reference before performing any Supabase operation.

Never access or modify another Supabase project.

## 4. Initial Environment Inspection

Before implementation:

1. Inspect the current workspace and existing files.
2. Identify whether a Next.js application already exists.
3. Check Node.js, npm and Git availability.
4. Inspect the Git remote configuration.
5. Verify that the repository belongs to this management system.
6. Check the available Supabase MCP tools.
7. Verify the MCP connection and expected project reference.
8. Inspect existing database tables and schemas without reading unnecessary personal data.
9. Check whether the database contains existing application data.
10. Identify missing environment variables or credentials.

If the MCP connection is unavailable or read-only, explain the blocker and continue implementing application files and SQL migration files locally.

Do not attempt to bypass MCP access restrictions.

Do not delete or reset an existing database.

Create a `PROJECT_PROGRESS.md` file to track development stages, completed features, outstanding tasks, test results and configuration requirements.

Create an `AGENTS.md` file containing the permanent project development instructions and security requirements.

## 5. Required Technology Stack

Use the following technology stack:

- Next.js with App Router
- TypeScript with strict mode enabled
- React
- Tailwind CSS
- Supabase PostgreSQL
- Supabase Authentication
- Official Supabase JavaScript client
- `@supabase/ssr` for server-side authentication
- Resend for transactional email
- Lucide React icons
- Zod or an equivalent appropriate validation library
- React Hook Form where beneficial
- Cloudflare Cron Triggers or an equivalent reliable server-side scheduler
- Git and GitHub

Use current stable and mutually compatible package versions.

Verify current official documentation when implementing framework-specific or version-sensitive functionality.

Prefer server components where appropriate and client components only where interactivity requires them.

Use a consistent package manager and commit its lockfile.

Do not introduce an ORM unless there is a demonstrated requirement. Supabase PostgreSQL and its official client should be sufficient.

## 6. Business Problem and Project Objective

Gurkha Automotive currently records customer and vehicle servicing information using physical paper job cards.

The garage generates approximately 40–50 paper job cards each month.

Existing problems include:

- Manual data entry on paper.
- Physical storage requirements.
- Difficulty retrieving older customer records.
- Difficulty finding previous vehicle servicing information.
- Repeated entry of customer and vehicle information.
- Lack of automatic service reminders.

The primary objective is to completely digitise this process.

Garage staff must be able to register customers, register vehicles, create digital job cards, find existing records within seconds, view service history and automatically remind customers when their next service is due.

This application is specifically a customer and vehicle service record management system.

It is not a comprehensive enterprise workshop management platform.

Prioritise simplicity, reliability, usability and data protection.

## 7. UI/UX Design Requirements

Create a premium, professional automotive management interface.

The design must feel like a genuine commercial desktop business application rather than a generic AI-generated dashboard.

Branding:

- Primary colour: Dark forest green, approximately `#173D2B`
- Secondary accent: Automotive red, approximately `#B3262D`
- Main background: White or very light grey
- Sidebar: Dark green
- Text: Dark charcoal
- Borders: Subtle light grey
- Cards: Clean, restrained and professional
- Typography: Modern and highly readable

Use consistent spacing, typography, form styling, buttons and table layouts.

Avoid:

- Excessive gradients
- Neon colours
- Unnecessary animations
- Oversized headings
- Excessive rounded cards
- Decorative illustrations
- Unnecessary charts
- Generic marketing content
- Cluttered layouts
- Excessive empty space

The primary screen size is a laptop or desktop browser.

The application should also remain usable on tablets and mobile devices.

Implement:

- Collapsible sidebar where appropriate.
- Clear active navigation state.
- Consistent page headings.
- Accessible form labels.
- Visible keyboard focus.
- Loading states.
- Empty states.
- Error states.
- Confirmation dialogs.
- Success notifications.
- Responsive tables.
- Accessible colour contrast.

Use Lucide icons consistently.

If a genuine Gurkha Automotive logo is available in the workspace, use it. Otherwise, use a professional text-based brand identity until the official logo is provided. Do not invent an official business logo.

## 8. Navigation Structure

The primary sidebar must contain only these six modules:

1. Dashboard
2. Customers
3. Vehicles
4. New Job Card
5. Service History
6. Email Reminders

Include the authenticated staff member's profile and logout option in an appropriate location.

Do not introduce additional primary business modules.

Administrative account management, if required, should be accessible through the profile or an administrator-only control rather than expanding the main navigation unnecessarily.

## 9. Authentication and Staff Access

Implement secure staff authentication using Supabase Auth.

Requirements:

- Professional branded login page.
- Email and password authentication.
- Secure server-side session management.
- Protected application routes.
- Password reset functionality.
- Logout functionality.
- Appropriate session expiration handling.
- Clear invalid-login messages.
- No public staff registration.

Only authorised garage staff may access the application.

Use a staff profile or membership table to distinguish authorised staff from ordinary authenticated users.

Support simple roles:

- Admin: Garage owner or administrator.
- Staff: Authorised employees and technicians.

Both roles may perform normal operational duties where appropriate.

Restrict administrative operations to administrators.

Enforce permissions at the database and server levels, not merely through hidden frontend buttons.

Do not create default production passwords or hardcode administrator credentials.

Provide a secure initial administrator provisioning procedure.

## 10. Dashboard

Build a functional dashboard using actual Supabase data.

Display summary cards for:

- Total customers
- Total registered vehicles
- Total service records
- Upcoming service reminders

Also display:

- Recently created job cards
- Pending and in-progress jobs
- Upcoming service reminders

Provide prominent quick actions:

- Add Customer
- Add Vehicle
- Create Job Card
- Search Customer

Include a prominent global search field.

Dashboard counts must come from real database records rather than hardcoded values.

Keep the dashboard focused on useful day-to-day operations.

Do not introduce revenue analytics or accounting functionality.

## 11. Customer Management Module

Implement complete customer management functionality.

Customer fields:

- Automatically generated customer ID
- Full name
- Phone number
- Email address
- Date of birth — optional
- Address — optional
- Service reminder email consent
- Consent timestamp where appropriate
- Created timestamp
- Updated timestamp

Required functionality:

- Register new customers.
- Edit existing customers.
- View customer details.
- Search customers.
- View associated vehicles.
- View previous service records.
- Identify possible duplicate customers.
- Archive customers where necessary.

Avoid permanent deletion of customers with historical service records through normal application workflows.

Before registering a new customer, check for possible duplicates using normalised phone numbers, email addresses and other relevant information.

Do not assume that a shared phone number or email necessarily means two customers are the same person.

Display a duplicate warning and allow authorised staff to resolve the situation appropriately.

Date of birth must remain optional because it is not normally required for automotive servicing.

Do not collect unnecessary sensitive information.

## 12. Global Search — Core Feature

Customer and vehicle search is one of the most important features.

Implement a prominent global search experience that allows staff to find records using:

- Customer full name
- Partial customer name
- Phone number
- Email address
- Date of birth
- Vehicle registration number
- VIN or chassis number
- Job card number where relevant

Search requirements:

- Case-insensitive matching.
- Partial matching where appropriate.
- Normalised vehicle registration matching.
- Normalised phone number matching.
- Debounced input.
- Efficient database-side searching.
- Appropriate search indexes.
- Paginated or limited results.
- Clear no-results state.

Search results should identify the matching customer and associated vehicle information.

Allow staff to navigate directly to:

- Customer profile
- Vehicle profile
- Service history
- New job card for the selected vehicle

Search must work on persistent Supabase records, not only on currently loaded frontend data.

The expected result is that staff can find a customer's previous servicing records within seconds.

## 13. Vehicle Management Module

One customer can own multiple vehicles.

Vehicle fields:

- Automatically generated vehicle ID
- Associated customer ID
- Registration number
- Registration state where appropriate
- Make
- Model
- Manufacturing year
- VIN or chassis number
- Current recorded odometer in kilometres
- Fuel level — optional
- Created timestamp
- Updated timestamp

Implement:

- Add vehicle.
- Edit vehicle.
- View vehicle profile.
- Search vehicles.
- View the vehicle's associated customer.
- View complete vehicle service history.
- Create a new job card for the vehicle.
- Archive vehicles when appropriate.

Normalise vehicle registration numbers for searching.

Prevent accidental duplicate vehicle records.

Validate VIN information appropriately while allowing older vehicles that may have non-standard chassis numbers.

Preserve historical service records if the current owner or vehicle registration changes.

Do not silently overwrite historical job card information when a vehicle's current profile is edited.

## 14. Digital Job Card — Core Feature

This module replaces the original physical paper job card.

Maintain the following five-section structure.

### Section 1 — Customer Details

- Customer name
- Phone number
- Email address
- Address
- Date of birth — optional

### Section 2 — Vehicle Details

- Registration number
- Make
- Model
- Year
- VIN or chassis number
- Odometer in kilometres
- Fuel level
- Date In

### Section 3 — Customer Request / Reported Faults

Provide a large multiline text field for:

- Customer-reported issues
- Requested servicing
- Reported faults
- Additional customer instructions

### Section 4 — Job Done / Technician Notes

Provide a large multiline text field for:

- Work performed
- Inspection findings
- Repairs completed
- Technician observations
- Recommended future maintenance

### Section 5 — Job Completion

- Technician name
- Date completed
- Job status

Job statuses:

- Pending
- In Progress
- Completed

Additional system-generated information:

- Unique job card number
- Creation timestamp
- Last updated timestamp
- Staff member who created the record
- Next service reminder date where applicable

Generate readable unique job card numbers safely at the database level, for example:

`GA-2026-000001`

Do not generate job card numbers solely by counting existing frontend records.

### Required Job Card Behaviour

When an existing customer is selected:

- Automatically populate their customer information.
- Display their registered vehicles.

When an existing vehicle is selected:

- Automatically populate its vehicle information.
- Allow staff to enter the current service odometer and fuel level.

Allow new customers and vehicles to be created during job card creation without unnecessarily losing the current form state.

Support saving pending and in-progress jobs.

Require appropriate completion information before marking a job as completed.

Every servicing visit must create a separate job card.

Never overwrite a previous service visit with a new visit.

Preserve relevant customer and vehicle information as historical snapshots on the job card so later profile changes do not alter historical records.

Use database transactions or appropriate atomic operations where necessary to avoid partially created records.

Prevent accidental duplicate submissions.

Completed job cards must be protected from accidental modification. If corrections are required, provide a controlled, auditable editing mechanism.

Provide a professional print-friendly job card layout using the browser's print functionality.

Do not introduce a paid PDF-generation service.

## 15. Service History Module

Create a complete chronological service history for each vehicle.

Display:

- Job card number
- Service date
- Customer name
- Vehicle registration
- Vehicle make and model
- Odometer
- Customer request
- Technician notes
- Technician name
- Job status
- Completion date

Show newest records first.

Support searching and filtering by:

- Customer name
- Vehicle registration
- Job card number
- Date range
- Job status

Allow staff to open individual job cards and view the complete historical record.

Preserve service history permanently unless an authorised and documented data-retention procedure requires removal.

Include pagination to keep the application efficient as records accumulate.

## 16. Automatic Six-Month Service Reminders — Core Feature

Implement a reliable automatic email reminder system using Resend.

Whenever a job card is marked Completed:

1. Validate the completion date.
2. Calculate the next reminder date as six calendar months after completion.
3. Store the calculated date in the database.
4. Create an associated service reminder record.
5. Cancel or supersede any outdated unsent reminder for the same vehicle.
6. Schedule the reminder for automatic delivery.

Example:

- Service completed: 2 December 2026
- Next reminder due: 2 June 2027

Use calendar-month arithmetic rather than assuming six months equals 180 days.

Handle month-end dates and leap years correctly.

Use Australia/Melbourne as the business timezone.

Store timestamps consistently and display them using Australian date formatting.

### Reminder Eligibility

Before sending a reminder, verify that:

- The customer exists.
- The customer has a valid email address.
- The customer has actively consented to reminders.
- Consent has not been withdrawn.
- The reminder is due.
- The reminder has not been sent.
- The reminder has not been cancelled.
- The reminder has not been superseded by a newer completed service.
- The vehicle and reminder remain eligible.

Do not send messages to customers without the required consent.

Include an appropriate opt-out mechanism.

### Reminder Statuses

Support:

- Pending
- Processing
- Sent
- Failed
- Cancelled
- Superseded

Record:

- Associated job card
- Customer ID
- Vehicle ID
- Scheduled date
- Reminder status
- Number of delivery attempts
- Last attempted timestamp
- Sent timestamp
- Provider message ID
- Last error
- Creation timestamp
- Updated timestamp

### Reliability and Duplicate Prevention

Implement safe reminder processing using appropriate database locking, atomic status transitions or equivalent mechanisms.

Use stable idempotency identifiers for email delivery retries.

Handle scheduler retries, concurrent execution, network failures and uncertain email delivery results.

Do not blindly resend an email after an ambiguous provider response.

Implement bounded retry attempts and record failures.

If a customer completes another service before a previous reminder is sent, supersede the older reminder and create a new one.

Ensure reminder creation and job completion remain consistent even if one operation fails.

## 17. Email Template

Create a professional responsive HTML email and plain-text equivalent.

Subject:

Your vehicle is due for its next service – Gurkha Automotive

Email content:

Hello [Customer First Name],

We hope you are doing well.

This is a friendly reminder that your [Vehicle Make and Model], registration [Registration Number], is due for its next service.

It has been approximately six months since your last service with us.

Please contact Gurkha Automotive to arrange your next service.

Gurkha Automotive
23 Whitehall Avenue, Sunshine North
Phone: 0422 960 735

Thank you for choosing Gurkha Automotive.

Include appropriate business contact information and an opt-out mechanism.

Use dynamic customer and vehicle information safely.

Escape untrusted content before rendering HTML.

Never include internal technician notes or confidential customer information in reminder emails.

## 18. Email Reminders Management Page

Create a functional reminder management page.

Display:

- Upcoming reminders
- Sent reminders
- Failed reminders
- Cancelled reminders
- Superseded reminders

Provide search and status filtering.

Display customer name, vehicle registration, scheduled date and delivery status.

Allow authorised staff to:

- View reminders.
- Reschedule pending reminders.
- Cancel unsent reminders.
- Review failed delivery attempts.
- Safely retry eligible failed reminders.

Require confirmation before significant actions.

Do not allow accidental duplicate sending.

During development, implement a safe test mode that only sends email to an explicitly authorised test recipient.

Do not send real customer emails during development or testing.

## 19. Supabase Database Architecture

Design and implement a properly normalised PostgreSQL database.

Required core tables:

### `customers`

Stores customer information, contact details and reminder consent.

### `vehicles`

Stores registered vehicle information and the current customer relationship.

### `job_cards`

Stores individual servicing visits, historical snapshots, technician notes and job completion information.

### `service_reminders`

Stores scheduled reminders and email delivery information.

### `staff_profiles`

Stores authorised staff information, access roles and active status.

Additional minimal tables may be introduced only when necessary, such as:

- `audit_logs`
- A reminder delivery-attempt table
- A consent history table

Do not introduce unnecessary database tables.

Database requirements:

- UUID primary keys.
- Foreign key relationships.
- Appropriate NOT NULL constraints.
- CHECK constraints.
- Unique constraints where appropriate.
- Created and updated timestamps.
- Appropriate search indexes.
- Safe deletion restrictions.
- Data validation.
- Historical record preservation.
- Database-generated unique job card numbers.
- Row Level Security.

Use suitable PostgreSQL data types.

Use database migrations stored in the repository under:

`supabase/migrations/`

Create reproducible migrations rather than making undocumented dashboard-only database changes.

Inspect the existing database before applying any migration.

Use additive, non-destructive migrations wherever possible.

Do not drop tables, reset databases or perform destructive migrations without explicit approval.

If MCP supports write operations and the target project is confirmed to be the dedicated empty development database, apply the required non-destructive migrations and verify the resulting schema.

If write access is unavailable, generate the migration files and explain precisely how they should be applied.

## 20. Security and Data Protection

This application will store real customer information. Security is a mandatory requirement.

Implement:

- Row Level Security on application tables.
- Staff-specific authorisation.
- Secure session management.
- Protected routes.
- Server-side permission checks.
- Server-side input validation.
- Safe parameterised database operations.
- XSS prevention.
- SQL injection prevention.
- Appropriate CSRF protection for state-changing operations.
- Secure cookie configuration.
- Appropriate security headers.
- Rate limiting for sensitive endpoints.
- Safe error handling.
- Minimal exposure of personal data.
- Audit logging for important changes.

Do not grant anonymous access to customer, vehicle, job card or reminder records.

Do not assume that all authenticated users are authorised staff.

Prevent unauthorised users from promoting their own accounts to administrator.

Restrict service-role operations to trusted server-side code.

Never expose Supabase secret or service-role keys to the browser.

Avoid logging personal information, authentication tokens, email content or credentials.

Do not store customer records in browser local storage as the primary database.

Use synthetic data for development and testing.

Test security policies with unauthenticated, unauthorised authenticated, staff and administrator access scenarios.

Check for access-control vulnerabilities, including IDOR and privilege escalation.

Do not weaken RLS policies merely to resolve application errors.

## 21. Environment Variables

Create an `.env.example` file containing placeholders and explanatory comments.

Expected variables may include:

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`
- `SUPABASE_SERVICE_ROLE_KEY` or the appropriate server-only Supabase secret key, only if required
- `RESEND_API_KEY`
- `RESEND_FROM_EMAIL`
- `CRON_SECRET`
- `NEXT_PUBLIC_APP_URL`
- `EMAIL_TEST_MODE`
- `EMAIL_TEST_RECIPIENT`

Use the appropriate Supabase key names supported by the current official documentation.

Validate required environment variables.

Never invent credentials.

Never commit real credentials.

Ensure `.env.local` and other secret-containing environment files are excluded from Git.

Ensure server-only credentials cannot be imported into client-side modules.

Keep `.env.example` safe to commit.

Provide exact instructions for obtaining any required values from the relevant provider dashboards.

Do not require me to paste secret credentials into Codex chat.

## 22. Resend Integration

I already have a Resend account.

Implement Resend using a secure server-side integration.

Provide instructions for:

1. Generating an appropriately restricted API key.
2. Verifying a sending domain.
3. Configuring the sender email address.
4. Adding the required environment variables.
5. Sending a controlled test email.
6. Verifying delivery results.

Implement proper error handling and reminder delivery status tracking.

If Resend credentials are not yet available, complete the integration code and use a mock email adapter for automated testing.

Clearly distinguish mock email delivery from successful real email delivery.

Do not claim the email system is operational until a real authorised test email has been successfully delivered.

## 23. Automated Scheduler

Implement a reliable server-side scheduled reminder process.

Preferred approach:

- Cloudflare Worker with Cron Trigger.
- Secure server-side reminder processing endpoint.
- Scheduled daily execution.

The process must operate independently of the garage laptop.

The scheduler should check for eligible reminders and process those that are due or overdue.

Requirements:

- Secure scheduler authentication.
- No public unauthenticated reminder-processing endpoint.
- Safe retries.
- Duplicate prevention.
- Execution logging without exposing personal data.
- Appropriate timeout handling.
- Recovery of abandoned processing states.

Use a consistent daily delivery schedule appropriate for Melbourne business hours.

Do not implement reminder scheduling with browser timers, local storage, client-side intervals or processes that depend on an open application tab.

Provide the required Cloudflare deployment configuration and documentation.

If the preferred scheduling service cannot be configured within the current environment, provide a clearly documented alternative.

Do not automatically purchase hosting or paid services.

## 24. Backup and Recovery

The application initially uses the Supabase Free plan.

Although the expected data volume is small, customer data reliability remains important.

Design and document an independent backup strategy.

Requirements:

- Regular PostgreSQL backups.
- Secure and encrypted backup storage.
- Restricted access to backups.
- Documented retention policy.
- Restore instructions.
- A tested restoration procedure using a non-production environment.
- Monitoring for failed backups.

Do not commit database backups or customer exports to GitHub.

Explain the limitations of the Supabase Free plan, including possible project pausing and backup availability.

Do not attempt artificial traffic generation solely to circumvent provider inactivity policies.

Do not promise uninterrupted availability or guarantee that data can never be lost.

Where a feature requires an external backup service or manual configuration, document the requirement clearly.

## 25. Progressive Web Application

Make the application suitable for installation on the garage owner's laptop as a PWA where practical.

Include:

- Application manifest.
- Appropriate application name.
- Theme colours.
- Application icons.
- Standalone display mode.
- Installation support in compatible browsers.

The application should feel like an installed desktop management system when launched.

Do not implement offline caching of confidential customer records.

If a network connection is unavailable, show an appropriate error or offline state rather than pretending that database operations succeeded.

## 26. Testing Requirements

Implement automated tests for critical functionality.

Test:

- Successful and unsuccessful login.
- Unauthorised access prevention.
- Staff permissions.
- Customer registration.
- Customer editing.
- Duplicate customer detection.
- Vehicle registration.
- Customer and vehicle relationships.
- Global search.
- Job card creation.
- Job card status transitions.
- Historical record preservation.
- Service history.
- Six-calendar-month reminder calculation.
- Month-end and leap-year cases.
- Reminder creation.
- Reminder cancellation.
- Superseding previous reminders.
- Consent withdrawal.
- Email validation.
- Duplicate email prevention.
- Failed reminder retries.
- Concurrent scheduler execution.
- RLS policies.
- Invalid form inputs.
- Loading and empty states.

Use appropriate unit, integration and browser end-to-end testing tools.

Use synthetic customer data only.

Run:

- TypeScript type checking.
- ESLint or the project's configured lint command.
- Automated tests.
- Production build.

Fix all material errors.

Do not disable TypeScript checks, remove tests, suppress legitimate security warnings or bypass validation simply to achieve a successful build.

Clearly report any tests that cannot run because of missing credentials or unavailable external services.

## 27. Git and Code Quality

Maintain a clean and understandable repository structure.

Organise code into appropriate folders for:

- Application routes
- UI components
- Feature modules
- Supabase clients
- Validation schemas
- Server-side services
- Email templates
- Database migrations
- Scheduler configuration
- Tests
- Documentation

Use consistent naming conventions.

Avoid duplicated business logic.

Use reusable components without unnecessary abstractions.

Document important architectural decisions.

Use Git to track meaningful development changes.

Never force-push, rewrite existing Git history or modify unrelated repositories.

Before committing, ensure no environment secrets, test credentials or personal data are included.

Do not automatically push remote changes unless authorised.

## 28. Hosting and Deployment

Prepare the application for production deployment using a commercially permitted hosting arrangement.

Proposed architecture:

- Next.js application: Vercel Pro or an appropriate commercial hosting alternative.
- Database and authentication: Supabase.
- Transactional email: Resend.
- Scheduled reminders: Cloudflare.
- Source control: Private GitHub repository.

Do not assume that a free personal hosting plan permits commercial use.

Verify current provider terms before making final hosting recommendations.

Create deployment documentation covering:

- Hosting setup.
- Environment variable configuration.
- Supabase Auth redirect URLs.
- Database migrations.
- Resend domain configuration.
- Scheduler deployment.
- Initial administrator account.
- Backup configuration.
- Security verification.
- Production smoke testing.
- PWA installation.

Do not deploy publicly, purchase services or enable real customer email delivery without explicit approval.

## 29. Strict Scope Restrictions

Do not build:

- Accounting.
- Invoicing.
- Payroll.
- Inventory management.
- Parts ordering.
- Complex appointment scheduling.
- AI chatbots.
- Customer-facing portals.
- Employee attendance systems.
- Marketing campaigns.
- Unnecessary analytics.
- Enterprise workshop management modules.

Do not modify or integrate the existing Gurkha Automotive booking website during this project unless explicitly requested later.

Focus exclusively on customer records, vehicle records, digital job cards, service history and service reminders.

## 30. Development Execution Plan

Implement the system in the following order.

### Phase 1 — Foundation

- Inspect workspace.
- Verify Supabase MCP.
- Initialise or review Next.js.
- Configure TypeScript and Tailwind.
- Install necessary dependencies.
- Establish branding and application layout.
- Configure Git safety.
- Create environment templates and documentation.

### Phase 2 — Database and Authentication

- Design database schema.
- Create migrations.
- Implement database constraints and indexes.
- Configure RLS.
- Implement staff authentication.
- Protect application routes.
- Document initial administrator setup.

### Phase 3 — Customers and Vehicles

- Implement customer CRUD operations with appropriate archival restrictions.
- Implement vehicle management.
- Implement duplicate detection.
- Implement global search.
- Implement customer and vehicle detail pages.

### Phase 4 — Digital Job Cards

- Implement the five-section job card.
- Implement customer and vehicle auto-population.
- Implement draft and in-progress records.
- Implement completion workflow.
- Preserve historical snapshots.
- Implement print-friendly layout.

### Phase 5 — Dashboard and Service History

- Connect dashboard to actual database data.
- Implement recent job cards.
- Implement service history.
- Implement filters and pagination.

### Phase 6 — Automatic Email Reminders

- Implement six-calendar-month date calculation.
- Implement reminder generation.
- Implement cancellation and superseding.
- Integrate Resend.
- Implement scheduled reminder processing.
- Implement the reminder management page.

### Phase 7 — Security and Quality Assurance

- Test authentication and authorisation.
- Test RLS and access restrictions.
- Test database consistency.
- Test email reminder reliability.
- Review dependencies.
- Resolve errors.
- Complete backup and recovery documentation.

### Phase 8 — Deployment Preparation

- Configure PWA.
- Prepare production environment configuration.
- Prepare scheduler configuration.
- Complete deployment documentation.
- Run final quality checks.

After each phase:

- Run appropriate checks and tests.
- Fix identified errors.
- Update `PROJECT_PROGRESS.md`.
- Record completed work.
- Record actual test results.
- Identify blockers and manual configuration requirements.

Continue to the next phase automatically when it is safe to do so.

Do not repeatedly ask for approval for routine, reversible local development operations.

Request approval before destructive database operations, production deployment, paid services, remote pushes or real customer communications.

## 31. Acceptance Criteria

The application is considered ready for final production review when an authorised garage staff member can:

1. Open the application.
2. Log in securely.
3. Register a customer.
4. Register one or more vehicles for that customer.
5. Search using customer name, phone, email, date of birth, registration or VIN.
6. Open a customer profile.
7. Create a digital job card.
8. Automatically populate customer and vehicle details.
9. Save a pending or in-progress job.
10. Complete a service.
11. Access the historical job card.
12. View the vehicle's full service history.
13. Print a professional job card.
14. Automatically generate a six-month reminder.
15. View upcoming and previous reminders.
16. Cancel or reschedule eligible reminders.
17. Deliver a reminder automatically through the configured scheduler and Resend.
18. Prevent duplicate reminder delivery.
19. Protect all customer records from unauthorised access.
20. Recover data using the documented backup procedure.

All functionality must use the actual database unless explicitly operating in a clearly identified development test environment.

## 32. Required Final Deliverables

Provide:

- Complete application source code.
- Functional responsive user interface.
- Supabase database migrations.
- Authentication and security policies.
- Customer and vehicle management.
- Digital job card functionality.
- Service history.
- Reminder management.
- Resend integration.
- Scheduler implementation.
- Automated tests.
- `.env.example`.
- `README.md`.
- `AGENTS.md`.
- `PROJECT_PROGRESS.md`.
- Deployment guide.
- Backup and recovery guide.
- Staff user guide.
- Final test and security review summary.

In your final development summary, clearly identify:

- Features implemented.
- Features actually tested.
- Database migrations applied.
- Tests passed or failed.
- Outstanding external configuration.
- Remaining production risks.
- Any assumptions or deviations from these requirements.

## 33. Start Development Now

Begin by inspecting the current workspace and verifying the Supabase MCP connection.

Confirm that you are targeting only the dedicated Supabase project:

`muwpeentuhjpgycpigap`

Do not access my other Supabase projects or existing Gurkha Automotive website.

After the initial inspection, create the development plan inside the repository and immediately begin implementation.

Do not respond with only a proposed architecture or a list of instructions.

Use your available development tools to build the actual application, execute commands, inspect results, correct errors and complete as much of the system as possible.

Prioritise a working, secure and professional application over decorative features.

Start now.## 34. Exact Branded Job Card PDF Generation and Printing

Implement an additional feature that allows authorised staff to generate, preview, download and print a professionally formatted PDF job card using the attached original Gurkha Automotive paper job card as the primary design reference.

This is a mandatory feature of the management system.

### Design and Branding Requirements

The generated PDF must reproduce the original paper job card as closely as technically possible.

Preserve the following elements from the supplied reference image:

- Original Gurkha Automotive logo.
- Green gear-shaped G symbol.
- Green GURKHA text.
- Red AUTOMOTIVE text and car silhouette.
- Original SERVICE • REPAIR • MAINTAIN tagline.
- JOB CARD heading in the top-right corner.
- Business address: 23 Whitehill Avenue, Sunshine North.
- Phone: 0422 960 735.
- Original green and red horizontal branding lines.
- Dark green section headings with white uppercase text.
- Original table structure and thin grey borders.
- White paper background.
- Original light grey crossed Khukuri watermark.
- Original business information footer.
- Original section ordering, proportions and professional appearance.

Do not redesign, regenerate, recolour or replace the original business logo with an AI-generated logo.

Use the supplied image as the authoritative visual reference.

If a separate high-resolution logo and watermark are unavailable, carefully extract these assets from the supplied reference image without changing their appearance.

Do not use an unrelated generic automotive template.

### PDF Layout

Use A4 portrait paper size.

Maintain the following five sections exactly as shown in the reference image:

**SECTION 1 — CUSTOMER DETAILS**

- Customer name
- Phone
- Address / Email

**SECTION 2 — VEHICLE DETAILS**

First row:

- Registration
- Make
- Model
- Year

Second row:

- VIN / Chassis No.
- Odometer (KM)
- Fuel Level
- Date In

**SECTION 3 — CUSTOMER REQUEST / REPORTED FAULTS**

Display the customer request and reported faults entered into the digital job card.

**SECTION 4 — JOB DONE / TECHNICIAN NOTES**

Display the recorded work performed, repairs, inspection findings and technician notes.

**SECTION 5 — JOB COMPLETION**

- Technician
- Date Completed

Maintain the original footer and business branding.

Include the unique job card number in a small, unobtrusive position without disrupting the original layout.

Do not display internal system metadata, database IDs, audit records, reminder consent or date of birth on the printed document.

### Functional Requirements

Add the following actions to the job card details page:

- Preview PDF
- Download PDF
- Print Job Card

Make these actions available from:

- Newly saved job cards.
- Pending job cards.
- In-progress job cards.
- Completed job cards.
- Historical job cards.
- Vehicle service history.

Only generate PDFs from saved and validated job card records.

If the current form contains unsaved changes, prompt the staff member to save before generating the PDF.

Automatically populate the PDF with the relevant saved customer, vehicle and service details.

Do not require staff to enter the same information twice.

The PDF must use the historical customer and vehicle snapshots associated with the original service record, rather than replacing historical information with current profile details.

### PDF Preview

Provide an A4 document preview before printing or downloading.

The preview must accurately represent the final PDF output.

Include download, print and close actions.

Do not include the application sidebar, navigation, action buttons or dashboard elements in the PDF itself.

### PDF Download

Generate an actual downloadable PDF document, not merely a screenshot of the webpage.

Use a suitable filename such as:

`Gurkha-Automotive-Job-Card-GA-2026-000001.pdf`

Ensure the PDF:

- Opens correctly in standard PDF readers.
- Contains sharp and readable text.
- Preserves the original branding.
- Embeds required fonts and image assets where appropriate.
- Prints correctly on standard A4 paper.
- Maintains consistent margins and alignment.
- Supports long customer requests and technician notes.
- Does not truncate or overlap entered information.
- Supports additional continuation pages when necessary.

For normal-length records, preserve the original single-page A4 job card appearance.

For unusually long notes, generate additional professionally branded continuation pages instead of reducing text to an unreadable size or cutting off content.

### Printing

Allow staff to print the generated job card directly using the browser or operating system print dialog.

Ensure:

- A4 portrait printing.
- No unnecessary browser headers or footers where configurable.
- No application interface elements.
- No clipped sections.
- Consistent spacing.
- Clear text and professional alignment.
- Green and red branding preserved in the generated PDF.
- Original Khukuri watermark remains subtle and does not interfere with readability.

Printing must remain optional.

Staff must be able to complete and save a service without generating or printing a PDF.

### Implementation Requirements

Use a reliable, commercially suitable open-source PDF generation library compatible with Next.js and the chosen hosting environment.

Consider `@react-pdf/renderer` or another suitable PDF-generation solution.

Do not introduce paid PDF APIs or external document-generation services.

Prefer server-side PDF generation with proper authentication and authorisation.

Use a dedicated reusable PDF document component.

Suggested file organisation:

- `public/branding/gurkha-logo.png`
- `public/branding/khukuri-watermark.png`
- `public/branding/original-job-card.png`
- `src/components/pdf/JobCardDocument.tsx`
- `src/components/job-cards/JobCardPdfActions.tsx`
- `src/app/api/job-cards/[id]/pdf/route.ts`

Adapt these paths to the actual project structure where appropriate.

Do not unnecessarily store generated PDFs in Supabase Storage. Generate them on demand from the saved historical job card records to minimise storage consumption.

### Security Requirements

- Only authorised staff may generate or download job card PDFs.
- Validate staff permissions server-side.
- Prevent unauthorised access through modified job card IDs.
- Do not expose customer documents through public URLs.
- Do not cache confidential PDFs publicly.
- Do not send customer information to third-party PDF services.
- Do not automatically email job card PDFs to customers.
- Use synthetic customer records for development testing.

### Testing and Acceptance Criteria

Test PDF generation with:

- Short customer requests.
- Long customer requests.
- Long technician notes.
- Multiple-page job cards.
- Pending and completed jobs.
- Missing optional fields.
- Historical customer and vehicle information.
- Special characters in customer names.
- PDF downloading.
- A4 print layout.
- Unauthorised PDF access attempts.

Generate a sample PDF using fictional customer and vehicle information.

Compare the generated PDF visually against the supplied original paper job card.

Correct differences in alignment, typography, section heights, branding, logo placement, watermark placement and footer positioning.

Do not consider this feature complete until the generated PDF has been visually inspected and successfully tested.

Update PROJECT_REQUIREMENTS.md, PROJECT_PROGRESS.md, README.md and the final acceptance criteria to include this feature.

The final objective is to allow Gurkha Automotive staff to digitally manage all service records while retaining the ability to generate a professional paper job card that closely matches their existing physical form.

## Owner clarification
Use project pvpvgbxtgbowwjenuwmn, confirmed in conversation; supersedes muwpeentuhjpgycpigap.

Owner clarification: address is 23 Whitehill Avenue, Sunshine North. Supabase project is pvpvgbxtgbowwjenuwmn.
