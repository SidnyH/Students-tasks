const API_URL = 'https://student-tasks-frontend-y37n.onrender.com';

// Elementos del DOM
let currentUser = null;
let allTasks = [];

// Inicializar dashboard
document.addEventListener('DOMContentLoaded', () => {
    checkAuthentication();
    loadUserInfo();
    loadTasks();
    setupEventListeners();
});

// Verificar autenticación
function checkAuthentication() {
    const user = localStorage.getItem('user');
    if (!user) {
        window.location.href = 'index.html';
        return;
    }
    currentUser = JSON.parse(user);
}

// Cargar información del usuario
function loadUserInfo() {
    document.getElementById('userName').textContent = `Hola, ${currentUser.name}`;
}

// Configurar event listeners
function setupEventListeners() {
    // Logout
    document.getElementById('logoutBtn').addEventListener('click', () => {
        localStorage.removeItem('user');
        window.location.href = 'index.html';
    });

    // Crear tarea
    document.getElementById('taskForm').addEventListener('submit', createTask);

    // Filtros
    document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            // Actualizar botones activos
            document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
            e.target.classList.add('active');
            
            // Filtrar tareas
            const filter = e.target.dataset.filter;
            filterTasks(filter);
        });
    });
}

// Cargar tareas del usuario
async function loadTasks() {
    try {
        const response = await fetch(`${API_URL}/tasks/${currentUser.id}`);
        const data = await response.json();

        if (response.ok) {
            allTasks = data.tasks;
            displayTasks(allTasks);
            updateStats();
        } else {
            showMessage('Error al cargar las tareas', 'error');
        }
    } catch (error) {
        showMessage('Error de conexión', 'error');
    }
}

// Mostrar tareas en la lista
function displayTasks(tasks) {
    const taskList = document.getElementById('taskList');
    
    if (tasks.length === 0) {
        taskList.innerHTML = '<div class="no-tasks">No hay tareas para mostrar</div>';
        return;
    }

    taskList.innerHTML = tasks.map(task => `
        <div class="task-item" data-task-id="${task.id}">
            <div class="task-header">
                <h3>${task.title}</h3>
                <span class="task-status status-${task.status}">
                    ${getStatusText(task.status)}
                </span>
            </div>
            ${task.description ? `<p class="task-description">${task.description}</p>` : ''}
            <div class="task-meta">
                <small>Creada: ${new Date(task.created_at).toLocaleDateString()}</small>
            </div>
            <div class="task-actions">
                ${getActionButtons(task.status)}
            </div>
        </div>
    `).join('');

    // Agregar event listeners a los botones de acción
    addActionListeners();
}

// Obtener texto del estado
function getStatusText(status) {
    const statusMap = {
        'pending': 'Pendiente',
        'in_progress': 'En Progreso',
        'done': 'Completada'
    };
    return statusMap[status] || status;
}

// Obtener botones de acción según el estado
function getActionButtons(status) {
    const buttons = {
        'pending': '<button class="btn-start" data-action="start">Comenzar</button>',
        'in_progress': '<button class="btn-complete" data-action="complete">Completar</button>',
        'done': '<button class="btn-reset" data-action="reset">Reiniciar</button>'
    };
    
    return buttons[status] || '';
}

// Agregar event listeners a los botones de acción
function addActionListeners() {
    document.querySelectorAll('.task-actions button').forEach(btn => {
        btn.addEventListener('click', async (e) => {
            const taskItem = e.target.closest('.task-item');
            const taskId = taskItem.dataset.taskId;
            const action = e.target.dataset.action;
            
            await updateTaskStatus(taskId, action);
        });
    });
}

// Actualizar estado de la tarea
async function updateTaskStatus(taskId, action) {
    const statusMap = {
        'start': 'in_progress',
        'complete': 'done',
        'reset': 'pending'
    };

    const newStatus = statusMap[action];

    try {
        const response = await fetch(`${API_URL}/tasks/${taskId}/status`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ status: newStatus })
        });

        const data = await response.json();

        if (response.ok) {
            showMessage('Tarea actualizada exitosamente');
            loadTasks(); // Recargar la lista
        } else {
            showMessage(data.error, 'error');
        }
    } catch (error) {
        showMessage('Error de conexión', 'error');
    }
}

// Crear nueva tarea
async function createTask(e) {
    e.preventDefault();
    
    const title = document.getElementById('taskTitle').value;
    const description = document.getElementById('taskDescription').value;

    const taskData = {
        user_id: currentUser.id,
        title: title,
        description: description
    };

    try {
        const response = await fetch(`${API_URL}/tasks`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(taskData)
        });

        const data = await response.json();

        if (response.ok) {
            showMessage('Tarea creada exitosamente');
            document.getElementById('taskForm').reset();
            loadTasks(); // Recargar la lista
        } else {
            showMessage(data.error, 'error');
        }
    } catch (error) {
        showMessage('Error de conexión', 'error');
    }
}

// Filtrar tareas
function filterTasks(filter) {
    let filteredTasks = allTasks;
    
    if (filter !== 'all') {
        filteredTasks = allTasks.filter(task => task.status === filter);
    }
    
    displayTasks(filteredTasks);
}

// Actualizar estadísticas
function updateStats() {
    const total = allTasks.length;
    const pending = allTasks.filter(task => task.status === 'pending').length;
    const inProgress = allTasks.filter(task => task.status === 'in_progress').length;
    const done = allTasks.filter(task => task.status === 'done').length;
    
    document.getElementById('taskStats').textContent = 
        `Total: ${total} | Pendientes: ${pending} | En progreso: ${inProgress} | Completadas: ${done}`;
}

// Función para mostrar mensajes
function showMessage(message, type = 'success') {
    // Crear elemento de mensaje si no existe
    let messageDiv = document.getElementById('globalMessage');
    if (!messageDiv) {
        messageDiv = document.createElement('div');
        messageDiv.id = 'globalMessage';
        messageDiv.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            padding: 15px 20px;
            border-radius: 5px;
            color: white;
            z-index: 1000;
            max-width: 300px;
        `;
        document.body.appendChild(messageDiv);
    }
    
    messageDiv.textContent = message;
    messageDiv.style.backgroundColor = type === 'success' ? '#27ae60' : '#e74c3c';
    
    setTimeout(() => {
        messageDiv.style.display = 'none';
    }, 4000);
    
    messageDiv.style.display = 'block';
}