/* TechHelp admin dashboard: list, search, filter and manage tickets. */
const STORAGE_KEY = 'techhelp_tickets';
const getTickets = () => {
  try { const value = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]'); return Array.isArray(value) ? value : []; }
  catch (error) { console.error('Could not read tickets:', error); return []; }
};
const saveTickets = tickets => localStorage.setItem(STORAGE_KEY, JSON.stringify(tickets));
const escapeHTML = value => String(value ?? '').replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
const formatDate = value => { const date = new Date(value); return Number.isNaN(date.getTime()) ? 'Unknown' : date.toLocaleString(); };
const statusClass = status => status === 'Resolved' ? 'status-resolved' : status === 'In Progress' ? 'status-in-progress' : 'status-open';
const priorityClass = priority => `priority-${String(priority || '').toLowerCase()}`;
const body = document.getElementById('ticketTableBody');
const modal = new bootstrap.Modal(document.getElementById('ticketModal'));

function refreshDashboard() {
  const tickets = getTickets();
  document.getElementById('totalCount').textContent = tickets.length;
  document.getElementById('openCount').textContent = tickets.filter(t => t.status === 'Open').length;
  document.getElementById('progressCount').textContent = tickets.filter(t => t.status === 'In Progress').length;
  document.getElementById('resolvedCount').textContent = tickets.filter(t => t.status === 'Resolved').length;
  renderTickets(tickets);
}
function renderTickets(allTickets = getTickets()) {
  const query = document.getElementById('searchTickets').value.trim().toLowerCase();
  const status = document.getElementById('statusFilter').value;
  const priority = document.getElementById('priorityFilter').value;
  const tickets = allTickets.filter(ticket => {
    const searchable = [ticket.id, ticket.userName, ticket.email, ticket.issueTitle, ticket.category].join(' ').toLowerCase();
    return (!query || searchable.includes(query)) && (!status || ticket.status === status) && (!priority || ticket.priority === priority);
  });
  document.getElementById('resultCount').textContent = `${tickets.length} of ${allTickets.length} ticket${allTickets.length === 1 ? '' : 's'}`;
  document.getElementById('emptyState').classList.toggle('d-none', tickets.length !== 0);
  body.innerHTML = tickets.map(ticket => `<tr><td><span class="ticket-id">${escapeHTML(ticket.id)}</span></td><td><strong>${escapeHTML(ticket.userName)}</strong><br><small class="text-secondary">${escapeHTML(ticket.email)}</small></td><td><strong>${escapeHTML(ticket.issueTitle)}</strong><br><small class="text-secondary">${escapeHTML(ticket.category)}</small></td><td><span class="priority-pill ${priorityClass(ticket.priority)}">${escapeHTML(ticket.priority)}</span></td><td><select class="form-select form-select-sm status-select" data-id="${escapeHTML(ticket.id)}" aria-label="Update status for ${escapeHTML(ticket.id)}"><option ${ticket.status==='Open'?'selected':''}>Open</option><option ${ticket.status==='In Progress'?'selected':''}>In Progress</option><option ${ticket.status==='Resolved'?'selected':''}>Resolved</option></select></td><td><small>${escapeHTML(formatDate(ticket.createdAt))}</small></td><td class="text-end text-nowrap"><button class="action-btn me-1" data-action="view" data-id="${escapeHTML(ticket.id)}" title="View details" aria-label="View details"><i class="bi bi-eye"></i></button><button class="action-btn danger" data-action="delete" data-id="${escapeHTML(ticket.id)}" title="Delete ticket" aria-label="Delete ticket"><i class="bi bi-trash"></i></button></td></tr>`).join('');
}

body.addEventListener('change', event => {
  if (!event.target.matches('.status-select')) return;
  const id = event.target.dataset.id;
  const tickets = getTickets();
  const ticket = tickets.find(item => item.id === id);
  if (!ticket) return;
  ticket.status = event.target.value;
  try { saveTickets(tickets); refreshDashboard(); showNotice(`Status updated for ${id}.`, 'success'); }
  catch (error) { console.error(error); showNotice('Could not save the status change.', 'danger'); }
});
body.addEventListener('click', event => {
  const button = event.target.closest('button[data-action]');
  if (!button) return;
  const { id, action } = button.dataset;
  const ticket = getTickets().find(item => item.id === id);
  if (!ticket) return;
  if (action === 'view') showDetails(ticket);
  if (action === 'delete' && window.confirm(`Delete ticket ${id}? This action cannot be undone.`)) {
    try { saveTickets(getTickets().filter(item => item.id !== id)); refreshDashboard(); showNotice(`Ticket ${id} deleted.`, 'success'); }
    catch (error) { console.error(error); showNotice('Could not delete this ticket.', 'danger'); }
  }
});
function showDetails(ticket) {
  document.getElementById('ticketModalTitle').textContent = ticket.id;
  document.getElementById('ticketDetails').innerHTML = `<div class="detail-grid mb-3"><div class="detail-item"><small>Requester</small><strong>${escapeHTML(ticket.userName)}</strong></div><div class="detail-item"><small>Email</small><strong>${escapeHTML(ticket.email)}</strong></div><div class="detail-item"><small>Issue title</small><strong>${escapeHTML(ticket.issueTitle)}</strong></div><div class="detail-item"><small>Category</small><strong>${escapeHTML(ticket.category)}</strong></div><div class="detail-item"><small>Priority</small><strong>${escapeHTML(ticket.priority)}</strong></div><div class="detail-item"><small>Status</small><strong><span class="status-pill ${statusClass(ticket.status)}">${escapeHTML(ticket.status)}</span></strong></div><div class="detail-item"><small>Created</small><strong>${escapeHTML(formatDate(ticket.createdAt))}</strong></div></div><small class="text-secondary fw-bold">DESCRIPTION</small><div class="detail-description mt-2">${escapeHTML(ticket.description)}</div>`;
  modal.show();
}
function showNotice(message, type) {
  const notice = document.getElementById('dashboardNotice');
  notice.innerHTML = `<div class="alert alert-${type} alert-dismissible fade show" role="alert">${escapeHTML(message)}<button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button></div>`;
}
['searchTickets','statusFilter','priorityFilter'].forEach(id => document.getElementById(id).addEventListener(id === 'searchTickets' ? 'input' : 'change', () => renderTickets()));
document.getElementById('refreshBtn').addEventListener('click', refreshDashboard);
// Re-read storage when returning to this tab so another page's changes appear.
window.addEventListener('focus', refreshDashboard);
window.addEventListener('storage', refreshDashboard);
refreshDashboard();
