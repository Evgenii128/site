// auth.js - Дополнительный файл для управления авторизацией

// Проверка авторизации на всех страницах кроме index.html
if (!window.location.pathname.includes('index.html')) {
    document.addEventListener('DOMContentLoaded', function() {
        const authToken = localStorage.getItem('rzd_auth_token');
        const userData = localStorage.getItem('rzd_user_data');
        
        if (!authToken || authToken !== 'authenticated' || !userData) {
            // Показываем сообщение о необходимости входа
            const mainContent = document.querySelector('section');
            if (mainContent) {
                const authMessage = document.createElement('div');
                authMessage.className = 'auth-message';
                authMessage.innerHTML = `
                    <h3>Требуется авторизация</h3>
                    <p>Для работы с системой необходимо войти в свой аккаунт.</p>
                    <p>Вы будете перенаправлены на страницу входа через 5 секунд.</p>
                    <p><a href="index.html">Войти сейчас</a></p>
                `;
                
                // Вставляем сообщение в начало основного контента
                mainContent.parentNode.insertBefore(authMessage, mainContent);
                
                // Блокируем все формы
                const forms = document.querySelectorAll('form');
                forms.forEach(form => {
                    form.style.opacity = '0.5';
                    form.style.pointerEvents = 'none';
                });
                
                // Перенаправляем через 5 секунд
                setTimeout(() => {
                    window.location.href = 'index.html';
                }, 5000);
            }
        } else {
            // Показываем информацию о пользователе
            try {
                const user = JSON.parse(userData);
                displaySessionInfo(user);
                startSessionTimer();
            } catch (e) {
                console.error('Ошибка при загрузке данных пользователя:', e);
            }
        }
    });
}

// Отображение информации о сессии
function displaySessionInfo(user) {
    const header = document.querySelector('header');
    if (header) {
        const sessionInfo = document.createElement('div');
        sessionInfo.id = 'sessionInfo';
        sessionInfo.style.cssText = `
            position: absolute;
            top: 10px;
            right: 10px;
            background-color: #0066cc;
            color: white;
            padding: 5px 10px;
            border-radius: 4px;
            font-size: 12px;
        `;
        
        sessionInfo.innerHTML = `
            <strong>${user.username}</strong> | ${user.role}
            <button onclick="logout()" style="margin-left: 5px; padding: 2px 6px; font-size: 10px;">Выход</button>
        `;
        
        header.style.position = 'relative';
        header.appendChild(sessionInfo);
    }
}

// Таймер сессии
function startSessionTimer() {
    const SESSION_TIMEOUT = 30 * 60 * 1000; // 30 минут
    const userData = JSON.parse(localStorage.getItem('rzd_user_data'));
    const loginTime = userData.loginTime;
    
    function updateTimer() {
        const currentTime = new Date().getTime();
        const elapsed = currentTime - loginTime;
        const remaining = SESSION_TIMEOUT - elapsed;
        
        if (remaining <= 0) {
            logout();
            return;
        }
        
        const minutes = Math.floor(remaining / 60000);
        const seconds = Math.floor((remaining % 60000) / 1000);
        
        const timerElement = document.getElementById('sessionTimer');
        if (timerElement) {
            timerElement.textContent = `Сессия: ${minutes}:${seconds.toString().padStart(2, '0')}`;
        }
    }
    
    // Создаем элемент таймера
    const timerElement = document.createElement('div');
    timerElement.id = 'sessionTimer';
    document.body.appendChild(timerElement);
    
    // Обновляем таймер каждую секунду
    const timerInterval = setInterval(updateTimer, 1000);
    updateTimer();
    
    // Очищаем интервал при выходе
    window.addEventListener('beforeunload', function() {
        clearInterval(timerInterval);
    });
}

// Функция выхода
function logout() {
    if (confirm('Вы действительно хотите выйти из системы?')) {
        localStorage.removeItem('rzd_auth_token');
        localStorage.removeItem('rzd_user_data');
        window.location.href = 'index.html';
    }
}