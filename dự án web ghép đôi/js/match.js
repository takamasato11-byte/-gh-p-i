
function loadRequests() {
  checkLogin();
  let users = getUsers();
  let me = currentUser();
  let myProfile = users.find(x => x.username === me.username);
  
  if (!myProfile.likes || myProfile.likes.length === 0) {
    requests.innerHTML = `
      <div style="text-align:center;padding:40px;color:rgba(255,255,255,0.6);">
        <p style="font-size:16px;">💌 Chưa có yêu cầu ghép đôi</p>
        <p style="font-size:13px;">Khám phá và gửi yêu cầu cho những người bạn thích!</p>
      </div>`;
    return;
  }
  
  myProfile.likes.forEach((requesterName, index) => {
    let requester = users.find(u => u.username === requesterName);
    
    if (requester) {
      requests.innerHTML += `
        <div class="card match-card" style="animation:slideInUp 0.6s ease-out backwards;animation-delay:${index * 0.15}s;">
          <img class="avatar" src="${requester.avatar}" alt="${requesterName}">
          <h3>${requesterName}</h3>
          <p style="color:#ffb6c1;margin:5px 0;">🎯 ${requester.interest}</p>
          <p style="color:rgba(255,255,255,0.7);font-size:12px;margin:10px 0;">💝 Họ muốn kết nối với bạn!</p>
          <div style="display:flex;gap:8px;margin:12px 0;">
            <button onclick="accept('${requesterName}')" style="flex:1;background:linear-gradient(135deg,#90ee90,#32cd32);margin:0;">✅ Chấp Nhận</button>
            <button onclick="decline('${requesterName}')" style="flex:1;background:linear-gradient(135deg,#ff6b9d,#ff1493);margin:0;">❌ Từ Chối</button>
          </div>
        </div>`;
    }
  });
}

function accept(username) {
  let users = getUsers();
  let me = currentUser();
  let myProfile = users.find(x => x.username === me.username);
  let theirProfile = users.find(x => x.username === username);
  
  if (!myProfile.matches) myProfile.matches = [];
  if (!theirProfile.matches) theirProfile.matches = [];
  if (!myProfile.chat) myProfile.chat = {};
  if (!theirProfile.chat) theirProfile.chat = {};
  
  // Create match
  myProfile.matches.push(username);
  theirProfile.matches.push(me.username);
  
  // Initialize chat
  myProfile.chat[username] = [];
  theirProfile.chat[me.username] = [];
  
  // Remove from likes
  myProfile.likes = myProfile.likes.filter(n => n !== username);
  
  saveUsers(users);
  localStorage.setItem("chatWith", username);
  alert(`💕 Bạn đã ghép với ${username}! Hãy bắt đầu trò chuyện!`);
  location = "chat.html";
}

function decline(username) {
  let users = getUsers();
  let me = currentUser();
  let myProfile = users.find(x => x.username === me.username);
  
  // Remove from likes
  myProfile.likes = myProfile.likes.filter(n => n !== username);
  saveUsers(users);
  
  alert(`Từ chối yêu cầu của ${username}`);
  location.reload();
}
