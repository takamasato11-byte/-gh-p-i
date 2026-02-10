(function() {
  function checkAdminLogin() {
    var user = currentUser();
    var adminList = getAdminUsers();
    if (!user || adminList.indexOf(user.username) === -1) {
      location.replace('admin-login.html');
      return false;
    }
    return true;
  }

  function loadMatchHistory() {
    var users = getUsers();
    var pairs = [];
    var seen = {};
    users.forEach(function(u) {
      var matches = u.matches || [];
      matches.forEach(function(other) {
        var key = [u.username, other].sort().join('|');
        if (!seen[key]) {
          seen[key] = true;
          pairs.push({ user1: u.username, user2: other });
        }
      });
    });
    pairs.sort(function(a, b) {
      var s1 = a.user1 + a.user2;
      var s2 = b.user1 + b.user2;
      return s1.localeCompare(s2);
    });
    var tbody = document.getElementById('matchHistoryBody');
    var statsEl = document.getElementById('matchStats');
    if (!tbody) return;
    tbody.innerHTML = '';
    if (pairs.length === 0) {
      tbody.innerHTML = '<tr><td colspan="4" class="admin-empty">Chưa có ghép đôi nào.</td></tr>';
    } else {
      pairs.forEach(function(p, i) {
        var tr = document.createElement('tr');
        tr.innerHTML = '<td>' + (i + 1) + '</td><td>' + escapeHtml(p.user1) + '</td><td>' + escapeHtml(p.user2) + '</td><td>Đã ghép</td>';
        tbody.appendChild(tr);
      });
    }
    if (statsEl) {
      statsEl.textContent = 'Tổng số cặp ghép đôi: ' + pairs.length;
    }
  }

  function loadAdminList() {
    var adminList = getAdminUsers();
    var tbody = document.getElementById('adminListBody');
    var statsEl = document.getElementById('adminListStats');
    if (!tbody) return;
    tbody.innerHTML = '';
    if (adminList.length === 0) {
      tbody.innerHTML = '<tr><td colspan="2" class="admin-empty">Chưa có admin nào.</td></tr>';
    } else {
      adminList.forEach(function(name, i) {
        var tr = document.createElement('tr');
        tr.innerHTML = '<td>' + (i + 1) + '</td><td>' + escapeHtml(name) + '</td>';
        tbody.appendChild(tr);
      });
    }
    if (statsEl) statsEl.textContent = 'Tổng số admin: ' + adminList.length;
  }

  function loadUserList() {
    var users = getUsers();
    var adminList = getAdminUsers();
    var tbody = document.getElementById('userListBody');
    var statsEl = document.getElementById('userListStats');
    if (!tbody) return;
    tbody.innerHTML = '';
    if (users.length === 0) {
      tbody.innerHTML = '<tr><td colspan="5" class="admin-empty">Chưa có thành viên nào.</td></tr>';
    } else {
      users.forEach(function(user, i) {
        var isAdmin = adminList.indexOf(user.username) !== -1;
        var isBlocked = user.blocked === true;
        var status = isBlocked ? '<span style="color: #ff6b6b;">🔴 Đã khóa</span>' : '<span style="color: #51cf66;">🟢 Hoạt động</span>';
        var actionBtn = '';
        if (isBlocked) {
          actionBtn = '<button type="button" onclick="unblockUser(\'' + escapeHtml(user.username) + '\')" style="background: #51cf66; padding: 6px 12px; border-radius: 12px; cursor: pointer;">Mở khóa</button>';
        } else if (!isAdmin) {
          actionBtn = '<button type="button" onclick="blockUser(\'' + escapeHtml(user.username) + '\')" style="background: #ff6b6b; padding: 6px 12px; border-radius: 12px; cursor: pointer;">Khóa</button>';
        } else {
          actionBtn = '<span style="color: #ffd43b;">👑 Admin</span>';
        }
        var tr = document.createElement('tr');
        tr.innerHTML = '<td>' + (i + 1) + '</td><td>' + escapeHtml(user.username) + '</td><td>' + escapeHtml(user.email || '-') + '</td><td>' + status + '</td><td>' + actionBtn + '</td>';
        tbody.appendChild(tr);
      });
    }
    if (statsEl) {
      var blockedCount = users.filter(function(u) { return u.blocked === true; }).length;
      statsEl.textContent = 'Tổng số thành viên: ' + users.length + ' | Đã khóa: ' + blockedCount;
    }
  }

  function blockUser(username) {
    if (!confirm('Bạn có chắc muốn khóa người dùng "' + username + '" không?')) return;
    var users = getUsers();
    var user = users.find(function(u) { return u.username === username; });
    if (user) {
      user.blocked = true;
      saveUsers(users);
      loadUserList();
      alert('Đã khóa người dùng "' + username + '".');
    }
  }

  function unblockUser(username) {
    var users = getUsers();
    var user = users.find(function(u) { return u.username === username; });
    if (user) {
      user.blocked = false;
      saveUsers(users);
      loadUserList();
      alert('Đã mở khóa người dùng "' + username + '".');
    }
  }

  window.blockUser = blockUser;
  window.unblockUser = unblockUser;

  function loadChatHistory() {
    var users = getUsers();
    var messages = [];
    var seenPair = {};
    users.forEach(function(u) {
      var chat = u.chat || {};
      Object.keys(chat).forEach(function(partner) {
        var key = [u.username, partner].sort().join('|');
        if (seenPair[key]) return;
        seenPair[key] = true;
        var list = chat[partner] || [];
        list.forEach(function(raw) {
          var idx = raw.indexOf(': ');
          var from = idx >= 0 ? raw.substring(0, idx).trim() : u.username;
          var text = idx >= 0 ? raw.substring(idx + 2) : raw;
          var to = from === u.username ? partner : u.username;
          messages.push({ from: from, to: to, text: text });
        });
      });
    });
    var tbody = document.getElementById('chatHistoryBody');
    var statsEl = document.getElementById('chatStats');
    if (!tbody) return;
    tbody.innerHTML = '';
    if (messages.length === 0) {
      tbody.innerHTML = '<tr><td colspan="4" class="admin-empty">Chưa có tin nhắn nào.</td></tr>';
    } else {
      messages.forEach(function(m, i) {
        var tr = document.createElement('tr');
        tr.innerHTML = '<td>' + (i + 1) + '</td><td>' + escapeHtml(m.from) + '</td><td>' + escapeHtml(m.to) + '</td><td class="admin-chat-msg">' + escapeHtml(m.text) + '</td>';
        tbody.appendChild(tr);
      });
    }
    if (statsEl) statsEl.textContent = 'Tổng số tin nhắn: ' + messages.length;
  }

  function escapeHtml(s) {
    var div = document.createElement('div');
    div.textContent = s;
    return div.innerHTML;
  }

  function applyAdminTheme(theme) {
    var body = document.getElementById('adminBody');
    if (!body) return;
    body.setAttribute('data-theme', theme || 'light');
    try { localStorage.setItem('adminTheme', theme || 'light'); } catch (e) {}
    var sun = document.querySelector('.theme-icon.sun');
    var moon = document.querySelector('.theme-icon.moon');
    if (sun && moon) {
      sun.style.display = theme === 'dark' ? 'none' : 'inline';
      moon.style.display = theme === 'dark' ? 'inline' : 'none';
    }
  }

  function toggleAdminTheme() {
    var body = document.getElementById('adminBody');
    var current = (body && body.getAttribute('data-theme')) || 'light';
    var next = current === 'dark' ? 'light' : 'dark';
    applyAdminTheme(next);
  }

  function initAdminTheme() {
    var saved = localStorage.getItem('adminTheme') || 'light';
    applyAdminTheme(saved);
  }

  window.checkAdminLogin = checkAdminLogin;
  window.loadMatchHistory = loadMatchHistory;
  window.loadUserList = loadUserList;
  window.toggleAdminTheme = toggleAdminTheme;
  window.addAd = addAd;
  window.handleAdImageUpload = handleAdImageUpload;

  function handleAdImageUpload(input) {
    var file = input.files[0];
    if (!file) return;
    if (!file.type.match(/^image\//)) {
      alert('⚠️ Vui lòng chọn file ảnh (JPG, PNG, GIF...)');
      input.value = '';
      return;
    }
    var reader = new FileReader();
    reader.onload = function(e) {
      document.getElementById('img').value = e.target.result;
    };
    reader.readAsDataURL(file);
    input.value = '';
  }

  function addAd() {
    var titleEl = document.getElementById('title');
    var descEl = document.getElementById('desc');
    var imgEl = document.getElementById('img');
    var titleVal = titleEl && titleEl.value ? titleEl.value.trim() : '';
    var descVal = descEl && descEl.value ? descEl.value.trim() : '';
    var imgVal = imgEl && imgEl.value ? imgEl.value.trim() : '';
    if (!titleVal || !descVal || !imgVal) {
      alert('Vui lòng điền tất cả các trường.');
      return;
    }
    if (!imgVal.startsWith('http') && !imgVal.startsWith('data:')) {
      alert('⚠️ Hình ảnh phải là URL hợp lệ hoặc file ảnh đã tải lên!');
      return;
    }
    var ads = JSON.parse(localStorage.getItem('ads') || '[]');
    ads.push({ title: titleVal, desc: descVal, img: imgVal, timestamp: Date.now() });
    localStorage.setItem('ads', JSON.stringify(ads));
    titleEl.value = '';
    descEl.value = '';
    imgEl.value = '';
    alert('Quảng cáo đã được thêm.');
  }

  // Greetings Management
  function getGreetings() {
    return JSON.parse(localStorage.getItem('greetings') || '{"welcome":"🌸 Chào mừng bạn đến với Ghép Đôi! 🎉","newUser":"🎉 Rất vui vì bạn đã tham gia! Để bắt đầu tìm kiếm nửa hoàn hảo của mình, hãy tạo hồ sơ tìm bạn đời nhé!","returning":"🌟 Rất vui được gặp lại bạn! Tiếp tục khám phá và kết nối với những người bạn mới nhé!"}');
  }

  function saveGreetings() {
    var welcomeGreeting = document.getElementById('welcomeGreeting').value.trim();
    var newUserGreeting = document.getElementById('newUserGreeting').value.trim();
    var returningUserGreeting = document.getElementById('returningUserGreeting').value.trim();
    
    var greetings = {
      welcome: welcomeGreeting || '🌸 Chào mừng bạn đến với Ghép Đôi! 🎉',
      newUser: newUserGreeting || '🎉 Rất vui vì bạn đã tham gia! Để bắt đầu tìm kiếm nửa hoàn hảo của mình, hãy tạo hồ sơ tìm bạn đời nhé!',
      returning: returningUserGreeting || '🌟 Rất vui được gặp lại bạn! Tiếp tục khám phá và kết nối với những người bạn mới nhé!'
    };
    
    localStorage.setItem('greetings', JSON.stringify(greetings));
    
    var statusEl = document.getElementById('greetingStatus');
    statusEl.textContent = '✅ Đã lưu lời chào thành công!';
    statusEl.style.color = '#51cf66';
    
    setTimeout(function() {
      statusEl.textContent = '';
    }, 3000);
  }

  function previewGreetings() {
    var greetings = getGreetings();
    var previewContent = `
    <div style="background:rgba(255,255,255,0.1);border-radius:15px;padding:25px;margin:20px;max-width:600px;">
      <h3 style="margin-top:0;color:#FF6B9D;">📋 Xem Trước Lời Chào</h3>
      
      <div style="background:rgba(255,255,255,0.05);border-radius:10px;padding:15px;margin:10px 0;">
        <h4 style="margin:0 0 10px 0;color:#4FACFE;">💬 Lời Chào Chào Mừng</h4>
        <p style="margin:0;font-size:14px;">${greetings.welcome}</p>
      </div>
      
      <div style="background:rgba(255,255,255,0.05);border-radius:10px;padding:15px;margin:10px 0;">
        <h4 style="margin:0 0 10px 0;color:#FF6B9D;">🎉 Lời Chào New User</h4>
        <p style="margin:0;font-size:14px;">${greetings.newUser}</p>
      </div>
      
      <div style="background:rgba(255,255,255,0.05);border-radius:10px;padding:15px;margin:10px 0;">
        <h4 style="margin:0 0 10px 0;color:#51cf66;">👋 Lời Chào Returning User</h4>
        <p style="margin:0;font-size:14px;">${greetings.returning}</p>
      </div>
    </div>
    `;
    
    alert(previewContent);
  }

  function loadGreetings() {
    var greetings = getGreetings();
    document.getElementById('welcomeGreeting').value = greetings.welcome;
    document.getElementById('newUserGreeting').value = greetings.newUser;
    document.getElementById('returningUserGreeting').value = greetings.returning;
  }

  window.saveGreetings = saveGreetings;
  window.previewGreetings = previewGreetings;
  window.loadGreetings = loadGreetings;

  document.addEventListener('DOMContentLoaded', function() {
    if (!checkAdminLogin()) return;
    initAdminTheme();
    loadUserList();
    loadAdminList();
    loadMatchHistory();
    loadChatHistory();
    loadGreetings();
  });
})();
