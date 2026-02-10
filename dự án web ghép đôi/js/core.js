
// Notification System
function getNotifications() {
  return JSON.parse(localStorage.getItem("notifications")) || [];
}

function saveNotifications(notifications) {
  localStorage.setItem("notifications", JSON.stringify(notifications));
}

function addNotification(type, message, fromUser) {
  let notifications = getNotifications();
  let notification = {
    id: Date.now(),
    type: type,
    message: message,
    fromUser: fromUser,
    timestamp: new Date().toLocaleString('vi-VN'),
    read: false
  };
  notifications.unshift(notification);
  saveNotifications(notifications);
  updateNotificationButton();
}

function markNotificationRead(id) {
  let notifications = getNotifications();
  notifications.forEach(n => {
    if (n.id === id) n.read = true;
  });
  saveUsers(getUsers());
}

function markAllNotificationsRead() {
  let notifications = getNotifications();
  notifications.forEach(n => n.read = true);
  saveNotifications(notifications);
  updateNotificationButton();
}

function getUnreadCount() {
  let notifications = getNotifications();
  return notifications.filter(n => !n.read).length;
}

function updateNotificationButton() {
  let count = getUnreadCount();
  let btn = document.getElementById('notificationBtn');
  let badge = document.getElementById('notificationBadge');
  
  if (btn) {
    if (count > 0) {
      btn.classList.add('shake');
    } else {
      btn.classList.remove('shake');
    }
  }
  
  if (badge) {
    if (count > 0) {
      badge.style.display = 'block';
      badge.textContent = count > 99 ? '99+' : count;
    } else {
      badge.style.display = 'none';
    }
  }
}

// Create notification button HTML
function createNotificationButton() {
  return `
    <a href="requests.html" id="notificationBtn" style="background:linear-gradient(135deg,rgba(255,200,100,0.5),rgba(255,150,50,0.5));position:relative;">
      🔔
      <span id="notificationBadge" style="display:none;position:absolute;top:-5px;right:-5px;background:#ff1493;color:white;border-radius:50%;width:18px;height:18px;font-size:10px;display:flex;align-items:center;justify-content:center;"></span>
    </a>
  `;
}

// Add shake animation to page
(function() {
  if (typeof document !== 'undefined') {
    var style = document.createElement('style');
    style.textContent = `
      @keyframes shake {
        0%, 100% { transform: translateX(0); }
        10%, 30%, 50%, 70%, 90% { transform: translateX(-3px); }
        20%, 40%, 60%, 80% { transform: translateX(3px); }
      }
      .shake {
        animation: shake 0.5s ease-in-out infinite;
      }
      @keyframes pulse {
        0% { transform: scale(1); }
        50% { transform: scale(1.1); }
        100% { transform: scale(1); }
      }
      .notification-bell {
        animation: pulse 1s ease-in-out infinite;
      }
    `;
    document.head.appendChild(style);
  }
})();

// Username Archive - Backup user data to prevent loss during website upgrades
function getUserArchive() {
  return JSON.parse(localStorage.getItem("userArchive")) || [];
}

function saveUserToArchive(user) {
  var archive = getUserArchive();
  var existingIndex = archive.findIndex(function(u) { return u.username === user.username; });
  
  var archiveEntry = {
    username: user.username,
    password: user.password,
    email: user.email,
    avatar: user.avatar,
    interest: user.interest,
    archivedAt: new Date().toISOString(),
    version: '1.0'
  };
  
  if (existingIndex >= 0) {
    archive[existingIndex] = archiveEntry;
  } else {
    archive.push(archiveEntry);
  }
  
  try {
    localStorage.setItem("userArchive", JSON.stringify(archive));
  } catch(e) {
    console.warn('Failed to archive user:', e);
  }
}

function archiveAllUsers() {
  var users = getUsers();
  users.forEach(function(user) {
    saveUserToArchive(user);
  });
}

function restoreUserFromArchive(username) {
  var archive = getUserArchive();
  var archivedUser = archive.find(function(u) { return u.username === username; });
  return archivedUser || null;
}

// Auto-archive users on page load (backup all current users)
(function() {
  if (typeof document !== 'undefined') {
    document.addEventListener('DOMContentLoaded', function() {
      try {
        archiveAllUsers();
      } catch(e) {
        console.warn('Auto-archive failed:', e);
      }
    });
  }
})();

function getUsers() {
  return JSON.parse(localStorage.getItem("users")) || [];
}

function saveUsers(u) {
  // Archive each user before saving
  u.forEach(function(user) {
    saveUserToArchive(user);
  });
  localStorage.setItem("users", JSON.stringify(u));
}

function getAdminUsers() {
  return JSON.parse(localStorage.getItem("adminUsers") || "[]");
}

function setAdminUsers(list) {
  localStorage.setItem("adminUsers", JSON.stringify(list));
}

function isAdmin(username) {
  return getAdminUsers().includes(username);
}

function initAdmin() {
  var users = getUsers();
  var adminList = getAdminUsers();
  var admins = [
    { username: "admin", password: "admin123" },
    { username: "masato", password: "admin 25012011" }
  ];
  admins.forEach(function(a) {
    if (adminList.indexOf(a.username) === -1) {
      adminList.push(a.username);
      setAdminUsers(adminList);
    }
    if (!users.some(function(u) { return u.username === a.username; })) {
      users.push({
        username: a.username,
        password: a.password,
        avatar: "https://i.pravatar.cc/150?img=68",
        email: a.username + "@matchmaking.local",
        interest: "Admin",
        likes: [],
        matches: [],
        friends: [],
        friendRequests: [],
        sentFriendRequests: [],
        chat: {},
        isAdmin: true
      });
      saveUsers(users);
    }
  });
}

function currentUser() {
  return JSON.parse(localStorage.getItem("currentUser"));
}

function checkLogin() {
  let user = currentUser();
  if (!user) {
    alert("Vui lòng đăng nhập trước!");
    location = "index.html";
  }
}

// Auto-populate demo users on first install
function initDemoData() {
  let users = getUsers();
  if (users.length === 0) {
    let demoUsers = [
      {
        username: "AnimeNguyen",
        password: "123",
        email: "anime@example.com",
        avatar: "https://i.pravatar.cc/150?img=1",
        interest: "Anime",
        height: "162",
        likes: [],
        matches: [],
        friends: [],
        friendRequests: [],
        sentFriendRequests: [],
        chat: {},
        partnerProfile: {
          fullName: "Nguyễn Thị Anime",
          dateOfBirth: "2003-05-15",
          facePhoto: "https://i.pravatar.cc/300?img=47",
          personalPhoto: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=400",
          location: "Hà Nội",
          heightRange: "160-170cm",
          bodyType: "Vừa",
          interested: "Mối Quan Hệ Nghiêm Túc",
          hobbies: ["Anime", "Manga", "Drawing", "Gaming"],
          bio: "Tôi yêu anime và manga. Tìm một người bạn đời chia sẻ cùng đam mê.",
          age: 20,
          createdAt: new Date().toLocaleString('vi-VN')
        }
      },
      {
        username: "GameKing",
        password: "123",
        email: "game@example.com",
        avatar: "https://i.pravatar.cc/150?img=2",
        interest: "Game",
        height: "175",
        likes: [],
        matches: [],
        friends: [],
        friendRequests: [],
        sentFriendRequests: [],
        chat: {},
        partnerProfile: {
          fullName: "Trần Minh Game",
          dateOfBirth: "2002-08-20",
          facePhoto: "https://i.pravatar.cc/300?img=15",
          personalPhoto: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400",
          location: "TP.HCM",
          heightRange: "170-180cm",
          bodyType: "Khỏe Khoắn",
          interested: "Tìm Hiểu",
          hobbies: ["Gaming", "Esports", "Stream", "Technology"],
          bio: "Tính cách vui vẻ, thích chơi game và công nghệ. Mong tìm người hiểu mình.",
          age: 21,
          createdAt: new Date().toLocaleString('vi-VN')
        }
      },
      {
        username: "MusicLover",
        password: "123",
        email: "music@example.com",
        avatar: "https://i.pravatar.cc/150?img=3",
        interest: "Nhạc",
        height: "158",
        likes: [],
        matches: [],
        friends: [],
        friendRequests: [],
        sentFriendRequests: [],
        chat: {},
        partnerProfile: {
          fullName: "Lê Thanh Music",
          dateOfBirth: "2004-02-10",
          facePhoto: "https://i.pravatar.cc/300?img=32",
          personalPhoto: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=400",
          location: "Đà Nẵng",
          heightRange: "150-160cm",
          bodyType: "Gầy",
          interested: "Bạn Bè",
          hobbies: ["Nhạc", "Hát", "Du lịch", "Vẽ"],
          bio: "Người tình cảm, yêu âm nhạc và du lịch. Tìm bạn để khám phá cuộc sống.",
          age: 19,
          createdAt: new Date().toLocaleString('vi-VN')
        }
      },
      {
        username: "CateLover",
        password: "123",
        email: "cate@example.com",
        avatar: "https://i.pravatar.cc/150?img=4",
        interest: "Anime",
        height: "165",
        likes: [],
        matches: [],
        friends: [],
        friendRequests: [],
        sentFriendRequests: [],
        chat: {},
        partnerProfile: {
          fullName: "Phạm Hương Cate",
          dateOfBirth: "2003-11-25",
          facePhoto: "https://i.pravatar.cc/300?img=23",
          personalPhoto: "https://images.unsplash.com/photo-1529626455594-4ff0802cfb7e?w=400",
          location: "Hải Phòng",
          heightRange: "160-170cm",
          bodyType: "Vừa",
          interested: "Mối Quan Hệ Nghiêm Túc",
          hobbies: ["Anime", "Mèo", "Fandom", "Cosplay"],
          bio: "Yêu anime, thích nuôi mèo. Tìm một người bạn đời hiểu và yêu thích anime cũng như mình.",
          age: 20,
          createdAt: new Date().toLocaleString('vi-VN')
        }
      }
    ];
    saveUsers(demoUsers);
  }
}

// Run on page load
if (typeof document !== 'undefined') {
  if (!currentUser()) initDemoData();
  initAdmin();
}

// Brightness control (injects floating slider, persists to localStorage)
(function(){
  if (typeof document === 'undefined') return;

  function applyBrightness(v){
    document.documentElement.style.setProperty('--ui-brightness', v);
  }

  document.addEventListener('DOMContentLoaded', function(){
    try{
      var saved = localStorage.getItem('uiBrightness') || '1';
      applyBrightness(saved);

      var wrapper = document.createElement('div');
      wrapper.className = 'brightness-control';

      var sun = document.createElement('span');
      sun.className = 'icon';
      sun.innerHTML = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4" stroke="currentColor"/></svg>';

      var range = document.createElement('input');
      range.type = 'range';
      range.min = 0.6;
      range.max = 1.2;
      range.step = 0.01;
      range.value = saved;
      range.setAttribute('aria-label','Adjust site brightness');

      var moon = document.createElement('span');
      moon.className = 'icon';
      moon.innerHTML = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z"/></svg>';

      wrapper.appendChild(sun);
      wrapper.appendChild(range);
      wrapper.appendChild(moon);
      document.body.appendChild(wrapper);

      range.addEventListener('input', function(e){
        var v = e.target.value;
        applyBrightness(v);
        try{ localStorage.setItem('uiBrightness', v); }catch(e){}
      });

      // quick tap to reset to default brightness on double-click
      wrapper.addEventListener('dblclick', function(){
        range.value = 1;
        range.dispatchEvent(new Event('input'));
      });
    }catch(err){ console.warn('brightness control failed', err); }
  });
})();
