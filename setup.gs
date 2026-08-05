// ============================================
// setup.gs - SETUP (FIXED)
// ============================================

function getSpreadsheetId() {
  return PropertiesService.getScriptProperties().getProperty('SPREADSHEET_ID');
}

function createDatabase() {
  var ss = SpreadsheetApp.create('ATS-Database');
  var spreadsheetId = ss.getId();
  
  var sheetNames = ['Users', 'Jobs', 'Candidates', 'Interviews', 
                    'Activities', 'Notes', 'Offers', 'Settings'];
  
  sheetNames.forEach(function(name) {
    try {
      ss.insertSheet(name);
    } catch(e) {}
  });
  
  try { ss.deleteSheet(ss.getSheetByName('Sheet1')); } catch(e) {}
  
  setupHeaders(ss);
  
  Logger.log('✅ Database created! ID: ' + spreadsheetId);
  return spreadsheetId;
}

function setupHeaders(ss) {
  var users = ss.getSheetByName('Users');
  users.appendRow(['ID', 'Name', 'Email', 'Password', 'Role', 'Department', 
                   'Position', 'Phone', 'Status', 'CreatedAt', 'UpdatedAt']);
  
  var jobs = ss.getSheetByName('Jobs');
  jobs.appendRow(['ID', 'JobTitle', 'Department', 'Location', 'EmploymentType', 
                  'Experience', 'Education', 'SalaryRange', 'Description', 
                  'Requirements', 'Benefits', 'HiringManager', 'Status', 
                  'PublishDate', 'ExpiredDate', 'PublicLink', 'QRCode', 
                  'CreatedAt', 'UpdatedAt']);
  
  var candidates = ss.getSheetByName('Candidates');
  candidates.appendRow(['ID', 'Name', 'Email', 'Phone', 'Address', 'BirthDate', 
                        'Gender', 'Education', 'University', 'Major', 'GPA', 
                        'Experience', 'Skills', 'LinkedIn', 'Portfolio', 
                        'ExpectedSalary', 'NoticePeriod', 'Status', 'Source', 
                        'Rating', 'MatchScore', 'AppliedDate', 'JobId', 
                        'CV', 'Ijazah', 'Sertifikat', 'KTP', 'Photo', 
                        'CreatedAt', 'UpdatedAt']);
  
  var interviews = ss.getSheetByName('Interviews');
  interviews.appendRow(['ID', 'CandidateId', 'JobId', 'Type', 'ScheduledDate', 
                        'Duration', 'Location', 'Link', 'Interviewers', 
                        'Status', 'Feedback', 'Score', 'CreatedAt', 'UpdatedAt']);
  
  var activities = ss.getSheetByName('Activities');
  activities.appendRow(['ID', 'UserId', 'Action', 'Details', 'CandidateId', 
                        'JobId', 'CreatedAt']);
  
  var notes = ss.getSheetByName('Notes');
  notes.appendRow(['ID', 'CandidateId', 'AuthorId', 'Content', 'Type', 
                   'CreatedAt', 'UpdatedAt']);
  
  var offers = ss.getSheetByName('Offers');
  offers.appendRow(['ID', 'CandidateId', 'JobId', 'Salary', 'Benefits', 
                    'StartDate', 'Status', 'ApprovedBy', 'SignedAt', 
                    'CreatedAt', 'UpdatedAt']);
  
  var settings = ss.getSheetByName('Settings');
  settings.appendRow(['Key', 'Value', 'Description', 'UpdatedAt']);
  
  Logger.log('✅ Headers created!');
}

function setupProperties() {
  var props = PropertiesService.getScriptProperties();
  var jwtSecret = Utilities.getUuid() + Utilities.getUuid();
  
  props.setProperties({
    'JWT_SECRET': jwtSecret,
    'SPREADSHEET_ID': '1q5Drqjo0HGdlaIFmGUh5jWQ8StiZ9UnCZUC2w0zR8dY',
    'UPLOAD_FOLDER_ID': '18dYdK-6pSUILip6ZFB5lFnvfLzC_EvWE',
    'QR_FOLDER_ID': 'M1YtC-w9DpEdjuExMNI1SZy0frOXvWpt3P',
    'EMAIL_FROM': 'noreply@company.com',
    'APP_URL': ScriptApp.getService().getUrl()
  });
  
  Logger.log('✅ Properties saved!');
  Logger.log('🔑 JWT_SECRET: ' + jwtSecret);
  Logger.log('📊 SPREADSHEET_ID: ' + props.getProperty('SPREADSHEET_ID'));
}

function createTestUsers() {
  Logger.log('=== CREATE TEST USERS ===');
  
  var spreadsheetId = getSpreadsheetId();
  if (!spreadsheetId) {
    Logger.log('❌ Spreadsheet ID not found! Run setupProperties first!');
    return;
  }
  
  var ss = SpreadsheetApp.openById(spreadsheetId);
  var sheet = ss.getSheetByName('Users');
  
  if (!sheet) {
    Logger.log('❌ Sheet "Users" not found! Run createDatabase first!');
    return;
  }
  
  var data = sheet.getDataRange().getValues();
  var headers = data[0];
  
  // Cek apakah kolom sudah benar
  Logger.log('Headers: ' + JSON.stringify(headers));
  
  var users = [
    {
      name: 'Super Admin',
      email: 'admin@company.com',
      password: 'Admin@2024',
      role: 'SUPER_ADMIN',
      department: 'Executive',
      position: 'CEO',
      phone: '08123456789'
    },
    {
      name: 'HR Manager',
      email: 'hr@company.com',
      password: 'HR@2024',
      role: 'HR',
      department: 'Human Resources',
      position: 'HR Manager',
      phone: '08123456780'
    },
    {
      name: 'Interviewer',
      email: 'interviewer@company.com',
      password: 'Interview@2024',
      role: 'USER_INTERVIEW',
      department: 'Engineering',
      position: 'Senior Engineer',
      phone: '08123456781'
    },
    {
      name: 'Hiring Manager',
      email: 'hiring@company.com',
      password: 'Hiring@2024',
      role: 'HIRING_MANAGER',
      department: 'Product',
      position: 'Product Director',
      phone: '08123456782'
    },
    {
      name: 'Director',
      email: 'director@company.com',
      password: 'Director@2024',
      role: 'DIRECTOR',
      department: 'Executive',
      position: 'Director',
      phone: '08123456783'
    }
  ];
  
  var count = 0;
  var existingEmails = [];
  
  // Kumpulkan email yang sudah ada
  for (var i = 1; i < data.length; i++) {
    existingEmails.push(data[i][headers.indexOf('Email')]);
  }
  
  users.forEach(function(user) {
    if (existingEmails.indexOf(user.email) === -1) {
      var row = [
        Utilities.getUuid(),                                    // ID
        user.name,                                              // Name
        user.email,                                             // Email
        hashPassword(user.password),                            // Password
        user.role,                                              // Role
        user.department || 'General',                          // Department
        user.position || 'Staff',                              // Position
        user.phone || '08123456789',                           // Phone
        'Active',                                               // Status
        new Date().toISOString(),                               // CreatedAt
        new Date().toISOString()                                // UpdatedAt
      ];
      sheet.appendRow(row);
      count++;
      Logger.log('✅ User created: ' + user.email + ' (' + user.role + ')');
    } else {
      Logger.log('⚠️ User already exists: ' + user.email);
    }
  });
  
  Logger.log('✅ ' + count + ' new users created!');
}

// Fungsi untuk reset password user (jika lupa)
function resetUserPassword(email, newPassword) {
  Logger.log('=== RESET PASSWORD ===');
  var ss = SpreadsheetApp.openById(getSpreadsheetId());
  var sheet = ss.getSheetByName('Users');
  var data = sheet.getDataRange().getValues();
  var headers = data[0];
  var users = data.slice(1);
  
  var emailIndex = headers.indexOf('Email');
  var passwordIndex = headers.indexOf('Password');
  
  for (var i = 0; i < users.length; i++) {
    if (users[i][emailIndex] === email) {
      var rowIndex = i + 2; // +2 karena 0-index dan header
      var hashed = hashPassword(newPassword);
      sheet.getRange(rowIndex, passwordIndex + 1).setValue(hashed);
      Logger.log('✅ Password reset for: ' + email);
      Logger.log('🔑 New password: ' + newPassword);
      return;
    }
  }
  
  Logger.log('❌ User not found: ' + email);
}

// Fungsi untuk reset password user (jika lupa)
function resetUserPassword(email, newPassword) {
  Logger.log('=== RESET PASSWORD ===');
  var ss = SpreadsheetApp.openById(getSpreadsheetId());
  var sheet = ss.getSheetByName('Users');
  var data = sheet.getDataRange().getValues();
  var headers = data[0];
  var users = data.slice(1);
  
  var emailIndex = headers.indexOf('Email');
  var passwordIndex = headers.indexOf('Password');
  
  for (var i = 0; i < users.length; i++) {
    if (users[i][emailIndex] === email) {
      var rowIndex = i + 2; // +2 karena 0-index dan header
      var hashed = hashPassword(newPassword);
      sheet.getRange(rowIndex, passwordIndex + 1).setValue(hashed);
      Logger.log('✅ Password reset for: ' + email);
      Logger.log('🔑 New password: ' + newPassword);
      return;
    }
  }
  
  Logger.log('❌ User not found: ' + email);
}

function hashPassword(password) {
  var salt = Utilities.getUuid();
  var hash = Utilities.computeDigest(
    Utilities.DigestAlgorithm.SHA_256,
    password + salt
  );
  var hashBase64 = Utilities.base64Encode(hash);
  return 'hash:' + salt + ':' + hashBase64;
}

function checkDatabase() {
  try {
    var ss = SpreadsheetApp.openById(getSpreadsheetId());
    var sheet = ss.getSheetByName('Users');
    var data = sheet.getDataRange().getValues();
    
    Logger.log('✅ Database connected!');
    Logger.log('📊 Users count: ' + (data.length - 1));
    
    if (data.length > 1) {
      Logger.log('📋 User list:');
      for (var i = 1; i < Math.min(data.length, 5); i++) {
        Logger.log('  ' + i + '. ' + data[i][1] + ' | ' + data[i][2] + ' | ' + data[i][4]);
      }
    } else {
      Logger.log('⚠️ No users found! Run createTestUsers()');
    }
  } catch(e) {
    Logger.log('❌ Error: ' + e.message);
  }
}

function createTestUsers() {
  var ss = SpreadsheetApp.openById(getSpreadsheetId());
  var sheet = ss.getSheetByName('Users');
  
  // Cek apakah user sudah ada
  var data = sheet.getDataRange().getValues();
  var emails = data.slice(1).map(function(row) { return row[2]; });
  
  var users = [
    {
      name: 'Super Admin',
      email: 'admin@company.com',
      password: 'Admin@2024',
      role: 'SUPER_ADMIN'
    },
    {
      name: 'HR Manager',
      email: 'hr@company.com',
      password: 'HR@2024',
      role: 'HR'
    }
  ];
  
  users.forEach(function(user) {
    if (emails.indexOf(user.email) === -1) {
      var row = [
        Utilities.getUuid(),
        user.name,
        user.email,
        hashPassword(user.password),
        user.role,
        'Executive',
        'Manager',
        '08123456789',
        'Active',
        new Date().toISOString(),
        new Date().toISOString()
      ];
      sheet.appendRow(row);
      Logger.log('✅ User created: ' + user.email);
    } else {
      Logger.log('⚠️ User already exists: ' + user.email);
    }
  });
}