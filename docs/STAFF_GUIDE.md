# Workshop staff guide

## Start the day

Sign in with your staff email and password. Dashboard shows real customer, vehicle and service counts, open jobs and upcoming reminders. Search by name, phone, email, ISO birth date (`YYYY-MM-DD`), registration, VIN or job number. Search results link to profiles, history and a new job card.

## Register a customer and vehicle

Choose Customers → Add customer. Name and phone are required; date of birth and address are optional. Only tick service email consent if the customer agrees. An email is required when consent is on. Review any duplicate warnings; shared contact details may belong to different people, so acknowledge only after checking the existing records.

From the customer profile choose Add vehicle. Choose the correct customer, registration state, make and model. VIN/chassis and year are optional. Registration and VIN duplicates are blocked. Older chassis numbers are accepted.

Editing a current customer or vehicle does not rewrite old job cards. Changing vehicle ownership cancels outstanding reminders so the previous owner's reminder is not sent to the new owner. Archival preserves records and service history and cancels unsent reminders.

## Create a service visit

Choose New Job Card, select the customer and vehicle, then follow the five numbered sections. Enter the service odometer and date in. Record the customer request and technician notes. Save Pending or In Progress as needed.

For a new customer/vehicle, use the new-tab links in the form. Save the new record there, return to the original tab, and click Refresh customer / vehicle list. Existing notes stay in the form. Do not reload the entire page before saving. Drafts are saved to the database only when Save is pressed; they are not stored on the browser device.

To complete: enter technician, work notes, and a completion date no earlier than arrival and no later than today in Melbourne. Choose Completed and save. This creates the reminder atomically six calendar months later and supersedes older unsent reminders. Each visit must be a new job card.

Completed cards are locked. An administrator can choose Audited correction and must provide a reason. Original customer/vehicle snapshots and completion date remain locked. If another user saved the same job meanwhile, reload to avoid overwriting their work.

## Print or download

Open a saved job card and select Preview PDF, Download PDF or Print job card. The preview shows the generated PDF itself. Choose A4 portrait when printing; use the PDF viewer's print icon if the direct print button is blocked by your browser. Long notes continue on additional pages. Print only when needed and protect paper copies.

The PDF contains historical customer/vehicle details and work information, but not birth dates, consent or internal audit fields. Saving a service does not require printing. The exact original artwork remains pending the owner's reference image.

## History and reminders

Service History filters by customer/registration/job number, status and dates. Profiles link to full vehicle or customer history. Results are paginated.

Email Reminders shows Pending, Processing, Sent, Failed, Cancelled and Superseded records. Manage allows cancellation, rescheduling before any delivery attempt, and retry only while safe. Confirm the intended change. Do not create a new reminder to bypass an uncertain-delivery warning; ask the administrator to reconcile it with Resend first.

Withdrawal of email consent cancels unsent reminders. Changing an email also cancels outstanding reminders to avoid reusing a frozen delivery payload for an old address. A later completed service can generate a new eligible reminder. Customers can stop reminders using the confirmation link in their email.

## Connection and security

If a save fails, do not assume the record was saved. Check the error, restore connectivity, and retry; job creation reuses its submission key to avoid duplicate visits. Sign out on shared computers. Never share staff credentials or download customer PDFs onto untrusted devices. Report suspected unauthorised access to the owner.

## Archive, restore and accidental entries

Administrators can open Record actions on customer, vehicle and job-card detail pages and reminder rows. Review the named record and its dependencies, supply a reason, choose the action and confirm the dialog. Database permissions enforce the administrator requirement. Archive hides that record from active lists and cancels outstanding reminders; linked history is preserved. Restore makes the record visible again but never restarts cancelled mail. Use Include archived in Customers, Vehicles, Service History or Email Reminders to find records for restoration.

Permanent deletion requires explicit dummy/accidental-entry confirmation. Dependencies block deletion and must be reviewed individually. Completed job cards and any attempted delivery history are retained, even for dummy records; archive these instead. A delivery currently in progress blocks lifecycle changes until reconciled. Each successful lifecycle action retains an audit entry. Restoring a vehicle may fail if its registration or VIN now conflicts with another active record.

Sent means accepted by the provider, not confirmed inbox receipt. The reminder list displays the provider message ID and the last recorded worker contact. Missing, old, Running or Failed telemetry needs review; it must not be mistaken for successful daily scheduling.
