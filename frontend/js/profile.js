// профиль: данные игрока, редактирование и комнаты
const myProfileCard = document.querySelector('#my-profile-card');
const editModal = document.querySelector('#edit-profile-modal');
const editForm = document.querySelector('#edit-form');
const editNameInput = document.querySelector('#edit-name');
const editPassInput = document.querySelector('#edit-password');
const editError = document.querySelector('#edit-error');
const modalClose = document.querySelector('#modal-close');
const createRoomBtn = document.querySelector('#create-room-btn');
const joinRoomBtn = document.querySelector('#join-room-btn');
const logoutBtn = document.querySelector('#logout-btn');

let myPlayerData = null;

async function loadCurrentUser() {
  try {
    const res = await fetch('/users/me', { credentials: 'include' });
    if (!res.ok) throw new Error('Не авторизован');
    return await res.json();
  } catch (error) {
    // если не авторизован — уходим на вход
    window.location.href = 'index.html';
    throw error;
  }
}

function openEditModal() {
  if (!myPlayerData) return;
  editNameInput.value = myPlayerData.username || '';
  editPassInput.value = '';
  editError.hidden = true;
  editModal.hidden = false;
  document.body.style.overflow = 'hidden';
  editNameInput.focus();
}

function closeEditModal() {
  editModal.hidden = true;
  document.body.style.overflow = '';
}

async function loadMyProfile() {
  myPlayerData = await loadCurrentUser();
  myProfileCard.replaceChildren();

  const nameEl = document.createElement('h3');
  nameEl.className = 'profile-name';
  nameEl.textContent = myPlayerData.username || myPlayerData.email;
  nameEl.title = 'Нажмите, чтобы изменить профиль';
  nameEl.setAttribute('role', 'button');
  nameEl.setAttribute('tabindex', '0');
  nameEl.setAttribute('aria-haspopup', 'dialog');
  nameEl.addEventListener('click', openEditModal);
  nameEl.addEventListener('keydown', (event) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      openEditModal();
    }
  });

  const list = document.createElement('ul');
  list.className = 'card-props';

  const idLi = document.createElement('li');
  idLi.textContent = `ID: ${myPlayerData.id}`;
  list.append(idLi);

  if (myPlayerData.email) {
    const emailLi = document.createElement('li');
    emailLi.textContent = `Email: ${myPlayerData.email}`;
    list.append(emailLi);
  }

  if (myPlayerData.wins !== undefined) {
    const winsLi = document.createElement('li');
    winsLi.textContent = `Побед: ${myPlayerData.wins}`;
    list.append(winsLi);
  }

  myProfileCard.append(nameEl, list);
}

function showEditError(message) {
  editError.textContent = message;
  editError.hidden = false;
}

editForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  if (!myPlayerData) return;

  const newName = editNameInput.value.trim();
  const newPass = editPassInput.value;
  const updateData = {};

  if (newName) updateData.username = newName;
  if (newPass) updateData.password = newPass;

  try {
    const res = await fetch('/users/me', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify(updateData)
    });

    if (!res.ok) throw new Error('Не удалось обновить профиль');
    closeEditModal();
    await loadMyProfile();
  } catch (error) {
    showEditError(error.message);
  }
});

modalClose.addEventListener('click', closeEditModal);
editModal.addEventListener('click', (event) => {
  if (event.target === editModal) closeEditModal();
});
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && !editModal.hidden) closeEditModal();
});

createRoomBtn.addEventListener('click', async () => {
  if (!myPlayerData) return;
  try {
    const res = await fetch('/game/rooms', { method: 'POST', credentials: 'include' });
    if (!res.ok) throw new Error('Не удалось создать комнату');
    const room = await res.json();
    window.location.href = `game.html?room=${room.room_id}`;
  } catch (error) {
    alert(`Ошибка: ${error.message}`);
  }
});

joinRoomBtn.addEventListener('click', async () => {
  if (!myPlayerData) return;
  const roomId = prompt('Введите код комнаты:');
  if (!roomId) return;

  try {
    const res = await fetch(`/game/rooms/${roomId}/join`, { method: 'POST', credentials: 'include' });
    if (!res.ok) throw new Error('Комната не найдена');
    window.location.href = `game.html?room=${roomId}`;
  } catch (error) {
    alert(`Ошибка: ${error.message}`);
  }
});

logoutBtn.addEventListener('click', async (e) => {
  e.preventDefault();
  try {
    await fetch('/auth/jwt/logout', { method: 'POST', credentials: 'include' });
    window.location.href = 'index.html';
  } catch (err) {
    window.location.href = 'index.html';
  }
});

loadMyProfile().catch(() => {});
