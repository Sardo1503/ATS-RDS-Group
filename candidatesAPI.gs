// ============================================
// CandidatesAPI.gs - CANDIDATES CRUD API
// ============================================

function Candidates_getList(e) {
  const ss = SpreadsheetApp.openById(getSpreadsheetId());
  const sheet = ss.getSheetByName('Candidates');
  const data = sheet.getDataRange().getValues();
  const headers = data[0];
  const candidates = data.slice(1);
  
  const search = e.parameter.search || '';
  const status = e.parameter.status || '';
  const source = e.parameter.source || '';
  
  let filtered = candidates.map(row => {
    const c = {};
    headers.forEach((h, i) => { c[h.toLowerCase()] = row[i]; });
    return c;
  });
  
  if (search) {
    const s = search.toLowerCase();
    filtered = filtered.filter(c => 
      (c.name || '').toLowerCase().includes(s) ||
      (c.email || '').toLowerCase().includes(s)
    );
  }
  
  if (status) {
    filtered = filtered.filter(c => c.status === status);
  }
  
  if (source) {
    filtered = filtered.filter(c => c.source === source);
  }
  
  return {
    success: true,
    data: {
      data: filtered,
      total: filtered.length
    }
  };
}

function Candidates_update(e, user) {
  const id = e.parameter.id;
  if (!id) return { success: false, error: 'Candidate ID required' };
  
  const newStatus = e.parameter.status;
  if (!newStatus) return { success: false, error: 'Status required' };
  
  const ss = SpreadsheetApp.openById(getSpreadsheetId());
  const sheet = ss.getSheetByName('Candidates');
  const allData = sheet.getDataRange().getValues();
  const headers = allData[0];
  const candidates = allData.slice(1);
  
  const idIndex = headers.indexOf('ID');
  const rowIndex = candidates.findIndex(row => row[idIndex] === id);
  
  if (rowIndex === -1) {
    return { success: false, error: 'Candidate not found' };
  }
  
  const row = candidates[rowIndex];
  const statusIndex = headers.indexOf('Status');
  const oldStatus = row[statusIndex];
  row[statusIndex] = newStatus;
  
  const updatedAtIndex = headers.indexOf('UpdatedAt');
  row[updatedAtIndex] = new Date().toISOString();
  
  const range = sheet.getRange(rowIndex + 2, 1, 1, row.length);
  range.setValues([row]);
  
  logActivity(user.id, 'CANDIDATE_UPDATED', 
              `Moved from ${oldStatus} to ${newStatus}`, id, null);
  
  return { success: true, message: 'Candidate updated successfully' };
}