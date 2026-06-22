// ==========================================
// CENTRAL STATE MANAGEMENT & AUTH TRACKING
// ==========================================
let currentUserEmail = localStorage.getItem('diary_user_session') || null;
let todos = JSON.parse(localStorage.getItem('diary_todos')) || [];
let currentFilter = 'all';

// Component Identifiers Cache Routing Mapping
const introScreen = document.getElementById('intro-screen');
const loginScreen = document.getElementById('login-screen');
const dashboardScreen = document.getElementById('dashboard-screen');

const introStartBtn = document.getElementById('intro-start-btn');
const authForm = document.getElementById('auth-form');
const userEmailInput = document.getElementById('user-email');
const displayUserIdentity = document.getElementById('display-user-identity');
const logoutBtn = document.getElementById('logout-btn');

const todoForm = document.getElementById('todo-form');
const todoInput = document.getElementById('todo-input');
const todoDate = document.getElementById('todo-date');
const todoList = document.getElementById('todo-list');
const taskCounter = document.getElementById('task-counter');
const tabLinks = document.querySelectorAll('.tab-link');
const taskModal = document.getElementById('task-modal');
const openModalBtn = document.getElementById('open-modal-btn');
const closeModalBtn = document.getElementById('close-modal-btn');
const cancelModalBtn = document.getElementById('cancel-modal-btn');

function saveState() {
  localStorage.setItem('diary_todos', JSON.stringify(todos));
}

// ==========================================
// ROUTER MANAGEMENT VIEW SHIFTER CONTROLLER
// ==========================================
function routeWorkspaceNavigation() {
  introScreen.classList.add('hidden');
  loginScreen.classList.add('hidden');
  dashboardScreen.classList.add('hidden');

  if (currentUserEmail) {
    dashboardScreen.classList.remove('hidden');
    displayUserIdentity.textContent = currentUserEmail.split('@')[0];
    render();
  } else {
    introScreen.classList.remove('hidden');
  }
}

// Interactive Access Stream Listener Assignments
introStartBtn.addEventListener('click', () => {
  introScreen.classList.add('hidden');
  loginScreen.classList.remove('hidden');
});

authForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const email = userEmailInput.value.trim();
  if (email) {
    currentUserEmail = email;
    localStorage.setItem('diary_user_session', email);
    userEmailInput.value = '';
    routeWorkspaceNavigation();
  }
});

logoutBtn.addEventListener('click', () => {
  currentUserEmail = null;
  localStorage.removeItem('diary_user_session');
  routeWorkspaceNavigation();
});

// ==========================================
// MODAL DRAWER FRAME UTILITIES
// ==========================================
function toggleModal() {
  taskModal.classList.toggle('hidden');
  if(!taskModal.classList.contains('hidden')) {
    todoDate.value = new Date().toISOString().split('T')[0];
    todoInput.focus();
  }
}

openModalBtn.addEventListener('click', toggleModal);
closeModalBtn.addEventListener('click', toggleModal);
cancelModalBtn.addEventListener('click', toggleModal);
taskModal.addEventListener('click', (e) => { if (e.target === taskModal) toggleModal(); });

// ==========================================
// DATA MUTATION OPERATIONS MATRIX (CRUD)
// ==========================================
function addTodo(text, dateString) {
  const options = { month: 'short', day: 'numeric', year: 'numeric' };
  const formattedDate = new Date(dateString).toLocaleDateString('en-US', options);

  const newTodo = {
    id: Date.now().toString(),
    user: currentUserEmail,
    text: text.trim(),
    deadline: formattedDate,
    completed: false
  };

  todos.push(newTodo);
  saveState();
  render();
}

function toggleTodoStatus(id) {
  todos = todos.map(todo => todo.id === id ? { ...todo, completed: !todo.completed } : todo);
  saveState();
  render();
}

function editTodoText(id) {
  const target = todos.find(todo => todo.id === id);
  if (!target) return;
  const update = prompt('Edit existing database log row entry statement:', target.text);
  if (update !== null && update.trim()) {
    todos = todos.map(todo => todo.id === id ? { ...todo, text: update.trim() } : todo);
    saveState();
    render();
  }
}

function deleteTodoItem(id) {
  todos = todos.filter(todo => todo.id !== id);
  saveState();
  render();
}

// ==========================================
// WORKSPACE COMPONENT DATAGRID RENDER ENGINE
// ==========================================
function render() {
  todoList.innerHTML = '';

  const userOwnedTasks = todos.filter(t => t.user === currentUserEmail);
  const activeCount = userOwnedTasks.filter(t => !t.completed).length;
  taskCounter.textContent = `${activeCount} log item${activeCount === 1 ? '' : 's'} remaining`;

  const filteredTodos = userOwnedTasks.filter(todo => {
    if (currentFilter === 'active') return !todo.completed;
    if (currentFilter === 'completed') return todo.completed;
    return true;
  });

  if (filteredTodos.length === 0) {
    todoList.innerHTML = `<div class="empty-state-row"><p>No diary records exist matching this workspace viewport frame selector.</p></div>`;
    return;
  }

  filteredTodos.forEach(todo => {
    const li = document.createElement('li');
    li.className = `table-row-item ${todo.completed ? 'row-completed' : ''}`;
    li.dataset.id = todo.id;

    li.innerHTML = `
      <div class="grid-cell status-col">
        <label class="saas-checkbox">
          <input type="checkbox" class="toggle-check" ${todo.completed ? 'checked' : ''}>
          <span class="custom-indicator"></span>
        </label>
      </div>
      <div class="grid-cell name-col">
        <span class="task-title-text">${todo.text}</span>
      </div>
      <div class="grid-cell deadline-col">
        <span class="deadline-badge">${todo.deadline}</span>
      </div>
      <div class="grid-cell actions-col">
        <div class="actions-wrapper-row">
          <button class="row-action-btn edit-btn">Modify</button>
          <button class="row-action-btn delete-btn">Erase</button>
        </div>
      </div>
    `;
    todoList.appendChild(li);
  });
}

// ==========================================
// EVENT DELEGATION DOM CONTROLLER ROUTERS
// ==========================================
todoForm.addEventListener('submit', (e) => {
  e.preventDefault();
  if (todoInput.value.trim() && todoDate.value) {
    addTodo(todoInput.value, todoDate.value);
    todoInput.value = '';
    toggleModal();
  }
});

todoList.addEventListener('click', (e) => {
  const target = e.target;
  const itemWrapper = target.closest('.table-row-item');
  if (!itemWrapper) return;
  const id = itemWrapper.dataset.id;

  if (target.classList.contains('toggle-check')) toggleTodoStatus(id);
  else if (target.classList.contains('delete-btn')) deleteTodoItem(id);
  else if (target.classList.contains('edit-btn')) editTodoText(id);
});

document.querySelector('.saas-tabs-bar').addEventListener('click', (e) => {
  if (e.target.classList.contains('tab-link')) {
    tabLinks.forEach(b => b.classList.remove('active'));
    e.target.classList.add('active');
    currentFilter = e.target.dataset.filter;
    render();
  }
});

routeWorkspaceNavigation();