window.onload = function () {
  // Date dikhao
  const now = new Date();
  document.getElementById('dateText').textContent =
    now.toLocaleDateString('en-US', { weekday:'long', month:'long', day:'numeric' });

  loadTasks();
  updateStats();
};

function addTask() {
  const input = document.getElementById('taskInput');
  const text = input.value.trim();
  if (!text) { input.focus(); return; }
  createTaskItem(text, false);
  saveTasks();
  updateStats();
  input.value = '';
  input.focus();
}

function createTaskItem(text, completed) {
  const ul = document.getElementById('taskList');
  const li = document.createElement('li');
  if (completed) li.classList.add('completed');

  // Check button
  const checkBtn = document.createElement('button');
  checkBtn.classList.add('check-btn');
  checkBtn.innerHTML = completed ? '✓' : '';
  checkBtn.onclick = function () {
    li.classList.toggle('completed');
    checkBtn.innerHTML = li.classList.contains('completed') ? '✓' : '';
    saveTasks();
    updateStats();
    applyFilter();
  };

  // Task text
  const span = document.createElement('span');
  span.textContent = text;

  // Buttons
  const btnGroup = document.createElement('div');
  btnGroup.classList.add('btn-group');

  const editBtn = document.createElement('button');
  editBtn.innerHTML = '✏️';
  editBtn.classList.add('edit-btn');
  editBtn.title = 'Edit';
  editBtn.onclick = function () {
    const newText = prompt('Edit task:', span.textContent);
    if (newText && newText.trim()) {
      span.textContent = newText.trim();
      saveTasks();
    }
  };

  const deleteBtn = document.createElement('button');
  deleteBtn.innerHTML = '🗑️';
  deleteBtn.classList.add('delete-btn');
  deleteBtn.title = 'Delete';
  deleteBtn.onclick = function () {
    li.style.transform = 'translateX(30px)';
    li.style.opacity = '0';
    li.style.transition = 'all 0.3s';
    setTimeout(() => { li.remove(); saveTasks(); updateStats(); applyFilter(); }, 300);
  };

  btnGroup.appendChild(editBtn);
  btnGroup.appendChild(deleteBtn);
  li.appendChild(checkBtn);
  li.appendChild(span);
  li.appendChild(btnGroup);
  ul.appendChild(li);

  checkEmpty();
}

function updateStats() {
  const all  = document.querySelectorAll('#taskList li').length;
  const done = document.querySelectorAll('#taskList li.completed').length;
  document.getElementById('totalCount').textContent   = all;
  document.getElementById('doneCount').textContent    = done;
  document.getElementById('pendingCount').textContent = all - done;
}

let currentFilter = 'all';
function filterTasks(type, btn) {
  currentFilter = type;
  document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  applyFilter();
}
function applyFilter() {
  document.querySelectorAll('#taskList li').forEach(li => {
    const done = li.classList.contains('completed');
    if (currentFilter === 'all') li.style.display = 'flex';
    else if (currentFilter === 'completed') li.style.display = done ? 'flex' : 'none';
    else li.style.display = !done ? 'flex' : 'none';
  });
  checkEmpty();
}

function checkEmpty() {
  const visible = [...document.querySelectorAll('#taskList li')]
    .filter(li => li.style.display !== 'none').length;
  document.getElementById('emptyMsg').style.display = visible === 0 ? 'block' : 'none';
}

function saveTasks() {
  const tasks = [];
  document.querySelectorAll('#taskList li').forEach(li => {
    tasks.push({
      text: li.querySelector('span').textContent,
      completed: li.classList.contains('completed')
    });
  });
  localStorage.setItem('tasks', JSON.stringify(tasks));
}

function loadTasks() {
  const saved = localStorage.getItem('tasks');
  if (saved) JSON.parse(saved).forEach(t => createTaskItem(t.text, t.completed));
  checkEmpty();
}

// Enter key support
document.addEventListener('DOMContentLoaded', () => {
  document.getElementById('taskInput').addEventListener('keypress', e => {
    if (e.key === 'Enter') addTask();
  });
});