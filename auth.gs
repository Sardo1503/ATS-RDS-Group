// ============================================
// auth.gs - AUTHENTICATION (FIXED - V2)
// ============================================

function loginUser(email, password, rememberMe) {
  Logger.log('🔐 Login attempt: ' + email);
  
  try {
    var spreadsheetId = PropertiesService.getScriptProperties().getProperty('SPREADSHEET_ID');
    
    if (!spreadsheetId) {
      return { success: false, error: 'Spreadsheet ID tidak ditemukan' };
    }
    
    var ss = SpreadsheetApp.openById(spreadsheetId);
    var sheet = ss.getSheetByName('Users');
    
    if (!sheet) {
      return { success: false, error: 'Sheet "Users" tidak ditemukan' };
    }
    
    var data = sheet.getDataRange().getValues();
    var headers = data[0];
    var users = data.slice(1);
    
    var emailIndex = headers.indexOf('Email');
    var passwordIndex = headers.indexOf('Password');
    var nameIndex = headers.indexOf('Name');
    var idIndex = headers.indexOf('ID');
    var roleIndex = headers.indexOf('Role');
    var statusIndex = headers.indexOf('Status');
    
    // CARI USER
    var userRow = null;
    for (var i = 0; i < users.length; i++) {
      if (users[i][emailIndex] === email) {
        userRow = users[i];
        break;
      }
    }
    
    if (!userRow) {
      Logger.log('❌ User not found: ' + email);
      return { success: false, error: 'Email tidak terdaftar' };
    }
    
    Logger.log('✅ User found: ' + userRow[nameIndex]);
    
    // CEK PASSWORD
    var storedPassword = userRow[passwordIndex] || '';
    
    if (!storedPassword) {
      return { success: false, error: 'Password tidak valid' };
    }
    
    var isValid = verifyPassword(password, storedPassword);
    
    if (!isValid) {
      Logger.log('❌ Password salah untuk: ' + email);
      return { success: false, error: 'Password salah' };
    }
    
    // CEK STATUS
    if (statusIndex !== -1) {
      var status = userRow[statusIndex] || 'Active';
      if (status !== 'Active') {
        return { success: false, error: 'Akun tidak aktif' };
      }
    }
    
    // BUAT USER OBJECT
    var user = {
      id: userRow[idIndex] || Utilities.getUuid(),
      name: userRow[nameIndex] || 'Unknown',
      email: userRow[emailIndex] || email,
      role: userRow[roleIndex] || 'HR'
    };
    
    Logger.log('👤 User: ' + user.name + ' (' + user.role + ')');
    
    // GENERATE TOKEN
    var token = generateJWT(user);
    
    Logger.log('✅ Login successful: ' + email);
    
    return {
      success: true,
      data: {
        token: token,
        user: user,
        expiresIn: rememberMe ? 604800 : 3600
      }
    };
    
  } catch (error) {
    Logger.log('❌ Login error: ' + error.message);
    return { success: false, error: 'Terjadi kesalahan: ' + error.message };
  }
}

function verifyPassword(input, stored) {
  Logger.log('🔍 Verifying password...');
  Logger.log('📝 Input: ' + input);
  Logger.log('📝 Stored type: ' + typeof stored);
  Logger.log('📝 Stored value: ' + (stored ? stored.substring(0, 20) + '...' : 'EMPTY'));
  
  // JIKA STORED NULL ATAU UNDEFINED
  if (!stored) {
    Logger.log('❌ Stored password is empty!');
    return false;
  }
  
  // JIKA STORED MENGGUNAKAN HASH
  if (stored.startsWith('hash:')) {
    var parts = stored.split(':');
    if (parts.length === 3) {
      var salt = parts[1];
      var hash = parts[2];
      var inputHash = Utilities.computeDigest(
        Utilities.DigestAlgorithm.SHA_256,
        input + salt
      );
      var inputHashBase64 = Utilities.base64Encode(inputHash);
      var result = inputHashBase64 === hash;
      Logger.log('🔑 Hash result: ' + result);
      return result;
    }
  }
  
  // PLAIN TEXT COMPARISON (untuk development)
  var result = input === stored;
  Logger.log('🔑 Plain text result: ' + result);
  return result;
}

function generateJWT(user) {
  var secret = getJWTSecret();
  var header = { alg: 'HS256', typ: 'JWT' };
  var now = Math.floor(Date.now() / 1000);
  var exp = now + 3600;
  
  var payload = {
    sub: user.id,
    email: user.email,
    name: user.name,
    role: user.role,
    iat: now,
    exp: exp
  };
  
  var encodedHeader = base64UrlEncode(JSON.stringify(header));
  var encodedPayload = base64UrlEncode(JSON.stringify(payload));
  var signature = Utilities.computeHmacSha256Signature(
    encodedHeader + '.' + encodedPayload,
    secret
  );
  var encodedSignature = base64UrlEncode(signature);
  
  return encodedHeader + '.' + encodedPayload + '.' + encodedSignature;
}

function Auth_verifyJWT(token) {
  if (!token) {
    Logger.log('❌ Auth_verifyJWT: token empty');
    return null;
  }
  try {
    var parts = token.split('.');
    if (parts.length !== 3) {
      Logger.log('❌ Auth_verifyJWT: invalid token format');
      return null;
    }
    var secret = getJWTSecret();
    var signature = Utilities.computeHmacSha256Signature(parts[0] + '.' + parts[1], secret);
    var encodedSignature = base64UrlEncode(signature);
    if (encodedSignature !== parts[2]) {
      Logger.log('❌ Auth_verifyJWT: signature mismatch');
      return null;
    }
    var payload = JSON.parse(Utilities.newBlob(Utilities.base64Decode(parts[1])).getDataAsString());
    if (payload.exp < Math.floor(Date.now() / 1000)) {
      Logger.log('❌ Auth_verifyJWT: token expired');
      return null;
    }
    // Pastikan payload memiliki email
    if (!payload.email) {
      Logger.log('❌ Auth_verifyJWT: payload missing email: ' + JSON.stringify(payload));
      return null;
    }
    Logger.log('✅ Auth_verifyJWT: token valid for ' + payload.email);
    return payload;
  } catch (e) {
    Logger.log('❌ Auth_verifyJWT error: ' + e.message);
    return null;
  }
}

function base64UrlEncode(data) {
  return Utilities.base64Encode(data)
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');
}

function getJWTSecret() {
  var secret = PropertiesService.getScriptProperties().getProperty('JWT_SECRET');
  if (!secret) {
    secret = Utilities.getUuid() + Utilities.getUuid();
    PropertiesService.getScriptProperties().setProperty('JWT_SECRET', secret);
    Logger.log('🔑 New JWT_SECRET created');
  }
  return secret;
}

function getSpreadsheetId() {
  var id = PropertiesService.getScriptProperties().getProperty('SPREADSHEET_ID');
  Logger.log('📊 Spreadsheet ID from properties: ' + id);
  return id;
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

// ============================================
// FUNGSI DEBUG - JALANKAN UNTUK TEST
// ============================================

function testLoginDirect() {
  Logger.log('=== TEST LOGIN ===');
  var result = loginUser('admin@company.com', 'Admin@2024', false);
  Logger.log('Result: ' + JSON.stringify(result, null, 2));
}

function testLoginHR() {
  Logger.log('=== TEST LOGIN HR ===');
  var result = loginUser('hr@company.com', 'HR@2024', false);
  Logger.log('Result: ' + JSON.stringify(result, null, 2));
}

function debugUsers() {
  Logger.log('=== DEBUG USERS ===');
  try {
    var ss = SpreadsheetApp.openById(getSpreadsheetId());
    var sheet = ss.getSheetByName('Users');
    var data = sheet.getDataRange().getValues();
    var headers = data[0];
    
    Logger.log('Headers: ' + JSON.stringify(headers));
    Logger.log('Total rows: ' + data.length);
    
    for (var i = 1; i < Math.min(data.length, 5); i++) {
      var row = data[i];
      Logger.log('Row ' + i + ':');
      for (var j = 0; j < row.length; j++) {
        Logger.log('  ' + headers[j] + ' = ' + row[j]);
      }
    }
  } catch(e) {
    Logger.log('Error: ' + e.message);
  }
}