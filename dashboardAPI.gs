// ============================================
// dashboardAPI.gs - DASHBOARD DATA PROVIDER
// ============================================

function Dashboard_getData(user) {
  // 🔥 VALIDASI PARAMETER
  if (!user) {
    Logger.log('❌ Dashboard_getData called with null/undefined user');
    return { success: false, error: 'User tidak valid' };
  }
  
  if (!user.email) {
    Logger.log('❌ Dashboard_getData called with user without email');
    return { success: false, error: 'User tidak memiliki email' };
  }
  
  Logger.log('📊 Getting dashboard data for: ' + user.email);
  
  try {
    var ss = SpreadsheetApp.openById(getSpreadsheetId());
    var candidatesSheet = ss.getSheetByName('Candidates');
    var jobsSheet = ss.getSheetByName('Jobs');
    var interviewsSheet = ss.getSheetByName('Interviews');
    var activitiesSheet = ss.getSheetByName('Activities');

    var candidates = candidatesSheet ? candidatesSheet.getDataRange().getValues() : [];
    var jobs = jobsSheet ? jobsSheet.getDataRange().getValues() : [];
    var interviews = interviewsSheet ? interviewsSheet.getDataRange().getValues() : [];
    var activities = activitiesSheet ? activitiesSheet.getDataRange().getValues() : [];

    var candidateHeaders = candidates.length > 0 ? candidates[0] : [];
    var candidateData = candidates.length > 1 ? candidates.slice(1) : [];

    // ... (sisa kode sama seperti sebelumnya)
    // Pastikan semua variabel didefinisikan

    var metrics = {
      total: candidateData.length,
      applied: 0,
      screening: 0,
      hr_interview: 0,
      technical_test: 0,
      user_interview: 0,
      final_interview: 0,
      offering: 0,
      hired: 0,
      rejected: 0,
      activeJobs: 0,
      talentPool: 0
    };

    // ... (sisa kode)
    
    return {
      success: true,
      data: {
        metrics: metrics,
        charts: charts,
        recentActivities: recentActivities,
        upcomingInterviews: upcomingInterviews,
        lastUpdated: new Date().toISOString()
      }
    };
  } catch (error) {
    Logger.log('❌ Dashboard error: ' + error.message);
    return { success: false, error: error.message };
  }
}

// ... (fungsi pembantu lainnya tetap sama)

function getApplicantTrend(candidates, headers) {
  var appliedIndex = headers.indexOf('AppliedDate');
  var trend = {};
  candidates.forEach(function(c) {
    if (c[appliedIndex]) {
      var d = new Date(c[appliedIndex]);
      var key = d.toISOString().split('T')[0];
      trend[key] = (trend[key] || 0) + 1;
    }
  });
  return Object.keys(trend).sort().slice(-30).map(function(date) {
    return { date: date, count: trend[date] };
  });
}

function getStatusDistribution(candidates, headers) {
  var statusIndex = headers.indexOf('Status');
  var dist = {};
  candidates.forEach(function(c) {
    var s = c[statusIndex] || 'Unknown';
    dist[s] = (dist[s] || 0) + 1;
  });
  return Object.keys(dist).map(function(name) { return { name: name, value: dist[name] }; });
}

function getSpreadsheetId() {
  return PropertiesService.getScriptProperties().getProperty('SPREADSHEET_ID');
}