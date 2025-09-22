// Todo List App - Main JavaScript File

class TodoApp {
    constructor() {
        this.tasks = this.loadTasks();
        this.taskIdCounter = this.getNextId();
        this.initializeApp();
    }

    // Initialize the application
    initializeApp() {
        this.bindEventListeners();
        this.renderTasks();
        this.updateTaskCount();
    }

    // Bind event listeners
    bindEventListeners() {
        const taskForm = document.getElementById('taskForm');
        taskForm.addEventListener('submit', (e) => this.handleAddTask(e));
    }

    // Handle adding a new task
    handleAddTask(event) {
        event.preventDefault();
        
        const titleInput = document.getElementById('taskTitle');
        const descriptionInput = document.getElementById('taskDescription');
        
        const title = titleInput.value.trim();
        const description = descriptionInput.value.trim();
        
        if (!title) {
            alert('Please enter a task title!');
            return;
        }
        
        const newTask = {
            id: this.taskIdCounter++,
            title: title,
            description: description,
            completed: false,
            createdAt: new Date().toISOString()
        };
        
        this.tasks.unshift(newTask); // Add to beginning of array
        this.saveTasks();
        this.renderTasks();
        this.updateTaskCount();
        
        // Clear form
        titleInput.value = '';
        descriptionInput.value = '';
        titleInput.focus();
    }

    // Handle toggling task completion status
    toggleTaskCompletion(taskId) {
        const task = this.tasks.find(t => t.id === taskId);
        if (task) {
            task.completed = !task.completed;
            this.saveTasks();
            this.renderTasks();
            this.updateTaskCount();
        }
    }

    // Handle deleting a task
    deleteTask(taskId) {
        if (confirm('Are you sure you want to delete this task?')) {
            this.tasks = this.tasks.filter(t => t.id !== taskId);
            this.saveTasks();
            this.renderTasks();
            this.updateTaskCount();
        }
    }

    // Render all tasks to the DOM
    renderTasks() {
        const tasksList = document.getElementById('tasksList');
        const emptyState = document.getElementById('emptyState');
        
        if (this.tasks.length === 0) {
            tasksList.style.display = 'none';
            emptyState.style.display = 'block';
            return;
        }
        
        tasksList.style.display = 'block';
        emptyState.style.display = 'none';
        
        tasksList.innerHTML = this.tasks.map(task => this.createTaskHTML(task)).join('');
        
        // Bind event listeners for the newly rendered tasks
        this.bindTaskEventListeners();
    }

    // Create HTML for a single task
    createTaskHTML(task) {
        const formattedDate = new Date(task.createdAt).toLocaleDateString();
        
        return `
            <div class="task-item ${task.completed ? 'completed' : ''}" data-task-id="${task.id}">
                <input 
                    type="checkbox" 
                    class="task-checkbox" 
                    ${task.completed ? 'checked' : ''}
                    data-task-id="${task.id}"
                >
                <div class="task-content">
                    <div class="task-title">${this.escapeHtml(task.title)}</div>
                    ${task.description ? `<div class="task-description-text">${this.escapeHtml(task.description)}</div>` : ''}
                    <div class="task-meta">
                        <small style="color: #999; font-size: 12px;">Created: ${formattedDate}</small>
                    </div>
                </div>
                <div class="task-actions">
                    <button class="delete-btn" data-task-id="${task.id}">
                        🗑️ Delete
                    </button>
                </div>
            </div>
        `;
    }

    // Bind event listeners for task-specific actions
    bindTaskEventListeners() {
        // Checkbox event listeners
        const checkboxes = document.querySelectorAll('.task-checkbox');
        checkboxes.forEach(checkbox => {
            checkbox.addEventListener('change', (e) => {
                const taskId = parseInt(e.target.getAttribute('data-task-id'));
                this.toggleTaskCompletion(taskId);
            });
        });
        
        // Delete button event listeners
        const deleteButtons = document.querySelectorAll('.delete-btn');
        deleteButtons.forEach(button => {
            button.addEventListener('click', (e) => {
                const taskId = parseInt(e.target.getAttribute('data-task-id'));
                this.deleteTask(taskId);
            });
        });
    }

    // Update task count display
    updateTaskCount() {
        const taskCount = document.getElementById('taskCount');
        const total = this.tasks.length;
        const completed = this.tasks.filter(task => task.completed).length;
        const pending = total - completed;
        
        if (total === 0) {
            taskCount.textContent = '0 tasks';
        } else if (total === 1) {
            taskCount.textContent = '1 task';
        } else {
            taskCount.textContent = `${total} tasks`;
        }
        
        // Add completion info if there are tasks
        if (total > 0) {
            taskCount.textContent += ` (${completed} completed, ${pending} pending)`;
        }
    }

    // Save tasks to localStorage
    saveTasks() {
        try {
            localStorage.setItem('todoApp_tasks', JSON.stringify(this.tasks));
            localStorage.setItem('todoApp_taskIdCounter', this.taskIdCounter.toString());
        } catch (error) {
            console.error('Error saving tasks to localStorage:', error);
            alert('Error saving tasks. Your changes may not persist.');
        }
    }

    // Load tasks from localStorage
    loadTasks() {
        try {
            const savedTasks = localStorage.getItem('todoApp_tasks');
            return savedTasks ? JSON.parse(savedTasks) : [];
        } catch (error) {
            console.error('Error loading tasks from localStorage:', error);
            return [];
        }
    }

    // Get the next ID for new tasks
    getNextId() {
        try {
            const savedCounter = localStorage.getItem('todoApp_taskIdCounter');
            return savedCounter ? parseInt(savedCounter) : 1;
        } catch (error) {
            console.error('Error loading task ID counter:', error);
            return 1;
        }
    }

    // Utility function to escape HTML to prevent XSS
    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    // Public method to get app statistics
    getStats() {
        const total = this.tasks.length;
        const completed = this.tasks.filter(task => task.completed).length;
        const pending = total - completed;
        
        return {
            total,
            completed,
            pending,
            completionRate: total > 0 ? Math.round((completed / total) * 100) : 0
        };
    }

    // Public method to export tasks as JSON
    exportTasks() {
        const dataStr = JSON.stringify(this.tasks, null, 2);
        const dataBlob = new Blob([dataStr], { type: 'application/json' });
        const url = URL.createObjectURL(dataBlob);
        
        const link = document.createElement('a');
        link.href = url;
        link.download = `todo-tasks-${new Date().toISOString().split('T')[0]}.json`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
    }

    // Public method to clear all completed tasks
    clearCompletedTasks() {
        const completedCount = this.tasks.filter(task => task.completed).length;
        
        if (completedCount === 0) {
            alert('No completed tasks to clear!');
            return;
        }
        
        if (confirm(`Are you sure you want to delete ${completedCount} completed task(s)?`)) {
            this.tasks = this.tasks.filter(task => !task.completed);
            this.saveTasks();
            this.renderTasks();
            this.updateTaskCount();
        }
    }
}

// Initialize the app when the DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    // Create global app instance
    window.todoApp = new TodoApp();
    
    // Add some helpful console messages
    console.log('📝 Todo List App loaded successfully!');
    console.log('💡 Tip: Use todoApp.getStats() to see your progress');
    console.log('💡 Tip: Use todoApp.exportTasks() to download your tasks');
    console.log('💡 Tip: Use todoApp.clearCompletedTasks() to clear completed tasks');
    
    // Focus on the title input for better UX
    document.getElementById('taskTitle').focus();
});

// Add keyboard shortcuts
document.addEventListener('keydown', (e) => {
    // Ctrl/Cmd + Enter to add task from anywhere
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
        const taskForm = document.getElementById('taskForm');
        if (taskForm) {
            taskForm.dispatchEvent(new Event('submit'));
        }
    }
});

// Handle page visibility change to save tasks when user leaves
document.addEventListener('visibilitychange', () => {
    if (document.hidden && window.todoApp) {
        window.todoApp.saveTasks();
    }
});

// Auto-save every 30 seconds as a backup
setInterval(() => {
    if (window.todoApp) {
        window.todoApp.saveTasks();
    }
}, 30000);
