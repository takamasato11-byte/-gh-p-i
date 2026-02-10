// Partner Search & Filter System

function createPartnerProfile(data) {
  let me = currentUser();
  let users = getUsers();
  let myProfile = users.find(u => u.username === me.username);
  
  if (!myProfile.partnerProfile) {
    myProfile.partnerProfile = {};
  }
  
  myProfile.partnerProfile = {
    fullName: data.fullName,
    dateOfBirth: data.dateOfBirth,
    facePhoto: data.facePhoto,
    personalPhoto: data.personalPhoto,
    hobbies: data.hobbies.split(',').map(h => h.trim()).filter(h => h),
    location: data.location,
    bio: data.bio,
    age: calculateAge(data.dateOfBirth),
    createdAt: new Date().toLocaleString('vi-VN'),
    interested: data.interested,
    heightRange: data.heightRange,
    bodyType: data.bodyType
  };
  
  saveUsers(users);
  alert('✅ Hồ sơ tìm kiếm bạn đời của bạn đã được tạo thành công!');
}

function calculateAge(dateString) {
  let today = new Date();
  let birthDate = new Date(dateString);
  let age = today.getFullYear() - birthDate.getFullYear();
  let m = today.getMonth() - birthDate.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
    age--;
  }
  return age;
}

function updatePartnerProfile(data) {
  createPartnerProfile(data);
  alert('✅ Hồ sơ của bạn đã được cập nhật!');
}

function deletePartnerProfile() {
  if (!confirm('🗑️ Bạn có chắc chắn muốn xóa hồ sơ tìm kiếm bạn đời?')) return;
  
  let me = currentUser();
  let users = getUsers();
  let myProfile = users.find(u => u.username === me.username);
  
  delete myProfile.partnerProfile;
  saveUsers(users);
  alert('✅ Hồ sơ đã bị xóa!');
  location.reload();
}

function searchPartners(filters) {
  let users = getUsers();
  let results = [];
  
  for (let user of users) {
    if (!user.partnerProfile) continue;
    let profile = user.partnerProfile;
    
    // Skip own profile
    if (user.username === currentUser().username) continue;
    
    let matches = true;
    let score = 0;
    
    // Age filter
    if (filters.minAge && profile.age < filters.minAge) matches = false;
    if (filters.maxAge && profile.age > filters.maxAge) matches = false;
    
    // Location filter
    if (filters.location && profile.location.toLowerCase() !== filters.location.toLowerCase()) {
      matches = false;
    }
    
    // Height filter
    if (filters.heightRange && profile.heightRange !== filters.heightRange) {
      matches = false;
    }
    
    // Body type filter
    if (filters.bodyType && profile.bodyType !== filters.bodyType) {
      matches = false;
    }
    
    // Hobbies filter - matches if any hobby matches
    if (filters.hobbies && filters.hobbies.length > 0) {
      let hobbyMatches = 0;
      for (let hobby of filters.hobbies) {
        if (profile.hobbies.some(h => h.toLowerCase().includes(hobby.toLowerCase()))) {
          hobbyMatches++;
          score += 20;
        }
      }
      if (hobbyMatches === 0) matches = false;
    }
    
    // Interested filter
    if (filters.interested && profile.interested !== filters.interested) {
      matches = false;
    }
    
    if (matches) {
      results.push({
        username: user.username,
        avatar: user.avatar,
        interest: user.interest,
        profile: profile,
        score: score
      });
    }
  }
  
  // Sort by score (highest first)
  results.sort((a, b) => b.score - a.score);
  return results;
}

function loadPartnerProfile() {
  let me = currentUser();
  let users = getUsers();
  let myProfile = users.find(u => u.username === me.username);
  
  if (!myProfile.partnerProfile) {
    document.getElementById('partnerProfileInfo').innerHTML = `
      <div class="card" style="width:90%;text-align:center;">
        <p>📋 Bạn chưa tạo hồ sơ tìm kiếm bạn đời. <br><button onclick="location.reload()" style="margin-top:10px;">🔄 Tạo Ngay</button></p>
      </div>
    `;
    return;
  }
  
  let p = myProfile.partnerProfile;
  let html = `
    <div class="card" style="width:100%;max-width:600px;">
      <h2>💕 Hồ Sơ Tìm Kiếm Bạn Đời Của Bạn</h2>
      
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:15px;margin:20px 0;">
        <img src="${p.facePhoto}" style="width:100%;border-radius:15px;object-fit:cover;height:250px;" alt="Ảnh mặt">
        <img src="${p.personalPhoto}" style="width:100%;border-radius:15px;object-fit:cover;height:250px;" alt="Ảnh cá nhân">
      </div>
      
      <div style="background:rgba(255,255,255,0.08);border-radius:15px;padding:20px;margin:15px 0;">
        <p><strong>👤 Tên Đầy Đủ:</strong> ${p.fullName}</p>
        <p><strong>🎂 Ngày Sinh:</strong> ${p.dateOfBirth} (${p.age} tuổi)</p>
        <p><strong>📍 Địa Điểm:</strong> ${p.location}</p>
        <p><strong>📏 Chiều Cao:</strong> ${p.heightRange}</p>
        <p><strong>💪 Thể Hình:</strong> ${p.bodyType}</p>
        <p><strong>💝 Tìm Kiếm:</strong> ${p.interested}</p>
        <p><strong>🎯 Sở Thích:</strong> ${p.hobbies.join(', ')}</p>
        <p><strong>💬 Giới Thiệu:</strong> ${p.bio}</p>
        <p style="font-size:12px;opacity:0.6;">⏰ Tạo: ${p.createdAt}</p>
      </div>
      
      <div style="display:flex;gap:10px;flex-direction:column;">
        <button onclick="location='findpartner.html'" style="width:calc(100%-16px);margin:0;background:linear-gradient(135deg,#667eea,#764ba2);">✏️ Chỉnh Sửa</button>
        <button onclick="deletePartnerProfile()" style="width:calc(100%-16px);margin:0;background:linear-gradient(135deg,#f093fb,#f5576c);">🗑️ Xóa Hồ Sơ</button>
      </div>
    </div>
  `;
  
  document.getElementById('partnerProfileInfo').innerHTML = html;
}

function displaySearchResults(results) {
  let me = currentUser();
  let html = '';
  
  if (results.length === 0) {
    html = '<div class="card" style="width:90%;text-align:center;"><p>😔 Không tìm thấy kết quả phù hợp. Thử thay đổi bộ lọc!</p></div>';
  } else {
    html = results.map((result, idx) => {
      let p = result.profile;
      return `
        <div class="partner-card" style="animation-delay:${idx * 0.1}s;">
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:15px;">
            <img src="${p.facePhoto}" style="width:100%;border-radius:12px;object-fit:cover;height:180px;" alt="Ảnh mặt">
            <img src="${p.personalPhoto}" style="width:100%;border-radius:12px;object-fit:cover;height:180px;" alt="Ảnh cá nhân">
          </div>
          
          <div style="margin-bottom:12px;">
            <h3 style="margin:5px 0;color:#ffb6c1;">${p.fullName}</h3>
            <p style="margin:3px 0;font-size:14px;opacity:0.8;">${p.age} tuổi • ${p.location}</p>
            <p style="margin:5px 0;font-size:12px;">🎯 ${p.hobbies.join(', ')}</p>
          </div>
          
          <div style="background:rgba(255,255,255,0.05);border-radius:10px;padding:10px;margin:10px 0;font-size:13px;">
            <p style="margin:3px 0;">📍 ${p.location}</p>
            <p style="margin:3px 0;">📏 ${p.heightRange} • 💪 ${p.bodyType}</p>
            <p style="margin:5px 0;line-height:1.4;">💬 ${p.bio}</p>
          </div>
          
          <div style="display:flex;gap:8px;margin-top:12px;flex-wrap:wrap;justify-content:center;">
            <button onclick="viewPartnerProfile('${result.username}')" style="padding:10px 15px;margin:0;font-size:12px;background:linear-gradient(135deg,#667eea,#764ba2);">👁️ Xem Hồ Sơ</button>
            <button onclick="sendRequest('${result.username}')" style="padding:10px 15px;margin:0;font-size:12px;background:linear-gradient(135deg,#FF6B9D,#FF8A80);">❤️ Gửi Yêu Cầu</button>
          </div>
        </div>
      `;
    }).join('');
  }
  
  let container = document.getElementById('searchResults');
  if (container) {
    container.innerHTML = html;
  }
}

function performSearch() {
  let filters = {
    minAge: document.getElementById('minAge') ? parseInt(document.getElementById('minAge').value) || null : null,
    maxAge: document.getElementById('maxAge') ? parseInt(document.getElementById('maxAge').value) || null : null,
    location: document.getElementById('filterLocation') ? document.getElementById('filterLocation').value : '',
    heightRange: document.getElementById('filterHeight') ? document.getElementById('filterHeight').value : '',
    bodyType: document.getElementById('filterBody') ? document.getElementById('filterBody').value : '',
    interested: document.getElementById('filterInterested') ? document.getElementById('filterInterested').value : '',
    hobbies: document.getElementById('filterHobbies') ? document.getElementById('filterHobbies').value.split(',').map(h => h.trim()).filter(h => h) : []
  };
  
  let results = searchPartners(filters);
  displaySearchResults(results);
}

function viewPartnerProfile(username) {
  localStorage.setItem('viewPartnerProfile', username);
  location = 'partnerprofileview.html';
}

function sendRequest(username) {
  let users = getUsers();
  let targetUser = users.find(u => u.username === username);
  let me = currentUser();
  
  if (!targetUser.likes) targetUser.likes = [];
  if (targetUser.likes.includes(me.username)) {
    alert('⚠️ Bạn đã gửi yêu cầu cho người này rồi!');
    return;
  }
  
  targetUser.likes.push(me.username);
  saveUsers(users);
  alert(`💌 Yêu cầu đã được gửi đến ${username}!`);
}

function sendPartnerRequest() {
  let username = localStorage.getItem('viewPartnerProfile');
  if (username) {
    sendRequest(username);
    document.getElementById('partnerActionBtn').disabled = true;
    document.getElementById('partnerActionBtn').textContent = '✅ Đã Gửi Yêu Cầu';
    document.getElementById('partnerActionBtn').style.opacity = '0.6';
  }
}

function loadViewPartnerProfile() {
  let username = localStorage.getItem('viewPartnerProfile');
  let users = getUsers();
  let targetUser = users.find(u => u.username === username);
  let me = currentUser();
  
  if (!targetUser || !targetUser.partnerProfile) {
    alert('❌ Hồ sơ không tồn tại!');
    location = 'searchpartner.html';
    return;
  }
  
  let p = targetUser.partnerProfile;
  let html = `
    <div class="card" style="width:100%;max-width:600px;">
      <h2>💕 ${p.fullName}</h2>
      <p style="font-size:14px;opacity:0.7;">${p.age} tuổi • ${p.location}</p>
      
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:15px;margin:20px 0;">
        <img src="${p.facePhoto}" style="width:100%;border-radius:15px;object-fit:cover;height:250px;" alt="Ảnh mặt">
        <img src="${p.personalPhoto}" style="width:100%;border-radius:15px;object-fit:cover;height:250px;" alt="Ảnh cá nhân">
      </div>
      
      <div style="background:rgba(255,255,255,0.08);border-radius:15px;padding:20px;margin:15px 0;">
        <p><strong>🎂 Ngày Sinh:</strong> ${p.dateOfBirth}</p>
        <p><strong>📍 Địa Điểm:</strong> ${p.location}</p>
        <p><strong>📏 Chiều Cao:</strong> ${p.heightRange}</p>
        <p><strong>💪 Thể Hình:</strong> ${p.bodyType}</p>
        <p><strong>💝 Tìm Kiếm:</strong> ${p.interested}</p>
        <p><strong>🎯 Sở Thích:</strong> ${p.hobbies.join(', ')}</p>
        <p><strong>💬 Giới Thiệu:</strong> ${p.bio}</p>
        <div style="display:flex;gap:8px;margin-top:15px;">
          <div style="background:rgba(255,182,193,0.3);border-radius:10px;padding:8px 12px;text-align:center;">
            <div style="font-size:12px;opacity:0.7;">👥 Tài Khoản</div>
            <div style="font-size:14px;font-weight:bold;">${targetUser.username}</div>
          </div>
          <div style="background:rgba(135,206,250,0.3);border-radius:10px;padding:8px 12px;text-align:center;">
            <div style="font-size:12px;opacity:0.7;">🎯 Sở Thích</div>
            <div style="font-size:14px;font-weight:bold;">${targetUser.interest}</div>
          </div>
        </div>
      </div>
      
      <div style="display:flex;gap:10px;flex-direction:column;">
        <button id="partnerActionBtn" onclick="sendPartnerRequest()" style="width:calc(100%-16px);margin:0;background:linear-gradient(135deg,#FF6B9D,#FF8A80);">❤️ Gửi Yêu Cầu</button>
        <button onclick="location='searchpartner.html'" style="width:calc(100%-16px);margin:0;background:linear-gradient(135deg,rgba(135,206,250,0.6),rgba(100,200,255,0.6));">← Quay Lại</button>
      </div>
    </div>
  `;
  
  let container = document.getElementById('partnerProfileContent');
  if (container) {
    container.innerHTML = html;
  }
  
  // Check if already sent request
  if (targetUser.likes && targetUser.likes.includes(me.username)) {
    document.getElementById('partnerActionBtn').disabled = true;
    document.getElementById('partnerActionBtn').textContent = '✅ Đã Gửi Yêu Cầu';
    document.getElementById('partnerActionBtn').style.opacity = '0.6';
  }
}
