/* TechHelp: shared ticket creation and tracking logic. */
const STORAGE_KEY = 'techhelp_tickets';

// Always read the latest saved array; handle missing or damaged storage safely.
function getTickets() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    return Array.isArray(saved) ? saved : [];
  } catch (error) {
    console.error('Could not read TechHelp tickets:', error);
    return [];
  }
}
function saveTickets(tickets) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tickets));
}
function makeTicketId() {
  const date = new Date();
  const datePart = `${date.getFullYear()}${String(date.getMonth()+1).padStart(2,'0')}${String(date.getDate()).padStart(2,'0')}`;
  return `TH-${datePart}-${Math.random().toString(36).slice(2,8).toUpperCase()}`;
}
function escapeHTML(value) {
  return String(value ?? '').replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
}
function formatDate(value) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? 'Unknown' : date.toLocaleString();
}

const ticketForm = document.getElementById('ticketForm');
if (ticketForm) {
  document.getElementById('year').textContent = new Date().getFullYear();
  ticketForm.addEventListener('submit', event => {
    event.preventDefault();
    ticketForm.classList.add('was-validated');
    if (!ticketForm.checkValidity()) return;

    const formData = new FormData(ticketForm);
    const ticket = {
      id: makeTicketId(), userName: formData.get('userName').trim(),
      email: formData.get('email').trim(), issueTitle: formData.get('issueTitle').trim(),
      category: formData.get('category'), priority: formData.get('priority'),
      description: formData.get('description').trim(), status: 'Open',
      createdAt: new Date().toISOString()
    };
    if (!ticket.userName || !ticket.issueTitle || !ticket.description) return;
    const tickets = getTickets();
    tickets.unshift(ticket);
    try {
      saveTickets(tickets);
      document.getElementById('createNotice').innerHTML = `<div class="alert alert-success mb-0"><strong><i class="bi bi-check-circle me-2"></i>Ticket created successfully!</strong><br>Your ticket ID is <strong>${escapeHTML(ticket.id)}</strong>. Save this ID to track your request.</div>`;
      ticketForm.reset();
      ticketForm.classList.remove('was-validated');
    } catch (error) {
      console.error('Could not save ticket:', error);
      document.getElementById('createNotice').innerHTML = '<div class="alert alert-danger mb-0">Unable to save your ticket in this browser. Check available storage and try again.</div>';
    }
  });
}

const trackForm = document.getElementById('trackForm');
if (trackForm) {
  trackForm.addEventListener('submit', event => {
    event.preventDefault();
    trackForm.classList.add('was-validated');
    if (!trackForm.checkValidity()) return;
    const id = document.getElementById('trackId').value.trim().toUpperCase();
    const ticket = getTickets().find(item => String(item.id).toUpperCase() === id);
    const result = document.getElementById('trackResult');
    if (!ticket) {
      result.innerHTML = '<div class="alert alert-warning mb-0"><i class="bi bi-exclamation-circle me-2"></i>No ticket found with that ID. Check the ID and try again.</div>';
      return;
    }
    const statusClass = ticket.status === 'Resolved' ? 'status-resolved' : ticket.status === 'In Progress' ? 'status-in-progress' : 'status-open';
    result.innerHTML = `<div class="border rounded-3 p-3 p-md-4"><div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3"><div><small class="text-secondary">TICKET ID</small><div class="ticket-id">${escapeHTML(ticket.id)}</div></div><span class="status-pill ${statusClass}">${escapeHTML(ticket.status)}</span></div><div class="row g-3"><div class="col-sm-6"><small class="text-secondary">Requester</small><div class="fw-semibold">${escapeHTML(ticket.userName)}</div></div><div class="col-sm-6"><small class="text-secondary">Issue title</small><div class="fw-semibold">${escapeHTML(ticket.issueTitle)}</div></div><div class="col-sm-4"><small class="text-secondary">Category</small><div>${escapeHTML(ticket.category)}</div></div><div class="col-sm-4"><small class="text-secondary">Priority</small><div>${escapeHTML(ticket.priority)}</div></div><div class="col-sm-4"><small class="text-secondary">Created</small><div>${escapeHTML(formatDate(ticket.createdAt))}</div></div></div></div>`;
  });
}
