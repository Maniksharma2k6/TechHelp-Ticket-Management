# TechHelp – IT Support Ticket Management System

## Introduction
TechHelp is a simple, responsive IT support ticket management web application. Users can submit support requests and look up their tickets with a generated ID. The admin dashboard provides an overview and lets an administrator review, search, filter, update, and delete tickets.

## Features
- Responsive home page with navigation and support information.
- Ticket form with required-field and email validation.
- Unique ticket ID generated when a ticket is submitted.
- Ticket data saved in browser LocalStorage.
- Ticket lookup by ID, including requester, issue, category, priority, status, and creation date.
- Dashboard counters for total, open, in-progress, and resolved tickets.
- Search by ticket ID, requester, email, issue title, or category.
- Filter by status and priority.
- View full ticket details in a modal.
- Update ticket status and delete tickets after confirmation.
- No preloaded or fake sample tickets; the dashboard starts empty.

## Technologies Used
- HTML5
- CSS3
- JavaScript (Vanilla)
- Bootstrap 5.3
- Bootstrap Icons
- Browser LocalStorage

## Project Structure
```text
TechHelp/
├── index.html
├── dashboard.html
├── css/
│   └── style.css
├── js/
│   ├── app.js
│   └── dashboard.js
└── README.md
```

## How to Run
1. Download and extract the project folder.
2. Open the `TechHelp` folder in Visual Studio Code (or another editor).
3. Open `index.html` in a modern browser. For the best development experience, use the VS Code Live Server extension and choose **Open with Live Server**.
4. Create a ticket from the home page. Copy the ticket ID shown in the success message.
5. Use **Track Ticket** to look it up. Open **Admin Dashboard** to manage all tickets.

Bootstrap and Bootstrap Icons are loaded from jsDelivr, so an internet connection is needed for those external styles and icons. The ticket functionality itself runs in the browser.

## How LocalStorage Works
The application stores all tickets as a JSON array under the browser key `techhelp_tickets`. When a ticket is created, JavaScript reads the existing array, adds the new ticket, and writes the updated array back to LocalStorage. The dashboard reads that same key when it loads and whenever it is refreshed. Status changes and deletions are also written back to the same key.

LocalStorage is specific to the browser and origin (including protocol and port). Use the same browser and same local server address for the home page and dashboard. Clearing browser site data, using private browsing, or switching browsers/devices can make these locally stored tickets unavailable. This demo does not use a server or shared database, so it is intended for learning and local demonstrations, not production support operations.

## Screenshots
Add your own screenshots here after running the project, for example:

- `screenshots/home-page.png` – home page and ticket form
- `screenshots/ticket-tracking.png` – ticket tracking result
- `screenshots/admin-dashboard.png` – dashboard and ticket table

## Testing Checklist
- [ ] Create a ticket with all valid fields and note its generated ID.
- [ ] Try submitting with missing fields and an invalid email.
- [ ] Track the created ticket using its ID; try an unknown ID too.
- [ ] Change its status in the dashboard and confirm the updated status on the home page.
- [ ] Search and filter tickets in the dashboard.
- [ ] Open ticket details and verify the description.
- [ ] Delete a ticket and verify it no longer appears.
- [ ] Refresh both pages and confirm remaining tickets are still present.
- [ ] Check the layout at desktop and mobile widths.
