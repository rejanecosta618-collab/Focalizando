// === Página de Cadastro e Login ===
const regUser = document.getElementById('regUser');
const regPass = document.getElementById('regPass');
const logUser = document.getElementById('logUser');
const logPass = document.getElementById('logPass');
const registerBtn = document.getElementById('registerBtn');
const loginBtn = document.getElementById('loginBtn');
const goLogin = document.getElementById('goLogin');
const goRegister = document.getElementById('goRegister');
const registerBox = document.getElementById('registerBox');
const loginBox = document.getElementById('loginBox');

if (goLogin) goLogin.onclick = () => { registerBox.classList.add('hidden'); loginBox.classList.remove('hidden'); };
if (goRegister) goRegister.onclick = () => { loginBox.classList.add('hidden'); registerBox.classList.remove('hidden'); };

let users = JSON.parse(localStorage.getItem('users') || '{}');
registerBtn?.addEventListener('click', () => {
  const user = regUser.value.trim();
  const pass = regPass.value.trim();
  if (!user || !pass) return alert("Preencha os campos!");
  if (users[user]) return alert("Usuário já existe!");
  users[user] = { password: pass, bio: "", pic: "", posts: [], stories: [] };
  localStorage.setItem('users', JSON.stringify(users));
  alert("Conta criada! Faça login agora.");
  window.location.href = "index.html"; // volta pra login
});

loginBtn?.addEventListener('click', () => {
  const user = logUser.value.trim();
  const pass = logPass.value.trim();
  if (!users[user] || users[user].password !== pass) return alert("Credenciais inválidas!");
  localStorage.setItem('loggedUser', user);
  window.location.href = "app.html";
});

// === Página principal ===
const currentUser = localStorage.getItem('loggedUser');
if (window.location.pathname.includes('app.html')) {
  if (!currentUser) window.location.href = "index.html";
}

const feedBtn = document.getElementById('feedBtn');
const chatBtn = document.getElementById('chatBtn');
const profileBtn = document.getElementById('profileBtn');
const feed = document.getElementById('feed');
const chat = document.getElementById('chat');
const profile = document.getElementById('profile');
feedBtn?.addEventListener('click', () => toggle('feed'));
chatBtn?.addEventListener('click', () => toggle('chat'));
profileBtn?.addEventListener('click', () => toggle('profile'));
function toggle(area) {
  feed.classList.add('hidden');
  chat.classList.add('hidden');
  profile.classList.add('hidden');
  document.getElementById(area).classList.remove('hidden');
}

// === Perfil ===
const profilePic = document.getElementById('profilePic');
const changePic = document.getElementById('changePic');
const profileName = document.getElementById('profileName');
const profileBio = document.getElementById('profileBio');
const saveBio = document.getElementById('saveBio');
if (profileName) {
  profileName.textContent = '@' + currentUser;
  const u = users[currentUser];
  if (u.pic) profilePic.src = u.pic;
  profileBio.value = u.bio;
}
changePic?.addEventListener('change', e => {
  const file = e.target.files[0];
  const r = new FileReader();
  r.onload = ev => {
    users[currentUser].pic = ev.target.result;
    localStorage.setItem('users', JSON.stringify(users));
    profilePic.src = ev.target.result;
  };
  r.readAsDataURL(file);
});
saveBio?.addEventListener('click', () => {
  users[currentUser].bio = profileBio.value;
  localStorage.setItem('users', JSON.stringify(users));
  alert("Biografia atualizada!");
});

// === Feed (posts e stories) ===
const postBtn = document.getElementById('postBtn');
const postFile = document.getElementById('postFile');
const postCaption = document.getElementById('postCaption');
const postList = document.getElementById('postList');
postBtn?.addEventListener('click', () => {
  const file = postFile.files[0];
  if (!file) return alert("Selecione uma imagem!");
  const r = new FileReader();
  r.onload = e => {
    users[currentUser].posts.unshift({ src: e.target.result, caption: postCaption.value });
    localStorage.setItem('users', JSON.stringify(users));
    renderPosts();
  };
  r.readAsDataURL(file);
});
function renderPosts() {
  if (!postList) return;
  postList.innerHTML = "";
  Object.keys(users).forEach(u => {
    users[u].posts.forEach(p => {
      const div = document.createElement('div');
      div.innerHTML = `<b>@${u}</b><br><img src="${p.src}"><p>${p.caption}</p>`;
      postList.appendChild(div);
    });
  });
}
renderPosts();

// === Stories ===
const storyFile = document.getElementById('storyFile');
const postStory = document.getElementById('postStory');
const storyList = document.getElementById('storyList');
postStory?.addEventListener('click', () => {
  const f = storyFile.files[0];
  if (!f) return alert("Selecione algo!");
  const r = new FileReader();
  r.onload = e => {
    users[currentUser].stories.unshift({ src: e.target.result });
    localStorage.setItem('users', JSON.stringify(users));
    renderStories();
  };
  r.readAsDataURL(f);
});
function renderStories() {
  if (!storyList) return;
  storyList.innerHTML = "";
  Object.keys(users).forEach(u => {
    users[u].stories.forEach(s => {
      const img = document.createElement('img');
      img.src = s.src;
      storyList.appendChild(img);
    });
  });
}
renderStories();

// === Chat ===
let chats = JSON.parse(localStorage.getItem('chats') || '{}');
const chatUsers = document.querySelectorAll('.chat-item');
const chatMessages = document.getElementById('chatMessages');
const chatInput = document.getElementById('chatInput');
const chatSend = document.getElementById('chatSend');
let currentChat = null;
chatUsers.forEach(u => {
  u.onclick = () => {
    currentChat = u.textContent;
    document.getElementById('chatHeader').textContent = "Conversando com @" + currentChat;
    loadChat();
  };
});
chatSend?.addEventListener('click', sendMessage);
chatInput?.addEventListener('keypress', e => { if (e.key === "Enter") sendMessage(); });
function sendMessage() {
  const msg = chatInput.value.trim();
  if (!msg || !currentChat) return;
  if (!chats[currentChat]) chats[currentChat] = [];
  chats[currentChat].push({ from: currentUser, text: msg });
  localStorage.setItem('chats', JSON.stringify(chats));
  chatInput.value = "";
  loadChat();
  setTimeout(() => {
    chats[currentChat].push({ from: currentChat, text: "😂 vi sim!" });
    localStorage.setItem('chats', JSON.stringify(chats));
    loadChat();
  }, 1000);
}
function loadChat() {
  chatMessages.innerHTML = "";
  (chats[currentChat] || []).forEach(m => {
    const div = document.createElement('div');
    div.classList.add('msg', m.from === currentUser ? 'sent' : 'received');
    div.textContent = m.text;
    chatMessages.appendChild(div);
  });
  chatMessages.scrollTop = chatMessages.scrollHeight;
}

// === Pesquisa ===
document.getElementById('search')?.addEventListener('keyup', e => {
  const term = e.target.value.toLowerCase();
  document.querySelectorAll('.chat-item').forEach(u => {
    u.style.display = u.textContent.toLowerCase().includes(term) ? "block" : "none";
  });
});
