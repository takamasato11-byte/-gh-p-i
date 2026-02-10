function loadFriends() {
  checkLogin();
  let me = currentUser();
  let users = getUsers();
  let myProfile = users.find(u => u.username === me.username);
  
  if (!myProfile.friends) myProfile.friends = [];
  
  let friendsList = document.getElementById('friendsList');
  
  if (myProfile.friends.length === 0) {
    friendsList.innerHTML = `
      <div style="text-align:center;padding:40px;color:rgba(255,255,255,0.6);">
        <p style="font-size:16px;">🥺 Bạn chưa có bạn bè nào</p>
        <p style="font-size:13px;">Thêm những người bạn thích và bắt đầu trò chuyện!</p>
      </div>`;
    return;
  }
  
  friendsList.innerHTML = '';
  myProfile.friends.forEach(friendName => {
    let friend = users.find(u => u.username === friendName);
    
    if (friend) {
      friendsList.innerHTML += `
        <div class="card match-card" style="text-align:center;animation:slideIn 0.5s ease-out;cursor:pointer;" onclick="viewProfile('${friendName}')">
          <img class="avatar" src="${friend.avatar}" alt="${friendName}">
          <h3>${friendName}</h3>
          <p style="color:#ffb6c1;margin:5px 0;">🎯 ${friend.interest}</p>
          <div style="display:flex;gap:8px;margin:12px 0;">
            <button onclick="event.stopPropagation();chatWithFriend('${friendName}')" style="flex:1;background:linear-gradient(135deg,rgba(135,206,250,0.6),rgba(100,200,255,0.6));margin:0;">💬 Nhắn Tin</button>
            <button onclick="event.stopPropagation();removeFriend('${friendName}')" style="flex:1;background:linear-gradient(135deg,#ff6b9d,#ff1493);margin:0;">❌ Xóa</button>
          </div>
        </div>`;
    }
  });
}

// Send friend request
function sendFriendRequest() {
  let friendName = document.getElementById('friendName').value.trim();
  
  if (!friendName) {
    alert("⚠️ Vui lòng nhập tên người dùng!");
    return;
  }
  
  let users = getUsers();
  let me = currentUser();
  let myProfile = users.find(u => u.username === me.username);
  let friend = users.find(u => u.username === friendName);
  
  if (!friend) {
    alert("❌ Không tìm thấy người dùng này!");
    return;
  }
  
  if (friendName === me.username) {
    alert("❌ Không thể thêm chính mình!");
    return;
  }
  
  if (!myProfile.friends) myProfile.friends = [];
  if (!myProfile.sentFriendRequests) myProfile.sentFriendRequests = [];
  if (!friend.friendRequests) friend.friendRequests = [];
  
  // Check if already friends
  if (myProfile.friends.includes(friendName)) {
    alert("❌ Bạn đã là bạn bè với người này rồi!");
    return;
  }
  
  // Check if request already sent
  if (myProfile.sentFriendRequests.includes(friendName)) {
    alert("⚠️ Bạn đã gửi lời mời kết bạn cho người này rồi!");
    return;
  }
  
  // Check if they already sent us a request
  if (friend.friendRequests && friend.friendRequests.includes(me.username)) {
    // Auto-accept since they already requested us
    acceptFriendRequestInternal(friendName);
    return;
  }
  
  // Send friend request
  friend.friendRequests.push(me.username);
  myProfile.sentFriendRequests.push(friendName);
  
  // Add notification for the recipient
  addNotification('friend_request', `${me.username} muốn kết bạn với bạn!`, me.username);
  
  saveUsers(users);
  
  document.getElementById('friendName').value = '';
  alert(`✅ Đã gửi lời mời kết bạn đến ${friendName}!`);
  loadFriends();
}

// Cancel sent friend request
function cancelFriendRequest(friendName) {
  if (!confirm(`Bạn có chắc muốn hủy lời mời kết bạn với ${friendName}?`)) {
    return;
  }
  
  let users = getUsers();
  let me = currentUser();
  let myProfile = users.find(u => u.username === me.username);
  let friend = users.find(u => u.username === friendName);
  
  if (myProfile.sentFriendRequests) {
    myProfile.sentFriendRequests = myProfile.sentFriendRequests.filter(n => n !== friendName);
  }
  
  if (friend && friend.friendRequests) {
    friend.friendRequests = friend.friendRequests.filter(n => n !== me.username);
  }
  
  saveUsers(users);
  alert(`✅ Đã hủy lời mời kết bạn với ${friendName}!`);
  loadFriends();
}

// Accept friend request (from requests page)
function acceptFriendRequest(requesterName) {
  let users = getUsers();
  let me = currentUser();
  let myProfile = users.find(u => u.username === me.username);
  let requester = users.find(u => u.username === requesterName);
  
  if (!myProfile.friends) myProfile.friends = [];
  if (!requester.friends) requester.friends = [];
  if (!myProfile.chat) myProfile.chat = {};
  if (!requester.chat) requester.chat = {};
  
  // Add each other to friends list
  if (!myProfile.friends.includes(requesterName)) {
    myProfile.friends.push(requesterName);
  }
  if (!requester.friends.includes(me.username)) {
    requester.friends.push(me.username);
  }
  
  // Initialize chat
  if (!myProfile.chat[requesterName]) {
    myProfile.chat[requesterName] = [];
  }
  if (!requester.chat[me.username]) {
    requester.chat[me.username] = [];
  }
  
  // Remove from friend requests
  if (myProfile.friendRequests) {
    myProfile.friendRequests = myProfile.friendRequests.filter(n => n !== requesterName);
  }
  
  // Remove from their sent requests
  if (requester.sentFriendRequests) {
    requester.sentFriendRequests = requester.sentFriendRequests.filter(n => n !== me.username);
  }
  
  // Add notification for the requester
  addNotification('friend_accepted', `${me.username} đã chấp nhận lời mời kết bạn!`, me.username);
  
  saveUsers(users);
  alert(`💕 ${requesterName} đã trở thành bạn bè của bạn!`);
  location.reload();
}

// Internal function to accept friend request (when someone we requested also requested us)
function acceptFriendRequestInternal(requesterName) {
  let users = getUsers();
  let me = currentUser();
  let myProfile = users.find(u => u.username === me.username);
  let requester = users.find(u => u.username === requesterName);
  
  if (!myProfile.friends) myProfile.friends = [];
  if (!requester.friends) requester.friends = [];
  if (!myProfile.chat) myProfile.chat = {};
  if (!requester.chat) requester.chat = {};
  
  // Add each other to friends list
  if (!myProfile.friends.includes(requesterName)) {
    myProfile.friends.push(requesterName);
  }
  if (!requester.friends.includes(me.username)) {
    requester.friends.push(me.username);
  }
  
  // Initialize chat
  if (!myProfile.chat[requesterName]) {
    myProfile.chat[requesterName] = [];
  }
  if (!requester.chat[me.username]) {
    requester.chat[me.username] = [];
  }
  
  // Remove from friend requests
  if (myProfile.friendRequests) {
    myProfile.friendRequests = myProfile.friendRequests.filter(n => n !== requesterName);
  }
  
  // Remove from sent requests
  if (myProfile.sentFriendRequests) {
    myProfile.sentFriendRequests = myProfile.sentFriendRequests.filter(n => n !== requesterName);
  }
  
  // Remove from their sent requests
  if (requester.sentFriendRequests) {
    requester.sentFriendRequests = requester.sentFriendRequests.filter(n => n !== me.username);
  }
  
  saveUsers(users);
  alert(`💕 ${requesterName} đã trở thành bạn bè của bạn!`);
  loadFriends();
}

// Decline friend request
function declineFriendRequest(requesterName) {
  if (!confirm(`Từ chối lời mời kết bạn từ ${requesterName}?`)) {
    return;
  }
  
  let users = getUsers();
  let me = currentUser();
  let myProfile = users.find(u => u.username === me.username);
  
  // Remove from friend requests
  if (myProfile.friendRequests) {
    myProfile.friendRequests = myProfile.friendRequests.filter(n => n !== requesterName);
  }
  
  saveUsers(users);
  alert(`Đã từ chối lời mời kết bạn từ ${requesterName}`);
  location.reload();
}

// Load sent friend requests
function loadSentRequests() {
  let me = currentUser();
  let users = getUsers();
  let myProfile = users.find(u => u.username === me.username);
  
  if (!myProfile.sentFriendRequests) myProfile.sentFriendRequests = [];
  
  let sentList = document.getElementById('sentRequestsList');
  
  if (myProfile.sentFriendRequests.length === 0) {
    sentList.innerHTML = `
      <div style="text-align:center;padding:20px;color:rgba(255,255,255,0.6);font-size:13px;">
        <p>📤 Chưa gửi lời mời nào</p>
      </div>`;
    return;
  }
  
  sentList.innerHTML = '';
  myProfile.sentFriendRequests.forEach(friendName => {
    let friend = users.find(u => u.username === friendName);
    
    if (friend) {
      sentList.innerHTML += `
        <div class="card match-card" style="animation:slideIn 0.5s ease-out;">
          <img class="avatar" src="${friend.avatar}" alt="${friendName}" style="width:50px;height:50px;">
          <h4 style="margin:10px 0;">${friendName}</h4>
          <p style="color:#ffb6c1;margin:5px 0;font-size:12px;">🎯 ${friend.interest}</p>
          <p style="color:rgba(255,255,255,0.6);font-size:11px;margin:5px 0;">⏳ Chờ phản hồi...</p>
          <button onclick="cancelFriendRequest('${friendName}')" style="background:linear-gradient(135deg,#ff6b9d,#ff1493);padding:8px 20px;margin-top:8px;">🚫 Hủy</button>
        </div>`;
    }
  });
}

function removeFriend(friendName) {
  if (!confirm(`Bạn có chắc muốn xóa ${friendName} khỏi bạn bè?`)) {
    return;
  }
  
  let users = getUsers();
  let me = currentUser();
  let myProfile = users.find(u => u.username === me.username);
  let friend = users.find(u => u.username === friendName);
  
  if (myProfile.friends) {
    myProfile.friends = myProfile.friends.filter(f => f !== friendName);
  }
  
  if (friend && friend.friends) {
    friend.friends = friend.friends.filter(f => f !== me.username);
  }
  
  saveUsers(users);
  alert(`✅ ${friendName} đã được xóa khỏi danh sách bạn bè!`);
  loadFriends();
}

function chatWithFriend(friendName) {
  localStorage.setItem('chatWith', friendName);
  location = 'chat.html';
}

function viewProfile(username) {
  localStorage.setItem('viewProfile', username);
  location = 'publicprofile.html';
}
