// Public Post System - Users can post personal information to attract visitors

function createPost(content, sticker) {
  let me = currentUser();
  let users = getUsers();
  let myProfile = users.find(u => u.username === me.username);
  
  if (!myProfile.posts) {
    myProfile.posts = [];
  }
  
  let post = {
    id: Date.now(),
    content: content,
    sticker: sticker,
    username: myProfile.username,
    avatar: myProfile.avatar,
    interest: myProfile.interest,
    timestamp: new Date().toLocaleString('vi-VN'),
    reactions: {},
    comments: []
  };
  
  myProfile.posts.unshift(post);
  saveUsers(users);
  
  alert('✅ Bài viết của bạn đã được đăng công khai!');
  loadPosts();
}

function deletePost(postId) {
  let me = currentUser();
  let users = getUsers();
  let myProfile = users.find(u => u.username === me.username);
  
  if (!confirm('🗑️ Bạn chắc chắn muốn xóa bài viết này?')) return;
  
  myProfile.posts = myProfile.posts.filter(p => p.id !== postId);
  saveUsers(users);
  loadPosts();
}

function addReaction(postId, sticker) {
  let me = currentUser();
  let users = getUsers();
  
  for (let user of users) {
    if (user.posts) {
      let post = user.posts.find(p => p.id === postId);
      if (post) {
        if (!post.reactions[sticker]) {
          post.reactions[sticker] = [];
        }
        
        if (post.reactions[sticker].includes(me.username)) {
          post.reactions[sticker] = post.reactions[sticker].filter(u => u !== me.username);
        } else {
          post.reactions[sticker].push(me.username);
        }
        
        saveUsers(users);
        loadPosts();
        return;
      }
    }
  }
}

function loadPosts() {
  let users = getUsers();
  let me = currentUser();
  let postsHtml = '';
  
  // Collect all posts from all users
  let allPosts = [];
  for (let user of users) {
    if (user.posts) {
      for (let post of user.posts) {
        allPosts.push({...post, authorUsername: user.username});
      }
    }
  }
  
  // Sort by timestamp (newest first)
  allPosts.sort((a, b) => b.id - a.id);
  
  if (allPosts.length === 0) {
    postsHtml = '<div class="card" style="width:90%;text-align:center;"><p>📝 Chưa có bài viết nào. Hãy là người đầu tiên chia sẻ!</p></div>';
  } else {
    postsHtml = allPosts.map((post, idx) => {
      let isMyPost = post.authorUsername === me.username;
      let reactionsHtml = '';
      
      const stickers = ['❤️', '😍', '🔥', '👏', '😂', '😮', '😢', '😡'];
      
      for (let sticker of stickers) {
        let count = post.reactions[sticker] ? post.reactions[sticker].length : 0;
        let isReacted = post.reactions[sticker] && post.reactions[sticker].includes(me.username);
        
        reactionsHtml += `
          <div class="sticker-reaction ${isReacted ? 'active' : ''}" 
               onclick="addReaction(${post.id}, '${sticker}')" 
               title="${count} người">
            ${sticker} <span style="font-size:12px;margin-left:2px;">${count > 0 ? count : ''}</span>
          </div>
        `;
      }
      
      return `
        <div class="post-card" style="animation-delay:${idx * 0.1}s;">
          <div class="post-header">
            <img src="${post.avatar}" class="post-avatar" alt="Avatar">
            <div>
              <div class="post-username">👤 ${post.username}</div>
              <div style="font-size:12px;opacity:0.7;">🎯 ${post.interest}</div>
            </div>
          </div>
          
          <div class="post-content">${post.content}</div>
          
          ${post.sticker ? `<div class="post-sticker">${post.sticker}</div>` : ''}
          
          <div style="font-size:12px;opacity:0.6;margin-top:8px;">
            ⏰ ${post.timestamp}
          </div>
          
          <div style="margin-top:12px;padding-top:10px;border-top:1px solid rgba(255,255,255,0.1);">
            <div class="post-actions" style="margin-bottom:10px;">
              ${reactionsHtml}
            </div>
            ${isMyPost ? `<button onclick="deletePost(${post.id})" style="padding:8px 12px;margin:5px;font-size:12px;background:linear-gradient(135deg,#FF6B5B,#FF8A80);">🗑️ Xóa Bài Viết</button>` : ''}
          </div>
        </div>
      `;
    }).join('');
  }
  
  let postsContainer = document.getElementById('postsContainer');
  if (postsContainer) {
    postsContainer.innerHTML = postsHtml;
  }
}

function showPostModal() {
  let stickers = ['❤️ Yêu', '😍 Dễ Thương', '🔥 Hot', '👏 Tuyệt Vời', '😂 Haha', '🎮 Game', '🎨 Sáng Tạo', '🌸 Xinh Đẹp'];
  
  let stickerHtml = stickers.map(s => {
    let emoji = s.split(' ')[0];
    let name = s.split(' ').slice(1).join(' ');
    return `<div class="sticker" onclick="selectPostSticker('${emoji}')" title="${name}" style="width:60px;height:60px;font-size:28px;">${emoji}</div>`;
  }).join('');
  
  let html = `
    <div style="position:fixed;top:0;left:0;width:100%;height:100%;background:rgba(0,0,0,0.6);display:flex;align-items:center;justify-content:center;z-index:1000;" onclick="if(event.target === this) closePostModal();">
      <div class="card" style="max-width:500px;max-height:80vh;overflow-y:auto;">
        <h2>📝 Tạo Bài Viết Công Khai</h2>
        
        <div style="margin:15px 0;">
          <label style="display:block;margin-bottom:8px;">💬 Nội Dung Bài Viết:</label>
          <textarea id="postContent" placeholder="Chia sẻ điều gì đó thú vị về bản thân..." 
            style="width:calc(100%-16px);padding:12px;border-radius:15px;border:2px solid rgba(255,255,255,0.3);background:rgba(255,255,255,0.1);color:white;font-size:14px;font-family:inherit;height:100px;resize:none;"></textarea>
        </div>
        
        <div style="margin:15px 0;">
          <label style="display:block;margin-bottom:8px;">✨ Chọn Sticker (Tùy Chọn):</label>
          <div class="sticker-container">
            ${stickerHtml}
          </div>
          <div id="selectedSticker" style="text-align:center;font-size:40px;margin:10px 0;min-height:50px;"></div>
        </div>
        
        <div style="display:flex;gap:10px;justify-content:center;">
          <button onclick="postContent()" style="background:linear-gradient(135deg,#4FACFE,#72DDF7);">✅ Đăng Bài</button>
          <button onclick="closePostModal()" style="background:linear-gradient(135deg,rgba(100,200,255,0.5),rgba(70,130,180,0.5));">❌ Hủy</button>
        </div>
      </div>
    </div>
  `;
  
  document.body.innerHTML += html;
}

function selectPostSticker(emoji) {
  localStorage.setItem('selectedPostSticker', emoji);
  document.getElementById('selectedSticker').textContent = emoji;
  document.querySelectorAll('.sticker-container .sticker').forEach(s => s.classList.remove('selected'));
  event.target.classList.add('selected');
}

function postContent() {
  let content = document.getElementById('postContent').value.trim();
  if (!content) {
    alert('⚠️ Vui lòng nhập nội dung bài viết!');
    return;
  }
  
  let sticker = localStorage.getItem('selectedPostSticker') || '';
  closePostModal();
  createPost(content, sticker);
}

function closePostModal() {
  let modal = document.querySelector('[style*="position:fixed"]');
  if (modal) modal.remove();
  localStorage.removeItem('selectedPostSticker');
}
