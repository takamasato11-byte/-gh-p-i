
function register() {
  let u = user.value.trim();
  let p = pass.value.trim();
  let avatarDataUrlEl = document.getElementById('avatarDataUrl');
  let av = (avatarDataUrlEl && avatarDataUrlEl.value) ? avatarDataUrlEl.value.trim() : avatar.value.trim();
  let email = document.getElementById('email') ? document.getElementById('email').value.trim() : '';
  let interest = interests.value;
  let heightEl = document.getElementById('height');
  let height = heightEl ? heightEl.value.trim() : '';
  
  if (!u || !p) {
    alert("⚠️ Vui lòng điền tên đăng nhập và mật khẩu!");
    return;
  }
  if (!av) {
    alert("⚠️ Vui lòng thêm ảnh đại diện (dán URL hoặc chọn ảnh từ máy)!");
    return;
  }
  
  if (u.length < 3) {
    alert("⚠️ Tên đăng nhập phải có ít nhất 3 ký tự!");
    return;
  }
  
  if (p.length < 3) {
    alert("⚠️ Mật khẩu phải có ít nhất 3 ký tự!");
    return;
  }
  
  let users = getUsers();
  if (users.find(x => x.username === u)) {
    alert("❌ Tên đăng nhập đã tồn tại!");
    return;
  }
  
  users.push({
    username: u,
    password: p,
    avatar: av,
    email: email,
    interest: interest,
    height: height,
    likes: [],
    matches: [],
    friends: [],
    chat: {}
  });
  
  saveUsers(users);
  alert("✅ Tài khoản được tạo thành công! Chào mừng bạn đến cộng đồng ghép đôi!");
  location = "index.html";
}

function login() {
  let u = user.value.trim();
  let p = pass.value.trim();
  
  if (!u || !p) {
    alert("⚠️ Vui lòng nhập tên đăng nhập và mật khẩu!");
    return;
  }
  
  let userx = getUsers().find(x => x.username === u && x.password === p);
  if (!userx) {
    alert("❌ Tên đăng nhập hoặc mật khẩu không đúng!");
    return;
  }
  
  localStorage.setItem("currentUser", JSON.stringify(userx));
  location = "home.html";
}
