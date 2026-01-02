// JWT token management
function getToken() {
    return localStorage.getItem('token');
}

function setToken(token) {
    localStorage.setItem('token', token);
}

function removeToken() {
    localStorage.removeItem('token');
}

function decodeToken(token) {
    try {
        // JWT uses base64url encoding, not standard base64
        const base64Url = token.split('.')[1];
        const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
        const jsonPayload = decodeURIComponent(atob(base64).split('').map(function(c) {
            return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
        }).join(''));
        return JSON.parse(jsonPayload);
    } catch (e) {
        return null;
    }
}

// API call helper with JWT
async function apiCall(endpoint, options = {}) {
    const token = getToken();
    const headers = {
        'Content-Type': 'application/json',
        ...options.headers
    };
    if (token) {
        headers['Authorization'] = `Bearer ${token}`;
    }
    try {
        const response = await fetch(endpoint, {
            ...options,
            headers
        });
        const data = await response.json();
        return { success: response.ok, data, status: response.status };
    } catch (error) {
        console.error('API call error:', error);
        return { success: false, data: { message: 'Network error' } };
    }
}

// Authentication functions
async function register(email, name, password) {
    const result = await apiCall('/api/register', {
        method: 'POST',
        body: JSON.stringify({ email, name, password })
    });
    if (result.success) {
        setToken(result.data.token);
    }
    return result;
}

async function login(email, password) {
    const result = await apiCall('/api/login', {
        method: 'POST',
        body: JSON.stringify({ email, password })
    });
    if (result.success) {
        setToken(result.data.token);
    }
    return result;
}

async function logout() {
    removeToken();
    window.location.href = 'login.html';
}

async function checkAuth() {
    const token = getToken();
    if (!token) return false;
    // Verify token by calling a protected endpoint
    const result = await apiCall('/api/profile');
    return result.success;
}

// User management
async function getUsers() {
    return await apiCall('/api/users');
}

async function getProfile() {
    return await apiCall('/api/profile');
}

async function updateProfile(name, bio) {
    return await apiCall('/api/profile', {
        method: 'PUT',
        body: JSON.stringify({ name, bio })
    });
}

async function changePassword(currentPassword, newPassword) {
    return await apiCall('/api/password', {
        method: 'PUT',
        body: JSON.stringify({ currentPassword, newPassword })
    });
}

// Chat functions
async function getConversations() {
    return await apiCall('/api/conversations');
}

async function createConversation(participantId) {
    return await apiCall('/api/conversations', {
        method: 'POST',
        body: JSON.stringify({ participantId })
    });
}

async function getMessages(conversationId) {
    return await apiCall(`/api/messages/${conversationId}`);
}

async function sendMessage(conversationId, content) {
    return await apiCall('/api/messages', {
        method: 'POST',
        body: JSON.stringify({ conversationId, content })
    });
}

// Stats functions
async function getStats() {
    return await apiCall('/api/stats');
}

// UI Helper functions
function showMessage(elementId, message, isError = false) {
    const element = document.getElementById(elementId);
    if (element) {
        element.textContent = message;
        element.className = `message ${isError ? 'error' : 'success'}`;
        element.style.display = 'block';
        setTimeout(() => {
            element.style.display = 'none';
        }, 5000);
    }
}

function showLoading(elementId, show = true) {
    const element = document.getElementById(elementId);
    if (element) {
        element.style.display = show ? 'block' : 'none';
    }
}

function formatDate(dateString) {
    return new Date(dateString).toLocaleDateString();
}

function formatTime(dateString) {
    return new Date(dateString).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

// Navigation functions
function navigateTo(page) {
    switch(page) {
		case 'chat':
            window.location.href = 'chat.html';
            break;
        case 'dashboard':
            window.location.href = 'dashboard.html';
            break;
        
        case 'profile':
            window.location.href = 'profile.html';
            break;
        default:
            window.location.href = 'dashboard.html';
    }
}

// Initialize app
document.addEventListener('DOMContentLoaded', function() {
    const currentPage = window.location.pathname.split('/').pop();

    switch(currentPage) {
        case 'login.html':
            initLoginPage();
            break;
		case 'chat.html':
            initChatPage();
            break;
        case 'dashboard.html':
            initDashboardPage();
            break;
        case 'profile.html':
            initProfilePage();
            break;
        case 'message.html':
            initMessagePage();
            break;
        default:
            // Check if user is authenticated
            if (checkAuth()) {
                window.location.href = 'dashboard.html';
            } else {
                window.location.href = 'login.html';
            }
    }
});

// Login page initialization
function initLoginPage() {
    // Tab switching
    const tabBtns = document.querySelectorAll('.tab-btn');
    const authForms = document.querySelectorAll('.auth-form');

    tabBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            tabBtns.forEach(b => b.classList.remove('active'));
            authForms.forEach(f => f.classList.remove('active'));
            btn.classList.add('active');
            const tab = btn.dataset.tab;
            document.getElementById(`${tab}Form`).classList.add('active');
        });
    });

    // Login form
    const loginForm = document.getElementById('loginForm');
    if (loginForm) {
        loginForm.addEventListener('submit', async function(e) {
            e.preventDefault();
            const email = document.getElementById('loginEmail').value;
            const password = document.getElementById('loginPassword').value;

            const result = await login(email, password);
            if (result.success) {
                window.location.href = 'dashboard.html';
            } else {
                showMessage('message', result.data.message || 'Login failed', true);
            }
        });
    }

    // Register form
    const registerForm = document.getElementById('registerForm');
    if (registerForm) {
        registerForm.addEventListener('submit', async function(e) {
            e.preventDefault();
            const email = document.getElementById('registerEmail').value;
            const name = document.getElementById('registerName').value;
            const password = document.getElementById('registerPassword').value;
            const confirmPassword = document.getElementById('registerConfirmPassword').value;

            if (password !== confirmPassword) {
                showMessage('message', 'Passwords do not match', true);
                return;
            }

            const result = await register(email, name, password);
            if (result.success) {
                window.location.href = 'dashboard.html';
            } else {
                showMessage('message', result.data.message || 'Registration failed', true);
            }
        });
    }
}

// Dashboard page initialization
async function initDashboardPage() {
    if (!await checkAuth()) {
        window.location.href = 'login.html';
        return;
    }

    // Load user info
    const profileResult = await getProfile();
    if (profileResult.success) {
        const user = profileResult.data.user;
        document.getElementById('userName').textContent = user.name;
    }

    // Load stats
    const statsResult = await getStats();
    if (statsResult.success) {
        const stats = statsResult.data.stats;
        document.getElementById('totalUsers').textContent = stats.totalUsers;
        document.getElementById('totalMessages').textContent = stats.userMessages;
        document.getElementById('totalConversations').textContent = stats.userConversations;
    }

    // Load users
    const usersResult = await getUsers();
    if (usersResult.success) {
        const usersList = document.getElementById('usersList');
        usersList.innerHTML = '';

        usersResult.data.users.forEach(user => {
            const userCard = document.createElement('div');
            userCard.className = 'user-card';
            userCard.innerHTML = `
                <div class="user-avatar">
                    <i class="fas fa-user"></i>
                </div>
                <div class="user-info">
                    <h4>${user.name}</h4>
                    <p>${user.email}</p>
                </div>
                <button class="btn-primary start-chat" data-user-id="${user._id}">
                    <i class="fas fa-comments"></i> Chat
                </button>
            `;
            usersList.appendChild(userCard);
        });

        // Add event listeners for chat buttons
        document.querySelectorAll('.start-chat').forEach(btn => {
            btn.addEventListener('click', function() {
                const userId = this.dataset.userId;
                // Navigate to chat page with user ID to start conversation
                window.location.href = `chat.html?startChat=${userId}`;
            });
        });
    }

    // Navigation
    document.querySelectorAll('.nav-item').forEach(item => {
        item.addEventListener('click', function() {
            const page = this.dataset.page;
            navigateTo(page);
        });
    });

    // Logout
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', logout);
    }
}

// Chat page initialization
async function initChatPage() {
    if (!await checkAuth()) {
        window.location.href = 'login.html';
        return;
    }

    // Load current user info
    const profileResult = await getProfile();
    if (profileResult.success) {
        const user = profileResult.data.user;
        document.getElementById('currentUserName').textContent = user.name;
    }

    // Load conversations
    await loadConversations();

    // Load users
    await loadUsers();

    // Navigation
    document.querySelectorAll('.nav-item').forEach(item => {
        item.addEventListener('click', function() {
            const page = this.dataset.page;
            navigateTo(page);
        });
    });

    // Logout
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', logout);
    }

    // Back to dashboard
    const backBtn = document.getElementById('backToDashboard');
    if (backBtn) {
        backBtn.addEventListener('click', () => navigateTo('dashboard'));
    }

    // Message form
    const messageForm = document.getElementById('messageForm');
    if (messageForm) {
        messageForm.addEventListener('submit', async function(e) {
            e.preventDefault();
            const messageInput = document.getElementById('messageInput');
            const content = messageInput.value.trim();
            if (!content) return;

            const conversationId = messageForm.dataset.conversationId;
            if (!conversationId) return;

            const result = await sendMessage(conversationId, content);
            if (result.success) {
                messageInput.value = '';
                await loadMessages(conversationId);
            } else {
                showMessage('messagesContainer', 'Failed to send message', true);
            }
        });
    }
}

// Profile page initialization
async function initProfilePage() {
    if (!await checkAuth()) {
        window.location.href = 'login.html';
        return;
    }

    // Load profile
    await loadProfile();

    // Navigation
    document.querySelectorAll('.nav-item').forEach(item => {
        item.addEventListener('click', function() {
            const page = this.dataset.page;
            navigateTo(page);
        });
    });

    // Logout
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', logout);
    }

    // Profile form
    const profileForm = document.getElementById('profileForm');
    if (profileForm) {
        profileForm.addEventListener('submit', async function(e) {
            e.preventDefault();
            const name = document.getElementById('profileName').value;
            const bio = document.getElementById('profileBio').value;

            const result = await updateProfile(name, bio);
            if (result.success) {
                alert('Your BIO updated successfully');
                await loadProfile();
            } else {
                showMessage('message', 'Failed to update profile', true);
            }
        });
    }

    // Change password
    const changePasswordBtn = document.getElementById('changePasswordBtn');
    if (changePasswordBtn) {
        changePasswordBtn.addEventListener('click', () => {
            document.getElementById('passwordModal').classList.add('show');
        });
    }

    const passwordForm = document.getElementById('passwordForm');
    if (passwordForm) {
        passwordForm.addEventListener('submit', async function(e) {
            e.preventDefault();
            const currentPassword = document.getElementById('currentPassword').value;
            const newPassword = document.getElementById('newPassword').value;
            const confirmNewPassword = document.getElementById('confirmNewPassword').value;

            if (newPassword !== confirmNewPassword) {
                showMessage('message', 'New passwords do not match', true);
                return;
            }

            const result = await changePassword(currentPassword, newPassword);
            if (result.success) {
                document.getElementById('passwordModal').classList.remove('show');
                showMessage('message', 'Password changed successfully');
            } else {
                showMessage('message', 'Failed to change password', true);
            }
        });
    }

    // Avatar upload
    const avatarInput = document.getElementById('avatarInput');
    if (avatarInput) {
        avatarInput.addEventListener('change', async function(e) {
            const file = e.target.files[0];
            if (file) {
                // Preview the image immediately
                const reader = new FileReader();
                reader.onload = function(e) {
                    const avatar = document.querySelector('.profile-avatar');
                    avatar.innerHTML = `<img src="${e.target.result}" alt="Avatar">`;
                };
                reader.readAsDataURL(file);

                // Upload to server
                const formData = new FormData();
                formData.append('avatar', file);

                try {
                    const response = await fetch('/api/avatar', {
                        method: 'POST',
                        headers: {
                            'Authorization': `Bearer ${getToken()}`
                        },
                        body: formData
                    });

                    const result = await response.json();
                    if (result.success) {
                        showMessage('message', 'Avatar updated successfully');
                        // Reload profile to get updated data
                        await loadProfile();
                    } else {
                        showMessage('message', result.message || 'Failed to update avatar', true);
                    }
                } catch (error) {
                    console.error('Avatar upload error:', error);
                    showMessage('message', 'Failed to upload avatar', true);
                }
            }
        });
    }

    // Modal close
    document.querySelectorAll('.modal-close').forEach(btn => {
        btn.addEventListener('click', () => {
            document.getElementById('passwordModal').classList.remove('show');
        });
    });
}

// Message page initialization (legacy, can be removed)
function initMessagePage() {
    if (!checkAuth()) {
        window.location.href = 'login.html';
        return;
    }

    const messageForm = document.getElementById('messageForm');
    if (messageForm) {
        messageForm.addEventListener('submit', function(e) {
            e.preventDefault();
            // This is legacy, redirect to chat
            window.location.href = 'chat.html';
        });
    }
}

// Helper functions for chat
async function loadConversations() {
    const result = await getConversations();
    if (result.success) {
        const conversationsList = document.getElementById('conversationsList');
        conversationsList.innerHTML = '';

        if (result.data.conversations.length === 0) {
            conversationsList.innerHTML = '<p>No conversations yet</p>';
            return;
        }

        result.data.conversations.forEach(conversation => {
            const conversationItem = document.createElement('div');
            conversationItem.className = 'conversation-item';
            conversationItem.dataset.conversationId = conversation._id;

            // Get other participant name
            const otherParticipant = conversation.participants.find(p => p._id !== decodeToken(getToken()).id);
            const participantName = otherParticipant ? otherParticipant.name : 'Unknown';

            conversationItem.innerHTML = `
                <div class="conversation-avatar">
                    <i class="fas fa-user"></i>
                </div>
                <div class="conversation-info">
                    <h4>${participantName}</h4>
                    <p>${conversation.lastMessage ? conversation.lastMessage.content.substring(0, 30) + '...' : 'No messages yet'}</p>
                </div>
            `;

            conversationItem.addEventListener('click', () => selectConversation(conversation._id, participantName));
            conversationsList.appendChild(conversationItem);
        });
    }
}

async function loadUsers() {
    const result = await getUsers();
    if (result.success) {
        const usersList = document.getElementById('usersList');
        usersList.innerHTML = '';

        result.data.users.forEach(user => {
            const userItem = document.createElement('div');
            userItem.className = 'user-item';
            userItem.dataset.userId = user._id;
            userItem.innerHTML = `
                <div class="user-avatar">
                    <i class="fas fa-user"></i>
                </div>
                <div class="user-info">
                    <h4>${user.name}</h4>
                    <p>${user.email}</p>
                </div>
            `;

            userItem.addEventListener('click', () => startConversation(user._id, user.name));
            usersList.appendChild(userItem);
        });
    }
}

async function startConversation(userId, userName) {
    // Check if conversation already exists
    const conversationsResult = await getConversations();
    if (conversationsResult.success) {
        const existingConversation = conversationsResult.data.conversations.find(conv =>
            conv.participants.some(p => p._id === userId)
        );

        if (existingConversation) {
            selectConversation(existingConversation._id, userName);
            return;
        }
    }

    // Create new conversation
    const result = await createConversation(userId);
    if (result.success) {
        await loadConversations();
        selectConversation(result.data.conversation._id, userName);
    } else {
        showMessage('messagesContainer', 'Failed to start conversation', true);
    }
}

async function selectConversation(conversationId, participantName) {
    // Update UI
    document.getElementById('chatUserName').textContent = participantName;
    document.getElementById('chatUserStatus').textContent = 'Active now';

    // Show message input
    document.getElementById('messageInputContainer').style.display = 'flex';
    document.getElementById('messageForm').dataset.conversationId = conversationId;

    // Load messages
    await loadMessages(conversationId);

    // Update active conversation
    document.querySelectorAll('.conversation-item').forEach(item => {
        item.classList.remove('active');
    });
    document.querySelector(`[data-conversation-id="${conversationId}"]`).classList.add('active');
}

async function loadMessages(conversationId) {
    const result = await getMessages(conversationId);
    if (result.success) {
        const messagesContainer = document.getElementById('messagesContainer');
        messagesContainer.innerHTML = '';

        if (result.data.messages.length === 0) {
            messagesContainer.innerHTML = `
                <div class="no-messages">
                    <i class="fas fa-comments"></i>
                    <h3>No messages yet</h3>
                    <p>Start the conversation!</p>
                </div>
            `;
            return;
        }

        const currentUserId = decodeToken(getToken()).id;

        result.data.messages.forEach(message => {
            const messageElement = document.createElement('div');
            messageElement.className = `message ${message.sender._id === currentUserId ? 'sent' : 'received'}`;

            messageElement.innerHTML = `
                <div class="message-content">
                    <p>${message.content}</p>
                    <span class="message-time">${formatTime(message.timestamp)}</span>
                </div>
            `;

            messagesContainer.appendChild(messageElement);
        });

        // Scroll to bottom
        messagesContainer.scrollTop = messagesContainer.scrollHeight;
    }
}

async function loadProfile() {
    const profileResult = await getProfile();
    if (profileResult.success) {
        const user = profileResult.data.user;
        document.getElementById('profileName').value = user.name;
        document.getElementById('profileEmail').value = user.email;
        document.getElementById('profileBio').value = user.bio || '';
        document.getElementById('memberSince').textContent = formatDate(user.createdAt);

        // Display avatar if exists
        const avatarElement = document.querySelector('.profile-avatar');
        if (avatarElement) {
            if (user.avatar) {
                avatarElement.innerHTML = `<img src="${user.avatar}" alt="Avatar">`;
            } else {
                avatarElement.innerHTML = `<i class="fas fa-user"></i>`;
            }
        }

        // Load stats
        const statsResult = await getStats();
        if (statsResult.success) {
            document.getElementById('totalMessages').textContent = statsResult.data.stats.userMessages;
            document.getElementById('conversations').textContent = statsResult.data.stats.userConversations;
        } else {
            document.getElementById('totalMessages').textContent = '0';
            document.getElementById('conversations').textContent = '0';
        }
    }
}
