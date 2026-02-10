
function loadChat() {
  let users = getUsers();
  let me = currentUser();
  let chatWithName = localStorage.getItem("chatWith");
  
  if (!chatWithName) {
    chatBox.innerHTML = `<div style="text-align:center;padding:20px;color:rgba(255,255,255,0.6);">Chưa chọn người để nhắn tin</div>`;
    return;
  }
  
  let myProfile = users.find(x => x.username === me.username);
  
  // Update header with chat partner info
  let partner = users.find(u => u.username === chatWithName);
  if (partner) {
    let header = document.querySelector(".header");
    if (header) {
      header.innerHTML = `💬 Nhắn tin với <span style="color:#ffb6c1;">${chatWithName}</span> 💬`;
    }
  }
  
  chatBox.innerHTML = "";
  let messages = (myProfile.chat && myProfile.chat[chatWithName]) || [];
  
  messages.forEach((m, index) => {
    let isOwn = m.startsWith(me.username + ":");
    let msgText = m.split(": ").slice(1).join(": ");
    
    chatBox.innerHTML += `
      <div class="msg" style="text-align:${isOwn ? 'right' : 'left'};background:${isOwn ? 'rgba(255,105,180,0.3)' : 'rgba(135,206,250,0.2)'};border-left:${isOwn ? 'none' : '4px solid rgba(100,200,255,0.6)'};border-right:${isOwn ? '4px solid rgba(255,105,180,0.6)' : 'none'};animation:slideInUp 0.4s ease-out backwards;animation-delay:${index * 0.05}s;">
        <strong style="font-size:11px;opacity:0.7;">${isOwn ? '✽ Bạn' : '◆ ' + chatWithName.split('')[0]}</strong><br>
        ${msgText}
      </div>`;
  });
  
  // Scroll to bottom
  chatBox.scrollTop = chatBox.scrollHeight;
}

function sendMsg() {
  let users = getUsers();
  let me = currentUser();
  let chatWithName = localStorage.getItem("chatWith");
  let msgValue = msg.value.trim();
  
  if (!msgValue) {
    alert("Tin nhắn không thể để trống!");
    return;
  }
  
  let myProfile = users.find(x => x.username === me.username);
  let theirProfile = users.find(x => x.username === chatWithName);
  
  if (!myProfile || !theirProfile) {
    alert("Không tìm thấy người nhắn tin!");
    return;
  }
  
  if (!myProfile.chat) myProfile.chat = {};
  if (!theirProfile.chat) theirProfile.chat = {};
  if (!myProfile.chat[chatWithName]) myProfile.chat[chatWithName] = [];
  if (!theirProfile.chat[me.username]) theirProfile.chat[me.username] = [];
  
  let fullMessage = me.username + ": " + msgValue;
  myProfile.chat[chatWithName].push(fullMessage);
  theirProfile.chat[me.username].push(fullMessage);
  
  saveUsers(users);
  msg.value = "";
  loadChat();
}
