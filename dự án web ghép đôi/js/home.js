
function score(a, b) {
  return a.interest === b.interest ? 90 : 70;
}

function loadHome() {
  checkLogin();
  let me = currentUser();
  let users = getUsers();
  let box = suggestions;
  
  // Sort users by compatibility score
  let userScores = users
    .filter(u => u.username !== me.username)
    .map(u => ({
      user: u,
      score: score(me, u)
    }))
    .sort((a, b) => b.score - a.score);
  
  // Display top matches
  userScores.forEach(item => {
    let u = item.user;
    let p = item.score;
    let matchType = p === 90 ? "🔥 Match Hoàn Hảo!" : "💙 Match Tốt";
    
    box.innerHTML += `
      <div class="card match-card" style="cursor:pointer;animation:slideInUp 0.6s ease-out backwards;animation-delay:${userScores.indexOf(item) * 0.15}s;" onclick="viewProfile('${u.username}')">
        <img class="avatar" src="${u.avatar}" alt="${u.username}">
        <h3>${u.username}</h3>
        <p style="color:#fff;font-size:12px;margin:5px 0;">🎯 ${u.interest}</p>
        <div style="background:rgba(255,255,255,0.1);border-radius:10px;padding:8px;margin:8px 0;font-size:13px;">
          <span style="color:#ffb6c1;">💖 ${p}%</span> ${matchType}
        </div>
        <button onclick="event.stopPropagation();like('${u.username}')" style="width:100%;margin:8px 0;">❤️ Gửi Yêu Cầu</button>
      </div>`;
  });
  
  loadAds();
}

function like(name) {
  let users = getUsers();
  let me = currentUser();
  let targetUser = users.find(x => x.username === name);
  
  if (targetUser) {
    if (!targetUser.likes) targetUser.likes = [];
    if (!targetUser.likes.includes(me.username)) {
      targetUser.likes.push(me.username);
      saveUsers(users);
      alert("💌 Yêu cầu đã được gửi! Đang chờ phản hồi của họ...");
    } else {
      alert("Bạn đã gửi yêu cầu cho người này rồi!");
    }
  }
}

function viewProfile(username) {
  localStorage.setItem('viewProfile', username);
  location = 'publicprofile.html';
}

function loadAds() {
  let ads = JSON.parse(localStorage.getItem("ads")) || [];
  let adsContainer = document.getElementById("ads");
  
  if (ads.length === 0) {
    adsContainer.innerHTML = `
      <div style="text-align:center;padding:30px;color:rgba(255,255,255,0.6);font-size:14px;">
        Không có khuyến mãi nào vào lúc này
      </div>`;
    return;
  }
  
  ads.forEach((a, index) => {
    adsContainer.innerHTML += `
      <div class="card ad" style="position:relative;overflow:hidden;">
        <div style="position:relative;z-index:1;">
          <h3 style="margin:0 0 10px 0;">📢 ${a.title}</h3>
          <img src="${a.img}" style="width:100%;border-radius:15px;margin:10px 0;max-height:200px;object-fit:cover;" onerror="this.src='https://via.placeholder.com/300x200?text=${encodeURIComponent(a.title)}'">
          <p style="margin:10px 0 0 0;font-size:14px;">${a.desc}</p>
        </div>
      </div>`;
  });
}
