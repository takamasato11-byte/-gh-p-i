
function loadRank() {
  checkLogin();
  let users = getUsers();
  users.sort((a, b) => (b.matches ? b.matches.length : 0) - (a.matches ? a.matches.length : 0));
  
  let rankHTML = "";
  users.forEach((u, index) => {
    let matchCount = u.matches ? u.matches.length : 0;
    let medal = "";
    
    if (index === 0) medal = "🥇";
    else if (index === 1) medal = "🥈";
    else if (index === 2) medal = "🥉";
    else medal = `#${index + 1}`;
    
    rankHTML += `
      <div class="card match-card" style="text-align:center;animation:slideInUp 0.6s ease-out backwards;animation-delay:${index * 0.15}s;cursor:pointer;" onclick="viewProfile('${u.username}')">
        <div style="font-size:28px;margin:10px 0;animation:bounce 1s ease-in-out infinite;animation-delay:${index * 0.1}s;">${medal}</div>
        <img class="avatar" src="${u.avatar}" alt="${u.username}" style="width:100px;height:100px;">
        <h3>${u.username}</h3>
        <p style="color:#ffb6c1;font-size:18px;margin:8px 0;">💖 ${matchCount} Ghép Đôi</p>
        <p style="color:rgba(255,255,255,0.7);font-size:12px;margin:5px 0;">🎯 Danh Mục: ${u.interest}</p>
      </div>`;
  });
  
  rank.innerHTML = rankHTML;
}

function viewProfile(username) {
  localStorage.setItem('viewProfile', username);
  location = 'publicprofile.html';
}
