// ============================================
// code.gs - MAIN ENTRY POINT
// ============================================

function doGet(e) {
  var path = e ? e.parameter.page || 'login' : 'login';
  var token = e ? e.parameter.token || '' : '';
  var user = token ? Auth_verifyJWT(token) : null;

  if (path === 'login') {
    return servePage('IndexPage');
  }
  else if (path === 'dashboard') {
    if (user) {
      return servePage('DashboardPage');
    } else {
      return servePage('IndexPage');
    }
  }
  else if (path === 'jobs') {
    return user ? servePage('JobsPage') : servePage('IndexPage');
  }
  else if (path === 'candidates') {
    return user ? servePage('CandidatesPage') : servePage('IndexPage');
  }
  else if (path === 'interviews') {
    return user ? servePage('InterviewsPage') : servePage('IndexPage');
  }
  else if (path === 'talent-pool') {
    return user ? servePage('TalentPoolPage') : servePage('IndexPage');
  }
  else if (path === 'reports') {
    return user ? servePage('ReportsPage') : servePage('IndexPage');
  }
  else if (path === 'career') {
    return servePage('CareerPage');
  }
  else if (path === 'apply') {
    return servePage('ApplyPage');
  }
  else if (path === 'logout') {
    return serveLogout();
  }
  else {
    return servePage('IndexPage');
  }
}

function doPost(e) {
  return handleApiRequest(e);
}

function servePage(pageName) {
  try {
    return HtmlService.createHtmlOutputFromFile(pageName)
      .setTitle('ATS Enterprise')
      .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL)
      .addMetaTag('viewport', 'width=device-width, initial-scale=1');
  } catch (error) {
    return HtmlService.createHtmlOutput('<h2>Error: File "' + pageName + '" tidak ditemukan</h2>');
  }
}

function serveLogout() {
  return HtmlService.createHtmlOutput('<script>localStorage.clear(); window.location.href="?page=login";</script>');
}

// ============================================
// FUNGSI UNTUK DIPANGGIL DARI HTML (google.script.run)
// ============================================

function getDashboardDataFromHTML(token) {
  Logger.log('📡 getDashboardDataFromHTML called with token: ' + (token ? token.substring(0,20) + '...' : 'NULL'));
  
  if (!token) {
    Logger.log('❌ Token is null or empty');
    return { success: false, error: 'Token tidak ditemukan' };
  }
  
  var user = Auth_verifyJWT(token);
  Logger.log('👤 User after verification: ' + (user ? JSON.stringify(user) : 'NULL'));
  
  if (!user) {
    return { success: false, error: 'Token tidak valid' };
  }
  
  return Dashboard_getData(user);
}

// ============================================
// API HANDLER (untuk request dari luar)
// ============================================

function handleApiRequest(e) {
  try {
    var params = {};
    if (e && e.parameter) {
      Object.keys(e.parameter).forEach(function(k) { params[k] = e.parameter[k]; });
    }
    if (e && e.postData && e.postData.contents) {
      try {
        var postData = JSON.parse(e.postData.contents);
        Object.keys(postData).forEach(function(k) { params[k] = postData[k]; });
      } catch(e) {}
    }

    var action = params.action || '';
    var token = params.token || '';

    if (action === 'login') {
      var result = loginUser(params.email || '', params.password || '', params.remember === '1');
      return ContentService.createTextOutput(JSON.stringify(result)).setMimeType(ContentService.MimeType.JSON);
    }

    var user = Auth_verifyJWT(token);
    if (!user) {
      return ContentService.createTextOutput(JSON.stringify({ success: false, error: 'Unauthorized' }))
        .setMimeType(ContentService.MimeType.JSON);
    }

    var result;
    switch(action) {
      case 'dashboard': result = Dashboard_getData(user); break;
      default: result = { success: false, error: 'Unknown action' };
    }
    return ContentService.createTextOutput(JSON.stringify(result)).setMimeType(ContentService.MimeType.JSON);
  } catch (error) {
    return ContentService.createTextOutput(JSON.stringify({ success: false, error: error.message }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}