function loadProfile() {
  checkLogin();
  let me = currentUser();
  let users = getUsers();
  let myProfile = users.find(u => u.username === me.username);
  
  if (!myProfile) return;
  
  // Load profile data
  document.getElementById('profileAvatar').src = myProfile.avatar;
  document.getElementById('usernameDisplay').textContent = myProfile.username;
  document.getElementById('emailDisplay').textContent = myProfile.email || '📧 Không có email';
  document.getElementById('interestDisplay').textContent = myProfile.interest || 'Không xác định';
  
  // Load statistics
  document.getElementById('matchCount').textContent = (myProfile.matches ? myProfile.matches.length : 0);
  document.getElementById('friendCount').textContent = (myProfile.friends ? myProfile.friends.length : 0);
  
  // Count messages
  let msgCount = 0;
  if (myProfile.chat) {
    for (let key in myProfile.chat) {
      msgCount += (myProfile.chat[key] || []).length;
    }
  }
  document.getElementById('chatCount').textContent = msgCount;
}

function editAvatar() {
  let newUrl = prompt("🖼️ Nhập URL hình ảnh mới (hoặc nhấn Hủy rồi dùng nút \"Tải ảnh lên\" bên dưới):");
  if (!newUrl || !newUrl.trim()) return;
  
  let users = getUsers();
  let me = currentUser();
  let myProfile = users.find(u => u.username === me.username);
  
  myProfile.avatar = newUrl.trim();
  saveUsers(users);
  
  me.avatar = myProfile.avatar;
  localStorage.setItem('currentUser', JSON.stringify(me));
  
  alert("✅ Hình đại diện được cập nhật!");
  loadProfile();
}

function saveAvatarFromDataUrl(dataUrl) {
  if (!dataUrl) return;
  let users = getUsers();
  let me = currentUser();
  let myProfile = users.find(u => u.username === me.username);
  if (!myProfile) return;
  
  myProfile.avatar = dataUrl;
  saveUsers(users);
  
  me.avatar = dataUrl;
  localStorage.setItem('currentUser', JSON.stringify(me));
  
  alert("✅ Đã cập nhật ảnh đại diện!");
  loadProfile();
}

function editUsername() {
  let newUsername = prompt("👤 Nhập tên đăng nhập mới (tối thiểu 3 ký tự):");
  if (!newUsername) return;
  
  newUsername = newUsername.trim();
  
  if (newUsername.length < 3) {
    alert("❌ Tên đăng nhập phải có ít nhất 3 ký tự!");
    return;
  }
  
  let users = getUsers();
  let me = currentUser();
  
  if (users.find(u => u.username === newUsername && u.username !== me.username)) {
    alert("❌ Tên đăng nhập này đã được sử dụng!");
    return;
  }
  
  let myProfile = users.find(u => u.username === me.username);
  let oldUsername = myProfile.username;
  
  // Update username
  myProfile.username = newUsername;
  
  // Update references in other users' data
  users.forEach(u => {
    if (u.likes && u.likes.includes(oldUsername)) {
      u.likes[u.likes.indexOf(oldUsername)] = newUsername;
    }
    if (u.matches && u.matches.includes(oldUsername)) {
      u.matches[u.matches.indexOf(oldUsername)] = newUsername;
    }
    if (u.friends && u.friends.includes(oldUsername)) {
      u.friends[u.friends.indexOf(oldUsername)] = newUsername;
    }
    if (u.chat && u.chat[oldUsername]) {
      u.chat[newUsername] = u.chat[oldUsername];
      delete u.chat[oldUsername];
    }
  });
  
  saveUsers(users);
  
  // Update local storage
  me.username = newUsername;
  localStorage.setItem('currentUser', JSON.stringify(me));
  
  alert("✅ Tên đăng nhập được cập nhật!");
  loadProfile();
}

function editEmail() {
  let newEmail = prompt("📧 Nhập email mới:");
  if (!newEmail) return;
  
  newEmail = newEmail.trim();
  
  // Simple email validation
  if (!newEmail.includes('@')) {
    alert("❌ Email không hợp lệ!");
    return;
  }
  
  let users = getUsers();
  let me = currentUser();
  let myProfile = users.find(u => u.username === me.username);
  
  myProfile.email = newEmail;
  saveUsers(users);
  
  // Update local storage
  me.email = newEmail;
  localStorage.setItem('currentUser', JSON.stringify(me));
  
  alert("✅ Email được cập nhật!");
  loadProfile();
}

function editInterest() {
  let newInterest = prompt("🎯 Chọn sở thích mới:\n1. Anime\n2. Game\n3. Nhạc");
  if (!newInterest) return;
  
  let interestMap = {
    '1': 'Anime',
    '2': 'Game',
    '3': 'Nhạc',
    'anime': 'Anime',
    'game': 'Game',
    'nhạc': 'Nhạc'
  };
  
  let mapped = interestMap[newInterest.toLowerCase()];
  if (!mapped) {
    alert("❌ Vui lòng chọn một sở thích hợp lệ!");
    return;
  }
  
  let users = getUsers();
  let me = currentUser();
  let myProfile = users.find(u => u.username === me.username);
  
  myProfile.interest = mapped;
  saveUsers(users);
  
  // Update local storage
  me.interest = mapped;
  localStorage.setItem('currentUser', JSON.stringify(me));
  
  alert("✅ Sở thích được cập nhật!");
  loadProfile();
}

function changePassword() {
  let oldPassword = prompt("🔐 Nhập mật khẩu cũ:");
  if (!oldPassword) return;
  
  let me = currentUser();
  if (oldPassword !== me.password) {
    alert("❌ Mật khẩu cũ không đúng!");
    return;
  }
  
  let newPassword = prompt("🔑 Nhập mật khẩu mới (tối thiểu 3 ký tự):");
  if (!newPassword) return;
  
  newPassword = newPassword.trim();
  
  if (newPassword.length < 3) {
    alert("❌ Mật khẩu phải có ít nhất 3 ký tự!");
    return;
  }
  
  let users = getUsers();
  let myProfile = users.find(u => u.username === me.username);
  
  myProfile.password = newPassword;
  saveUsers(users);
  
  // Update local storage
  me.password = newPassword;
  localStorage.setItem('currentUser', JSON.stringify(me));
  
  alert("✅ Mật khẩu được thay đổi!");
}

function viewPersonalPage() {
  let me = currentUser();
  // We could create a public profile page, for now show a preview
  let users = getUsers();
  let myProfile = users.find(u => u.username === me.username);
  
  let profileInfo = `
👤 ${myProfile.username}
🎯 Sở Thích: ${myProfile.interest}
💖 Số Ghép: ${myProfile.matches ? myProfile.matches.length : 0}
👫 Bạn Bè: ${myProfile.friends ? myProfile.friends.length : 0}
  `;
  
  alert("📄 Trang Cá Nhân Công Khai:\n\n" + profileInfo);
}

function deleteAccount() {
  let confirm1 = confirm("⚠️ Bạn muốn xóa tài khoản? Thao tác này không thể hoàn tác!");
  if (!confirm1) return;
  
  let confirm2 = confirm("⚠️⚠️ Thật sự muốn xóa? Tất cả dữ liệu sẽ bị mất vĩnh viễn!");
  if (!confirm2) return;
  
  let password = prompt("🔐 Nhập mật khẩu để xác nhận:");
  if (!password) return;
  
  let me = currentUser();
  if (password !== me.password) {
    alert("❌ Mật khẩu không đúng!");
    return;
  }
  
  // Delete account
  let users = getUsers();
  users = users.filter(u => u.username !== me.username);
  saveUsers(users);
  
  alert("✅ Tài khoản đã được xóa!");
  localStorage.removeItem('currentUser');
  location = 'index.html';
}
