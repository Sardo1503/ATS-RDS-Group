// ============================================
// Utils.gs - UTILITY FUNCTIONS
// ============================================

function getSpreadsheetId() {
  return PropertiesService.getScriptProperties().getProperty('SPREADSHEET_ID');
}

function getAppUrl() {
  return PropertiesService.getScriptProperties().getProperty('APP_URL') || 
         ScriptApp.getService().getUrl();
}

function logActivity(userId, action, details, candidateId, jobId) {
  try {
    const ss = SpreadsheetApp.openById(getSpreadsheetId());
    const sheet = ss.getSheetByName('Activities');
    sheet.appendRow([
      Utilities.getUuid(),
      userId || 'system',
      action || 'UNKNOWN',
      details || '',
      candidateId || '',
      jobId || '',
      new Date().toISOString()
    ]);
  } catch(e) {}
}

function getStatusFlow() {
  return ['Applied', 'Screening', 'HR Interview', 'Technical Test', 
          'User Interview', 'Final Interview', 'Offering', 'Hired'];
}

function getNextStatus(currentStatus) {
  const flow = getStatusFlow();
  const index = flow.indexOf(currentStatus);
  if (index === -1 || index === flow.length - 1) return null;
  return flow[index + 1];
}

function formatDate(date) {
  if (!date) return '';
  const d = new Date(date);
  return d.toLocaleDateString('id-ID');
}

function formatDateTime(date) {
  if (!date) return '';
  const d = new Date(date);
  return d.toLocaleString('id-ID');
}