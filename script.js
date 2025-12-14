// script.js - Полный файл со всеми функциями системы

// ==================== КОНСТАНТЫ И НАСТРОЙКИ ====================

// Константы для аутентификации
const VALID_CREDENTIALS = {
    'admin': 'password',
    'manager': 'manager123',
    'user': 'user456'
};

// Ключи для localStorage
const AUTH_KEY = 'rzd_auth_token';
const USER_KEY = 'rzd_user_data';
const DOCUMENTS_KEY = 'rzd_documents';
const SETTINGS_KEY = 'rzd_settings';
const PROFILE_KEY = 'rzd_user_profile';

// Настройки сессии
const SESSION_TIMEOUT = 30 * 60 * 1000; // 30 минут

// Массив навигационных ссылок
const NAVIGATION_LINKS = [
    { href: 'index.html', text: 'Вход в систему', authRequired: false },
    { href: 'price.html', text: 'Прайс-лист', authRequired: true },
    { href: 'invoice.html', text: 'Счет', authRequired: true },
    { href: 'act.html', text: 'Акт выполненных работ', authRequired: true },
    { href: 'history.html', text: 'История документов', authRequired: true },
    { href: 'statistics.html', text: 'Статистика', authRequired: true },
    { href: 'settings.html', text: 'Настройки', authRequired: true }
];

// ==================== ФУНКЦИИ ДЛЯ НАВИГАЦИИ И АУТЕНТИФИКАЦИИ ====================

// Функция обновления навигации
function updateNavigation() {
    try {
        const nav = document.getElementById('mainNav');
        if (!nav) return;
        
        // Очищаем навигацию
        nav.innerHTML = '';
        
        const isAuthenticated = checkSession();
        const currentPage = window.location.pathname.split('/').pop() || 'index.html';
        
        // Добавляем ссылки в зависимости от статуса авторизации
        NAVIGATION_LINKS.forEach(link => {
            if (!link.authRequired || isAuthenticated) {
                const a = document.createElement('a');
                a.href = link.href;
                a.textContent = link.text;
                
                // Помечаем текущую страницу как активную
                if (link.href === currentPage) {
                    a.classList.add('active');
                }
                
                nav.appendChild(a);
            }
        });
        
        // Если пользователь авторизован, добавляем информацию о пользователе
        if (isAuthenticated) {
            const userData = getUserData();
            if (userData) {
                const userInfo = document.createElement('div');
                userInfo.id = 'userInfo';
                userInfo.style.cssText = `
                    display: inline-block;
                    margin-left: 20px;
                    color: white;
                    font-size: 14px;
                    background-color: #0066cc;
                    padding: 5px 10px;
                    border-radius: 4px;
                `;
                
                userInfo.innerHTML = `
                    <strong>${userData.username}</strong> (${userData.role}) 
                    <button onclick="logout()" style="margin-left: 10px; padding: 2px 8px; font-size: 12px;">Выход</button>
                `;
                
                nav.appendChild(userInfo);
            }
        }
    } catch (error) {
        console.error('Ошибка в updateNavigation:', error);
    }
}

// Функция входа в систему
function login() {
    try {
        const username = document.getElementById('username').value;
        const password = document.getElementById('password').value;
        const loginMessage = document.getElementById('loginMessage');
        
        if (!loginMessage) {
            console.error('Элемент loginMessage не найден');
            return;
        }
        
        // Проверка учетных данных
        if (VALID_CREDENTIALS[username] && VALID_CREDENTIALS[username] === password) {
            // Создаем сессию
            createSession(username);
            
            loginMessage.innerHTML = '<strong>Вход выполнен успешно!</strong> Обновление навигации...';
            loginMessage.style.color = 'green';
            
            // Обновляем навигацию и перенаправляем
            setTimeout(function() {
                updateNavigation();
                window.location.href = 'price.html';
            }, 1000);
        } else {
            loginMessage.innerHTML = '<em>Неверный логин или пароль. Попробуйте снова.</em>';
            loginMessage.style.color = '#d52b1e';
        }
    } catch (error) {
        console.error('Ошибка в login:', error);
        const loginMessage = document.getElementById('loginMessage');
        if (loginMessage) {
            loginMessage.innerHTML = '<em>Ошибка при входе в систему. Попробуйте снова.</em>';
            loginMessage.style.color = '#d52b1e';
        }
    }
}

// Функция создания сессии
function createSession(username) {
    try {
        const sessionData = {
            username: username,
            loginTime: new Date().getTime(),
            role: getRoleByUsername(username)
        };
        
        // Сохраняем данные в localStorage
        localStorage.setItem(AUTH_KEY, 'authenticated');
        localStorage.setItem(USER_KEY, JSON.stringify(sessionData));
    } catch (error) {
        console.error('Ошибка в createSession:', error);
    }
}

// Функция получения роли пользователя
function getRoleByUsername(username) {
    try {
        if (username === 'admin') return 'Администратор';
        if (username === 'manager') return 'Менеджер';
        return 'Пользователь';
    } catch (error) {
        console.error('Ошибка в getRoleByUsername:', error);
        return 'Пользователь';
    }
}

// Функция проверки сессии
function checkSession() {
    try {
        const authToken = localStorage.getItem(AUTH_KEY);
        const userData = localStorage.getItem(USER_KEY);
        
        if (!authToken || authToken !== 'authenticated' || !userData) {
            return false;
        }
        
        const sessionData = JSON.parse(userData);
        const currentTime = new Date().getTime();
        
        // Проверяем не истекла ли сессия
        if (currentTime - sessionData.loginTime > SESSION_TIMEOUT) {
            logout();
            return false;
        }
        
        return true;
    } catch (e) {
        console.error('Ошибка в checkSession:', e);
        return false;
    }
}

// Функция получения данных пользователя
function getUserData() {
    try {
        if (!checkSession()) return null;
        
        const userData = localStorage.getItem(USER_KEY);
        if (!userData) return null;
        
        return JSON.parse(userData);
    } catch (e) {
        console.error('Ошибка в getUserData:', e);
        return null;
    }
}

// Функция выхода из системы
function logout() {
    try {
        if (confirm('Вы действительно хотите выйти из системы?')) {
            localStorage.removeItem(AUTH_KEY);
            localStorage.removeItem(USER_KEY);
            updateNavigation();
            window.location.href = 'index.html';
        }
    } catch (error) {
        console.error('Ошибка в logout:', error);
    }
}

// Функция защиты страницы
function protectPage() {
    try {
        // Если мы на странице входа, не проверяем авторизацию
        if (window.location.pathname.includes('index.html')) {
            return;
        }
        
        if (!checkSession()) {
            // Показываем сообщение и перенаправляем на страницу входа
            document.body.innerHTML = `
                <header>
                    <h1>ООО "РЖД-ТехСервис"</h1>
                    <h2>Автоматизированная система документооборота</h2>
                </header>
                <nav>
                    <a href="index.html" class="active">Вход в систему</a>
                </nav>
                <section>
                    <div class="box auth-message">
                        <h2>Доступ запрещен</h2>
                        <p>Для доступа к этой странице необходимо войти в систему.</p>
                        <p>Вы будете автоматически перенаправлены на страницу входа через 5 секунд.</p>
                        <p><a href="index.html">Перейти сейчас</a></p>
                    </div>
                </section>
                <footer>
                    <p>© 2025 ООО "РЖД-ТехСервис". Все права защищены.</p>
                </footer>
            `;
            
            // Перенаправляем через 5 секунд
            setTimeout(function() {
                window.location.href = 'index.html';
            }, 5000);
            
            return;
        }
    } catch (error) {
        console.error('Ошибка в protectPage:', error);
    }
}

// Функция проверки доступа к функциям
function checkAccess() {
    try {
        if (!checkSession()) {
            alert('Для выполнения этого действия необходимо войти в систему.');
            window.location.href = 'index.html';
            return false;
        }
        return true;
    } catch (error) {
        console.error('Ошибка в checkAccess:', error);
        return false;
    }
}

// ==================== ФУНКЦИИ ДЛЯ РАБОТЫ С ДОКУМЕНТАМИ ====================

// Сохранение документа в историю
function saveDocumentToHistory(docData) {
    try {
        if (!checkAccess()) return null;
        
        const documents = getDocuments();
        docData.id = generateDocumentId();
        docData.createdAt = new Date().toISOString();
        
        const userData = getUserData();
        if (userData) {
            docData.createdBy = userData.username;
        } else {
            docData.createdBy = 'Система';
        }
        
        documents.push(docData);
        localStorage.setItem(DOCUMENTS_KEY, JSON.stringify(documents));
        return docData.id;
    } catch (error) {
        console.error('Ошибка в saveDocumentToHistory:', error);
        return null;
    }
}

// Получение всех документов
function getDocuments() {
    try {
        const documents = localStorage.getItem(DOCUMENTS_KEY);
        if (!documents) return [];
        return JSON.parse(documents);
    } catch (e) {
        console.error('Ошибка в getDocuments:', e);
        return [];
    }
}

// Генерация ID документа
function generateDocumentId() {
    try {
        return 'DOC_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
    } catch (error) {
        console.error('Ошибка в generateDocumentId:', error);
        return 'DOC_' + Date.now();
    }
}

// Загрузка документов для отображения
function loadDocuments() {
    try {
        const container = document.getElementById('documentsList');
        if (!container) return;
        
        const documents = getDocuments();
        const docCount = document.getElementById('docCount');
        
        if (documents.length === 0) {
            container.innerHTML = '<p id="noDocuments">Документов не найдено. Начните с создания первого документа.</p>';
            if (docCount) {
                docCount.textContent = '(0)';
            }
            return;
        }
        
        if (docCount) {
            docCount.textContent = '(' + documents.length + ')';
        }
        
        let html = '<table class="documents-table">';
        html += `
            <tr>
                <th><input type="checkbox" id="selectAll" onchange="toggleSelectAll(this)"></th>
                <th>Дата</th>
                <th>Тип</th>
                <th>Номер</th>
                <th>Клиент</th>
                <th>Сумма</th>
                <th>Статус</th>
                <th>Действия</th>
            </tr>
        `;
        
        documents.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).forEach(doc => {
            const date = doc.createdAt ? new Date(doc.createdAt).toLocaleDateString('ru-RU') : '-';
            const amount = doc.amount ? formatCurrency(doc.amount) + ' руб.' : '-';
            
            html += `
                <tr>
                    <td><input type="checkbox" class="doc-checkbox" value="${doc.id}"></td>
                    <td>${date}</td>
                    <td><span class="doc-type ${doc.type}">${getDocTypeName(doc.type)}</span></td>
                    <td><strong>${doc.number || doc.id}</strong></td>
                    <td>${doc.client || 'Не указан'}</td>
                    <td>${amount}</td>
                    <td><span class="status ${doc.status || 'created'}">${getStatusName(doc.status || 'created')}</span></td>
                    <td>
                        <button onclick="viewDocument('${doc.id}')" class="small-btn">Просмотр</button>
                        <button onclick="editDocument('${doc.id}')" class="small-btn">Редактировать</button>
                        <button onclick="copyDocument('${doc.id}')" class="small-btn">Копировать</button>
                    </td>
                </tr>
            `;
        });
        
        html += '</table>';
        container.innerHTML = html;
    } catch (error) {
        console.error('Ошибка в loadDocuments:', error);
        const container = document.getElementById('documentsList');
        if (container) {
            container.innerHTML = '<p id="noDocuments" style="color: red;">Ошибка при загрузке документов</p>';
        }
    }
}

// Поиск документов
function searchDocuments() {
    try {
        const docType = document.getElementById('docType') ? document.getElementById('docType').value : 'all';
        const docNumber = document.getElementById('docNumber') ? document.getElementById('docNumber').value.toLowerCase() : '';
        const client = document.getElementById('clientSearch') ? document.getElementById('clientSearch').value.toLowerCase() : '';
        const dateFrom = document.getElementById('dateFrom') ? document.getElementById('dateFrom').value : '';
        const dateTo = document.getElementById('dateTo') ? document.getElementById('dateTo').value : '';
        const amountFrom = parseFloat(document.getElementById('amountFrom') ? document.getElementById('amountFrom').value : 0) || 0;
        const amountTo = parseFloat(document.getElementById('amountTo') ? document.getElementById('amountTo').value : 0) || Infinity;
        
        const documents = getDocuments();
        const filtered = documents.filter(doc => {
            // Фильтр по типу
            if (docType !== 'all' && doc.type !== docType) return false;
            
            // Фильтр по номеру
            if (docNumber && (!doc.number || !doc.number.toLowerCase().includes(docNumber))) return false;
            
            // Фильтр по клиенту
            if (client && (!doc.client || !doc.client.toLowerCase().includes(client))) return false;
            
            // Фильтр по дате
            if (dateFrom || dateTo) {
                if (!doc.createdAt) return false;
                
                const docDate = new Date(doc.createdAt);
                if (dateFrom) {
                    const fromDate = parseDate(dateFrom);
                    if (fromDate && docDate < fromDate) return false;
                }
                if (dateTo) {
                    const toDate = parseDate(dateTo);
                    if (toDate && docDate > toDate) return false;
                }
            }
            
            // Фильтр по сумме
            if (doc.amount) {
                const amount = parseFloat(doc.amount);
                if (amount < amountFrom || amount > amountTo) return false;
            }
            
            return true;
        });
        
        displaySearchResults(filtered);
    } catch (error) {
        console.error('Ошибка в searchDocuments:', error);
        alert('Ошибка при поиске документов');
    }
}

// Отображение результатов поиска
function displaySearchResults(documents) {
    try {
        const container = document.getElementById('documentsList');
        const docCount = document.getElementById('docCount');
        
        if (!container) return;
        
        if (documents.length === 0) {
            container.innerHTML = '<p id="noDocuments">По вашему запросу документов не найдено.</p>';
            if (docCount) {
                docCount.textContent = '(0)';
            }
            return;
        }
        
        if (docCount) {
            docCount.textContent = '(' + documents.length + ')';
        }
        
        let html = '<table class="documents-table">';
        html += `
            <tr>
                <th><input type="checkbox" id="selectAll" onchange="toggleSelectAll(this)"></th>
                <th>Дата</th>
                <th>Тип</th>
                <th>Номер</th>
                <th>Клиент</th>
                <th>Сумма</th>
                <th>Статус</th>
                <th>Действия</th>
            </tr>
        `;
        
        documents.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).forEach(doc => {
            const date = doc.createdAt ? new Date(doc.createdAt).toLocaleDateString('ru-RU') : '-';
            const amount = doc.amount ? formatCurrency(doc.amount) + ' руб.' : '-';
            
            html += `
                <tr>
                    <td><input type="checkbox" class="doc-checkbox" value="${doc.id}"></td>
                    <td>${date}</td>
                    <td><span class="doc-type ${doc.type}">${getDocTypeName(doc.type)}</span></td>
                    <td><strong>${doc.number || doc.id}</strong></td>
                    <td>${doc.client || 'Не указан'}</td>
                    <td>${amount}</td>
                    <td><span class="status ${doc.status || 'created'}">${getStatusName(doc.status || 'created')}</span></td>
                    <td>
                        <button onclick="viewDocument('${doc.id}')" class="small-btn">Просмотр</button>
                        <button onclick="editDocument('${doc.id}')" class="small-btn">Редактировать</button>
                        <button onclick="copyDocument('${doc.id}')" class="small-btn">Копировать</button>
                    </td>
                </tr>
            `;
        });
        
        html += '</table>';
        container.innerHTML = html;
    } catch (error) {
        console.error('Ошибка в displaySearchResults:', error);
        const container = document.getElementById('documentsList');
        if (container) {
            container.innerHTML = '<p id="noDocuments" style="color: red;">Ошибка при отображении результатов</p>';
        }
    }
}

// Экспорт в CSV
function exportToCSV() {
    try {
        if (!checkAccess()) return;
        
        const documents = getDocuments();
        if (documents.length === 0) {
            alert('Нет данных для экспорта');
            return;
        }
        
        let csv = 'Дата,Тип,Номер,Клиент,Сумма,Статус\n';
        
        documents.forEach(doc => {
            const date = doc.createdAt ? new Date(doc.createdAt).toLocaleDateString('ru-RU') : '';
            const type = getDocTypeName(doc.type || '');
            const number = doc.number || '';
            const client = doc.client || '';
            const amount = doc.amount || '';
            const status = getStatusName(doc.status || 'created');
            
            csv += `"${date}","${type}","${number}","${client}","${amount}","${status}"\n`;
        });
        
        const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        const url = URL.createObjectURL(blob);
        
        link.setAttribute('href', url);
        link.setAttribute('download', `documents_${new Date().toISOString().slice(0,10)}.csv`);
        link.style.visibility = 'hidden';
        
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    } catch (error) {
        console.error('Ошибка в exportToCSV:', error);
        alert('Ошибка при экспорте данных');
    }
}

// ==================== ФУНКЦИИ ДЛЯ СТАТИСТИКИ ====================

// Загрузка статистики
function loadStatistics() {
    try {
        if (!checkAccess()) return;
        
        const documents = getDocuments();
        
        // Общая статистика
        const totalDocs = documents.length;
        const totalAmount = documents.reduce((sum, doc) => sum + (parseFloat(doc.amount) || 0), 0);
        const avgAmount = totalDocs > 0 ? totalAmount / totalDocs : 0;
        const uniqueClients = new Set(documents.map(doc => doc.client).filter(Boolean)).size;
        
        const totalDocsEl = document.getElementById('totalDocs');
        const totalAmountEl = document.getElementById('totalAmount');
        const avgAmountEl = document.getElementById('avgAmount');
        const totalClientsEl = document.getElementById('totalClients');
        
        if (totalDocsEl) totalDocsEl.textContent = totalDocs;
        if (totalAmountEl) totalAmountEl.textContent = formatCurrency(totalAmount) + ' руб.';
        if (avgAmountEl) avgAmountEl.textContent = formatCurrency(avgAmount) + ' руб.';
        if (totalClientsEl) totalClientsEl.textContent = uniqueClients;
        
        // Статистика по типам документов
        const typeStats = {};
        documents.forEach(doc => {
            if (!doc.type) return;
            
            if (!typeStats[doc.type]) {
                typeStats[doc.type] = { count: 0, amount: 0 };
            }
            typeStats[doc.type].count++;
            typeStats[doc.type].amount += parseFloat(doc.amount) || 0;
        });
        
        const typeTable = document.getElementById('docTypeStats');
        if (typeTable) {
            typeTable.innerHTML = `
                <tr>
                    <th>Тип документа</th>
                    <th>Количество</th>
                    <th>Сумма</th>
                    <th>Доля</th>
                </tr>
            `;
            
            Object.keys(typeStats).forEach(type => {
                const stat = typeStats[type];
                const percentage = totalAmount > 0 ? ((stat.amount / totalAmount) * 100).toFixed(1) : 0;
                
                const row = document.createElement('tr');
                row.innerHTML = `
                    <td>${getDocTypeName(type)}</td>
                    <td>${stat.count}</td>
                    <td>${formatCurrency(stat.amount)} руб.</td>
                    <td>${percentage}%</td>
                `;
                typeTable.appendChild(row);
            });
        }
        
        // Топ клиентов
        const clientStats = {};
        documents.forEach(doc => {
            if (doc.client) {
                if (!clientStats[doc.client]) {
                    clientStats[doc.client] = { count: 0, amount: 0 };
                }
                clientStats[doc.client].count++;
                clientStats[doc.client].amount += parseFloat(doc.amount) || 0;
            }
        });
        
        const topClients = Object.keys(clientStats)
            .map(client => ({
                name: client,
                count: clientStats[client].count,
                amount: clientStats[client].amount
            }))
            .sort((a, b) => b.amount - a.amount)
            .slice(0, 5);
        
        const clientsTable = document.getElementById('topClients');
        if (clientsTable) {
            clientsTable.innerHTML = `
                <tr>
                    <th>Клиент</th>
                    <th>Документов</th>
                    <th>Сумма</th>
                </tr>
            `;
            
            topClients.forEach(client => {
                const row = document.createElement('tr');
                row.innerHTML = `
                    <td>${client.name}</td>
                    <td>${client.count}</td>
                    <td>${formatCurrency(client.amount)} руб.</td>
                `;
                clientsTable.appendChild(row);
            });
        }
        
        // График по месяцам
        renderMonthlyChart(documents);
    } catch (error) {
        console.error('Ошибка в loadStatistics:', error);
    }
}

// Отрисовка графика
function renderMonthlyChart(documents) {
    try {
        const ctx = document.getElementById('statsChart');
        if (!ctx) return;
        
        // Проверяем наличие Chart.js
        if (typeof Chart === 'undefined') {
            console.warn('Chart.js не загружен');
            const chartContainer = document.getElementById('statsChart').parentElement;
            if (chartContainer) {
                chartContainer.innerHTML = '<p>Для отображения графика необходимо подключить библиотеку Chart.js</p>';
            }
            return;
        }
        
        const ctx2d = ctx.getContext('2d');
        if (!ctx2d) return;
        
        // Группировка по месяцам
        const monthlyData = {};
        documents.forEach(doc => {
            if (!doc.createdAt) return;
            
            try {
                const date = new Date(doc.createdAt);
                const monthKey = `${date.getFullYear()}-${(date.getMonth() + 1).toString().padStart(2, '0')}`;
                
                if (!monthlyData[monthKey]) {
                    monthlyData[monthKey] = { count: 0, amount: 0 };
                }
                
                monthlyData[monthKey].count++;
                monthlyData[monthKey].amount += parseFloat(doc.amount) || 0;
            } catch (e) {
                console.error('Ошибка обработки даты документа:', e);
            }
        });
        
        const months = Object.keys(monthlyData).sort();
        const counts = months.map(month => monthlyData[month].count);
        const amounts = months.map(month => monthlyData[month].amount);
        
        if (window.statsChart) {
            try {
                window.statsChart.destroy();
            } catch (e) {
                console.warn('Ошибка при удалении старого графика:', e);
            }
        }
        
        try {
            window.statsChart = new Chart(ctx2d, {
                type: 'line',
                data: {
                    labels: months.map(m => {
                        try {
                            return m.substring(5) + '/' + m.substring(0,4);
                        } catch (e) {
                            return m;
                        }
                    }),
                    datasets: [
                        {
                            label: 'Количество документов',
                            data: counts,
                            borderColor: '#0066cc',
                            backgroundColor: 'rgba(0, 102, 204, 0.1)',
                            yAxisID: 'y'
                        },
                        {
                            label: 'Сумма (тыс. руб.)',
                            data: amounts.map(a => a / 1000),
                            borderColor: '#d52b1e',
                            backgroundColor: 'rgba(213, 43, 30, 0.1)',
                            yAxisID: 'y1'
                        }
                    ]
                },
                options: {
                    responsive: true,
                    interaction: {
                        mode: 'index',
                        intersect: false
                    },
                    scales: {
                        y: {
                            type: 'linear',
                            display: true,
                            position: 'left',
                            title: {
                                display: true,
                                text: 'Количество'
                            }
                        },
                        y1: {
                            type: 'linear',
                            display: true,
                            position: 'right',
                            title: {
                                display: true,
                                text: 'Сумма (тыс. руб.)'
                            },
                            grid: {
                                drawOnChartArea: false
                            }
                        }
                    }
                }
            });
        } catch (chartError) {
            console.error('Ошибка при создании графика:', chartError);
        }
    } catch (error) {
        console.error('Ошибка в renderMonthlyChart:', error);
    }
}

// ==================== ФУНКЦИИ ДЛЯ НАСТРОЕК ====================

// Загрузка профиля пользователя
function loadUserProfile() {
    try {
        if (!checkAccess()) return;
        
        const userData = getUserData();
        if (!userData) return;
        
        const profileUsername = document.getElementById('profileUsername');
        const profileRole = document.getElementById('profileRole');
        const profileRegDate = document.getElementById('profileRegDate');
        
        if (profileUsername) profileUsername.value = userData.username;
        if (profileRole) profileRole.value = userData.role;
        if (profileRegDate) {
            profileRegDate.value = new Date(userData.loginTime).toLocaleDateString('ru-RU');
        }
        
        // Загрузка сохраненного профиля
        const profile = JSON.parse(localStorage.getItem(PROFILE_KEY)) || {};
        
        const profileFullName = document.getElementById('profileFullName');
        const profileEmail = document.getElementById('profileEmail');
        const profilePhone = document.getElementById('profilePhone');
        
        if (profileFullName) profileFullName.value = profile.fullName || '';
        if (profileEmail) profileEmail.value = profile.email || '';
        if (profilePhone) profilePhone.value = profile.phone || '';
    } catch (error) {
        console.error('Ошибка в loadUserProfile:', error);
    }
}

// Сохранение профиля
function saveProfile() {
    try {
        if (!checkAccess()) return;
        
        const profile = {
            fullName: document.getElementById('profileFullName').value,
            email: document.getElementById('profileEmail').value,
            phone: document.getElementById('profilePhone').value,
            updatedAt: new Date().toISOString()
        };
        
        localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
        
        const message = document.getElementById('profileMessage');
        if (message) {
            message.innerHTML = '<strong style="color: green;">Профиль успешно сохранен!</strong>';
            message.style.color = 'green';
            
            setTimeout(() => {
                message.innerHTML = '';
            }, 3000);
        }
    } catch (error) {
        console.error('Ошибка в saveProfile:', error);
        const message = document.getElementById('profileMessage');
        if (message) {
            message.innerHTML = '<em style="color: #d52b1e;">Ошибка при сохранении профиля</em>';
            message.style.color = '#d52b1e';
        }
    }
}

// Смена пароля
function changePassword() {
    try {
        if (!checkAccess()) return;
        
        const currentPassword = document.getElementById('currentPassword').value;
        const newPassword = document.getElementById('newPassword').value;
        const confirmPassword = document.getElementById('confirmPassword').value;
        
        const message = document.getElementById('passwordMessage');
        if (!message) return;
        
        // Валидация
        if (!currentPassword || !newPassword || !confirmPassword) {
            message.innerHTML = '<em>Пожалуйста, заполните все поля</em>';
            message.style.color = '#d52b1e';
            return;
        }
        
        if (newPassword.length < 8) {
            message.innerHTML = '<em>Пароль должен содержать минимум 8 символов</em>';
            message.style.color = '#d52b1e';
            return;
        }
        
        if (newPassword !== confirmPassword) {
            message.innerHTML = '<em>Новые пароли не совпадают</em>';
            message.style.color = '#d52b1e';
            return;
        }
        
        // Проверка текущего пароля
        const userData = getUserData();
        const validPasswords = VALID_CREDENTIALS;
        
        if (!validPasswords[userData.username] || validPasswords[userData.username] !== currentPassword) {
            message.innerHTML = '<em>Текущий пароль указан неверно</em>';
            message.style.color = '#d52b1e';
            return;
        }
        
        // В реальном приложении здесь был бы запрос к серверу
        message.innerHTML = '<strong style="color: green;">Пароль успешно изменен!</strong><br><em>В реальном приложении пароль был бы изменен в базе данных.</em>';
        message.style.color = 'green';
        
        // Очистка полей
        document.getElementById('currentPassword').value = '';
        document.getElementById('newPassword').value = '';
        document.getElementById('confirmPassword').value = '';
    } catch (error) {
        console.error('Ошибка в changePassword:', error);
        const message = document.getElementById('passwordMessage');
        if (message) {
            message.innerHTML = '<em style="color: #d52b1e;">Ошибка при смене пароля</em>';
            message.style.color = '#d52b1e';
        }
    }
}

// Загрузка настроек системы
function loadSystemSettings() {
    try {
        if (!checkAccess()) return;
        
        const settings = JSON.parse(localStorage.getItem(SETTINGS_KEY)) || {
            currency: 'RUB',
            dateFormat: 'DD.MM.YYYY',
            language: 'ru',
            autoSave: true,
            emailNotifications: true,
            printConfirmation: false
        };
        
        const currency = document.getElementById('currency');
        const dateFormat = document.getElementById('dateFormat');
        const language = document.getElementById('language');
        const autoSave = document.getElementById('autoSave');
        const emailNotifications = document.getElementById('emailNotifications');
        const printConfirmation = document.getElementById('printConfirmation');
        
        if (currency) currency.value = settings.currency;
        if (dateFormat) dateFormat.value = settings.dateFormat;
        if (language) language.value = settings.language;
        if (autoSave) autoSave.checked = settings.autoSave;
        if (emailNotifications) emailNotifications.checked = settings.emailNotifications;
        if (printConfirmation) printConfirmation.checked = settings.printConfirmation;
    } catch (error) {
        console.error('Ошибка в loadSystemSettings:', error);
    }
}

// Сохранение настроек системы
function saveSystemSettings() {
    try {
        if (!checkAccess()) return;
        
        const settings = {
            currency: document.getElementById('currency').value,
            dateFormat: document.getElementById('dateFormat').value,
            language: document.getElementById('language').value,
            autoSave: document.getElementById('autoSave').checked,
            emailNotifications: document.getElementById('emailNotifications').checked,
            printConfirmation: document.getElementById('printConfirmation').checked,
            updatedAt: new Date().toISOString()
        };
        
        localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
        
        const message = document.getElementById('settingsMessage');
        if (message) {
            message.innerHTML = '<strong style="color: green;">Настройки успешно сохранены!</strong>';
            message.style.color = 'green';
            
            setTimeout(() => {
                message.innerHTML = '';
            }, 3000);
        }
    } catch (error) {
        console.error('Ошибка в saveSystemSettings:', error);
        const message = document.getElementById('settingsMessage');
        if (message) {
            message.innerHTML = '<em style="color: #d52b1e;">Ошибка при сохранении настроек</em>';
            message.style.color = '#d52b1e';
        }
    }
}

// ==================== ОСНОВНЫЕ ФУНКЦИИ ДЛЯ ДОКУМЕНТОВ ====================

// Функция формирования прайс-листа с проверкой доступа
function generatePrice() {
    try {
        if (!checkAccess()) return;
        
        const priceNumber = document.getElementById('priceNumber').value;
        const priceDate = document.getElementById('priceDate').value;
        const priceResult = document.getElementById('priceResult');
        
        if (!priceResult) return;
        
        if (!priceNumber || !priceDate) {
            priceResult.innerHTML = '<em>Пожалуйста, заполните все обязательные поля!</em>';
            priceResult.style.color = '#d52b1e';
            return;
        }
        
        const userData = getUserData();
        
        // Сохранение документа
        const docData = {
            type: 'price',
            number: priceNumber,
            date: priceDate,
            amount: 0,
            client: 'Прайс-лист',
            status: 'created'
        };
        
        const docId = saveDocumentToHistory(docData);
        
        const priceHTML = `
            <h3>Прайс-лист успешно сформирован</h3>
            <p><strong>Номер документа:</strong> ${priceNumber}</p>
            <p><strong>Действителен:</strong> ${priceDate}</p>
            <p><strong>Дата формирования:</strong> ${new Date().toLocaleDateString('ru-RU')}</p>
            <p><strong>Сформировал:</strong> ${userData ? userData.username : 'Неизвестный пользователь'}</p>
            <p><strong>ID документа:</strong> ${docId}</p>
            <p><strong>Статус:</strong> <span style="color: green;">Сохранен в истории документов</span></p>
            <p><em>Для печати нажмите Ctrl+P или используйте меню браузера</em></p>
            <div style="margin-top: 15px;">
                <button onclick="window.location.href='history.html'">Перейти в историю</button>
                <button onclick="window.location.href='statistics.html'">Просмотреть статистику</button>
                <button onclick="printPriceList()">Распечатать</button>
            </div>
        `;
        
        priceResult.innerHTML = priceHTML;
        priceResult.style.color = 'inherit';
    } catch (error) {
        console.error('Ошибка в generatePrice:', error);
        const priceResult = document.getElementById('priceResult');
        if (priceResult) {
            priceResult.innerHTML = '<em>Ошибка при формировании прайс-листа</em>';
            priceResult.style.color = '#d52b1e';
        }
    }
}

// Функция формирования счета с проверкой доступа
function generateInvoice() {
    try {
        if (!checkAccess()) return;
        
        const invoiceNumber = document.getElementById('invoiceNumber').value;
        const invoiceDate = document.getElementById('invoiceDate').value;
        const clientName = document.getElementById('clientName').value;
        const clientINN = document.getElementById('clientINN').value;
        const serviceType = document.getElementById('serviceType');
        const serviceQuantity = document.getElementById('serviceQuantity').value;
        const invoiceAmount = document.getElementById('invoiceAmount').value;
        const selectedService = serviceType ? serviceType.options[serviceType.selectedIndex].text : '';
        
        const invoiceResult = document.getElementById('invoiceResult');
        if (!invoiceResult) return;
        
        if (!invoiceNumber || !invoiceDate || !clientName || !invoiceAmount) {
            invoiceResult.innerHTML = '<em>Пожалуйста, заполните все обязательные поля!</em>';
            invoiceResult.style.color = '#d52b1e';
            return;
        }
        
        const userData = getUserData();
        
        // Сохранение документа
        const docData = {
            type: 'invoice',
            number: invoiceNumber,
            date: invoiceDate,
            amount: invoiceAmount,
            client: clientName,
            details: {
                service: selectedService,
                quantity: serviceQuantity,
                clientINN: clientINN
            },
            status: 'created'
        };
        
        const docId = saveDocumentToHistory(docData);
        
        const invoiceHTML = `
            <h3>Счет № ${invoiceNumber}</h3>
            <p><strong>Дата счета:</strong> ${invoiceDate}</p>
            <p><strong>Клиент:</strong> ${clientName}</p>
            <p><strong>ИНН клиента:</strong> ${clientINN || 'Не указан'}</p>
            <p><strong>Услуга:</strong> ${selectedService}</p>
            <p><strong>Количество:</strong> ${serviceQuantity || '1'} ед.</p>
            <p><strong>Сумма к оплате:</strong> ${formatCurrency(invoiceAmount)} руб.</p>
            <p><strong>Сумма прописью:</strong> ${amountToWords(invoiceAmount)}</p>
            <p><strong>Сформировал:</strong> ${userData ? userData.username : 'Неизвестный пользователь'}</p>
            <p><strong>ID документа:</strong> ${docId}</p>
            <p><strong>Реквизиты для оплаты:</strong></p>
            <p>ООО "РЖД-ТехСервис"<br>
            ИНН 7701234567 КПП 770101001<br>
            р/с 40702810123456789012 в ПАО "Сбербанк"<br>
            БИК 044525225 к/с 30101810000000000225</p>
            <p><strong>Назначение платежа:</strong> Оплата по счету №${invoiceNumber} от ${invoiceDate}</p>
            <p><em>Счет действителен в течение 5 банковских дней</em></p>
            <div style="margin-top: 15px;">
                <button onclick="window.location.href='history.html'">Перейти в историю</button>
                <button onclick="window.location.href='statistics.html'">Просмотреть статистику</button>
                <button onclick="window.print()">Распечатать</button>
            </div>
        `;
        
        invoiceResult.innerHTML = invoiceHTML;
        invoiceResult.style.color = 'inherit';
    } catch (error) {
        console.error('Ошибка в generateInvoice:', error);
        const invoiceResult = document.getElementById('invoiceResult');
        if (invoiceResult) {
            invoiceResult.innerHTML = '<em>Ошибка при формировании счета</em>';
            invoiceResult.style.color = '#d52b1e';
        }
    }
}

// Функция формирования акта с проверкой доступа
function generateAct() {
    try {
        if (!checkAccess()) return;
        
        const actNumber = document.getElementById('actNumber').value;
        const actDate = document.getElementById('actDate').value;
        const actBase = document.getElementById('actBase').value;
        const actClient = document.getElementById('actClient').value;
        const workDescription = document.getElementById('workDescription').value;
        const workResult = document.getElementById('workResult').value;
        const actAmount = document.getElementById('actAmount').value;
        
        const actResult = document.getElementById('actResult');
        if (!actResult) return;
        
        if (!actNumber || !actDate || !actClient || !workDescription || !actAmount) {
            actResult.innerHTML = '<em>Пожалуйста, заполните все обязательные поля!</em>';
            actResult.style.color = '#d52b1e';
            return;
        }
        
        const userData = getUserData();
        
        // Сохранение документа
        const docData = {
            type: 'act',
            number: actNumber,
            date: actDate,
            amount: actAmount,
            client: actClient,
            details: {
                base: actBase,
                description: workDescription,
                result: workResult
            },
            status: 'created'
        };
        
        const docId = saveDocumentToHistory(docData);
        
        const actHTML = `
            <h3>Акт выполненных работ № ${actNumber}</h3>
            <p><strong>Дата выполнения работ:</strong> ${actDate}</p>
            <p><strong>Основание:</strong> ${actBase || 'Не указано'}</p>
            <p><strong>Исполнитель:</strong> ООО "РЖД-ТехСервис"</p>
            <p><strong>Заказчик:</strong> ${actClient}</p>
            <p><strong>Сформировал:</strong> ${userData ? userData.username : 'Неизвестный пользователь'}</p>
            <p><strong>ID документа:</strong> ${docId}</p>
            <p><strong>Описание выполненных работ:</strong></p>
            <p>${workDescription}</p>
            <p><strong>Результат работ:</strong></p>
            <p>${workResult || 'Работы выполнены в полном объеме'}</p>
            <p><strong>Стоимость работ:</strong> ${formatCurrency(actAmount)} руб.</p>
            <p><strong>Стоимость прописью:</strong> ${amountToWords(actAmount)}</p>
            <hr>
            <p><strong>Работы выполнены в полном объеме, заказчик претензий не имеет.</strong></p>
            <div style="display: flex; justify-content: space-between; margin-top: 30px;">
                <div>
                    <strong>Исполнитель:</strong><br>
                    ООО "РЖД-ТехСервис"<br>
                    _________________ / Петров И.С.<br>
                    М.П.
                </div>
                <div>
                    <strong>Заказчик:</strong><br>
                    ${actClient}<br>
                    _________________ / _________________<br>
                    М.П.
                </div>
            </div>
            <p style="margin-top: 20px;"><em>Акт составлен в двух экземплярах, имеющих одинаковую юридическую силу.</em></p>
            <div style="margin-top: 15px;">
                <button onclick="window.location.href='history.html'">Перейти в историю</button>
                <button onclick="window.location.href='statistics.html'">Просмотреть статистику</button>
                <button onclick="printAct()">Распечатать</button>
            </div>
        `;
        
        actResult.innerHTML = actHTML;
        actResult.style.color = 'inherit';
    } catch (error) {
        console.error('Ошибка в generateAct:', error);
        const actResult = document.getElementById('actResult');
        if (actResult) {
            actResult.innerHTML = '<em>Ошибка при формировании акта</em>';
            actResult.style.color = '#d52b1e';
        }
    }
}

// ==================== ВСПОМОГАТЕЛЬНЫЕ ФУНКЦИИ ====================

function getDocTypeName(type) {
    try {
        const types = {
            'price': 'Прайс-лист',
            'invoice': 'Счет',
            'act': 'Акт выполненных работ'
        };
        return types[type] || type;
    } catch (error) {
        console.error('Ошибка в getDocTypeName:', error);
        return type || 'Неизвестный';
    }
}

function getStatusName(status) {
    try {
        const statuses = {
            'created': 'Создан',
            'sent': 'Отправлен',
            'paid': 'Оплачен',
            'completed': 'Завершен',
            'archived': 'Архивирован'
        };
        return statuses[status] || status;
    } catch (error) {
        console.error('Ошибка в getStatusName:', error);
        return status || 'Неизвестный';
    }
}

function parseDate(dateStr) {
    try {
        if (!dateStr) return null;
        const parts = dateStr.split('.');
        if (parts.length !== 3) return null;
        return new Date(parts[2], parts[1] - 1, parts[0]);
    } catch (error) {
        console.error('Ошибка в parseDate:', error);
        return null;
    }
}

function toggleSelectAll(checkbox) {
    try {
        const checkboxes = document.querySelectorAll('.doc-checkbox');
        checkboxes.forEach(cb => {
            cb.checked = checkbox.checked;
        });
    } catch (error) {
        console.error('Ошибка в toggleSelectAll:', error);
    }
}

function viewDocument(id) {
    try {
        if (!checkAccess()) return;
        alert(`Просмотр документа ${id}\nВ полной версии системы здесь будет отображен полный документ.`);
    } catch (error) {
        console.error('Ошибка в viewDocument:', error);
    }
}

function editDocument(id) {
    try {
        if (!checkAccess()) return;
        alert(`Редактирование документа ${id}\nВ полной версии системы здесь будет открыта форма редактирования.`);
    } catch (error) {
        console.error('Ошибка в editDocument:', error);
    }
}

function copyDocument(id) {
    try {
        if (!checkAccess()) return;
        alert(`Копирование документа ${id}\nВ полной версии системы здесь будет создана копия документа.`);
    } catch (error) {
        console.error('Ошибка в copyDocument:', error);
    }
}

function clearForm() {
    try {
        if (!checkAccess()) return;
        if (confirm('Очистить все поля формы?')) {
            const invoiceForm = document.getElementById('invoiceForm');
            const invoiceResult = document.getElementById('invoiceResult');
            
            if (invoiceForm) invoiceForm.reset();
            if (invoiceResult) invoiceResult.innerHTML = '';
        }
    } catch (error) {
        console.error('Ошибка в clearForm:', error);
    }
}

function clearActForm() {
    try {
        if (!checkAccess()) return;
        if (confirm('Очистить все поля формы?')) {
            const actForm = document.getElementById('actForm');
            const actResult = document.getElementById('actResult');
            
            if (actForm) actForm.reset();
            if (actResult) actResult.innerHTML = '';
        }
    } catch (error) {
        console.error('Ошибка в clearActForm:', error);
    }
}

function formatCurrency(amount) {
    try {
        const num = parseFloat(amount);
        if (isNaN(num)) return '0';
        return num.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
    } catch (error) {
        console.error('Ошибка в formatCurrency:', error);
        return '0';
    }
}

function amountToWords(amount) {
    try {
        const num = parseInt(amount);
        if (isNaN(num)) return "ноль рублей";
        
        if (num === 1) return "один рубль";
        if (num >= 2 && num <= 4) return num + " рубля";
        if (num >= 5 && num <= 20) return num + " рублей";
        
        const lastDigit = num % 10;
        if (lastDigit === 1) return num + " рубль";
        if (lastDigit >= 2 && lastDigit <= 4) return num + " рубля";
        return num + " рублей";
    } catch (error) {
        console.error('Ошибка в amountToWords:', error);
        return "ноль рублей";
    }
}

function downloadPriceList() {
    try {
        if (!checkAccess()) return;
        alert('Функция скачивания PDF будет реализована в полной версии системы');
    } catch (error) {
        console.error('Ошибка в downloadPriceList:', error);
    }
}

function printPriceList() {
    try {
        if (!checkAccess()) return;
        window.print();
    } catch (error) {
        console.error('Ошибка в printPriceList:', error);
    }
}

function printAct() {
    try {
        if (!checkAccess()) return;
        window.print();
    } catch (error) {
        console.error('Ошибка в printAct:', error);
    }
}

function calculateAmount() {
    try {
        if (!checkAccess()) return;
        
        const quantity = document.getElementById('serviceQuantity').value;
        const unitPrice = document.getElementById('unitPrice').value;
        
        if (!quantity || !unitPrice) {
            alert('Пожалуйста, заполните количество и цену за единицу');
            return;
        }
        
        const quantityNum = parseInt(quantity);
        const unitPriceNum = parseFloat(unitPrice.replace(',', '.'));
        
        if (isNaN(quantityNum) || isNaN(unitPriceNum)) {
            alert('Пожалуйста, введите корректные числовые значения');
            return;
        }
        
        const amount = quantityNum * unitPriceNum;
        const invoiceAmount = document.getElementById('invoiceAmount');
        if (invoiceAmount) {
            invoiceAmount.value = amount.toFixed(2).replace('.', ',');
        }
    } catch (error) {
        console.error('Ошибка в calculateAmount:', error);
        alert('Ошибка при расчете суммы');
    }
}

function calculateActAmount() {
    try {
        if (!checkAccess()) return;
        
        const quantity = document.getElementById('workQuantity').value;
        const unitPrice = document.getElementById('actUnitPrice').value;
        const vatRate = document.getElementById('actVAT').value;
        
        if (!quantity || !unitPrice) {
            alert('Пожалуйста, заполните количество и цену за единицу');
            return;
        }
        
        const quantityNum = parseInt(quantity);
        const unitPriceNum = parseFloat(unitPrice.replace(',', '.'));
        
        if (isNaN(quantityNum) || isNaN(unitPriceNum)) {
            alert('Пожалуйста, введите корректные числовые значения');
            return;
        }
        
        const amount = quantityNum * unitPriceNum;
        const actAmount = document.getElementById('actAmount');
        const actTotalAmount = document.getElementById('actTotalAmount');
        
        if (actAmount) {
            actAmount.value = amount.toFixed(2).replace('.', ',');
        }
        
        // Расчет с НДС
        if (vatRate === '20' && actTotalAmount) {
            const vatAmount = amount * 0.2;
            const totalAmount = amount + vatAmount;
            actTotalAmount.value = totalAmount.toFixed(2).replace('.', ',');
        } else if (actTotalAmount) {
            actTotalAmount.value = amount.toFixed(2).replace('.', ',');
        }
    } catch (error) {
        console.error('Ошибка в calculateActAmount:', error);
        alert('Ошибка при расчете суммы');
    }
}

// ==================== ДОПОЛНИТЕЛЬНЫЕ ФУНКЦИИ ====================

function showAllDocuments() {
    try {
        if (!checkAccess()) return;
        loadDocuments();
    } catch (error) {
        console.error('Ошибка в showAllDocuments:', error);
    }
}

function printSelectedDocuments() {
    try {
        if (!checkAccess()) return;
        alert('В полной версии системы здесь будет печать выбранных документов.');
    } catch (error) {
        console.error('Ошибка в printSelectedDocuments:', error);
    }
}

function deleteSelectedDocuments() {
    try {
        if (!checkAccess()) return;
        
        if (confirm('Вы действительно хотите удалить выбранные документы?')) {
            alert('В полной версии системы здесь будет удаление выбранных документов.');
        }
    } catch (error) {
        console.error('Ошибка в deleteSelectedDocuments:', error);
    }
}

function archiveOldDocuments() {
    try {
        if (!checkAccess()) return;
        
        if (confirm('Архивировать документы старше 3 месяцев?')) {
            alert('В полной версии системы здесь будет архивация старых документов.');
        }
    } catch (error) {
        console.error('Ошибка в archiveOldDocuments:', error);
    }
}

function exportStatsToCSV() {
    try {
        if (!checkAccess()) return;
        alert('В полной версии системы здесь будет экспорт статистики в CSV.');
    } catch (error) {
        console.error('Ошибка в exportStatsToCSV:', error);
    }
}

function exportStatsToPDF() {
    try {
        if (!checkAccess()) return;
        alert('В полной версии системы здесь будет экспорт отчета в PDF.');
    } catch (error) {
        console.error('Ошибка в exportStatsToPDF:', error);
    }
}

function printStats() {
    try {
        if (!checkAccess()) return;
        window.print();
    } catch (error) {
        console.error('Ошибка в printStats:', error);
    }
}

function emailReport() {
    try {
        if (!checkAccess()) return;
        alert('В полной версии системы здесь будет отправка отчета по email.');
    } catch (error) {
        console.error('Ошибка в emailReport:', error);
    }
}

function backupData() {
    try {
        if (!checkAccess()) return;
        
        const data = {
            documents: getDocuments(),
            settings: JSON.parse(localStorage.getItem(SETTINGS_KEY)) || {},
            profile: JSON.parse(localStorage.getItem(PROFILE_KEY)) || {},
            backupDate: new Date().toISOString()
        };
        
        const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
        const link = document.createElement('a');
        const url = URL.createObjectURL(blob);
        
        link.setAttribute('href', url);
        link.setAttribute('download', `backup_${new Date().toISOString().slice(0,10)}.json`);
        link.style.visibility = 'hidden';
        
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        
        alert('Резервная копия создана успешно!');
    } catch (error) {
        console.error('Ошибка в backupData:', error);
        alert('Ошибка при создании резервной копии');
    }
}

function restoreData() {
    try {
        if (!checkAccess()) return;
        
        const input = document.createElement('input');
        input.type = 'file';
        input.accept = '.json';
        
        input.onchange = function(event) {
            const file = event.target.files[0];
            const reader = new FileReader();
            
            reader.onload = function(e) {
                try {
                    const data = JSON.parse(e.target.result);
                    
                    if (confirm('Вы действительно хотите восстановить данные из резервной копии? Все текущие данные будут перезаписаны.')) {
                        if (data.documents) localStorage.setItem(DOCUMENTS_KEY, JSON.stringify(data.documents));
                        if (data.settings) localStorage.setItem(SETTINGS_KEY, JSON.stringify(data.settings));
                        if (data.profile) localStorage.setItem(PROFILE_KEY, JSON.stringify(data.profile));
                        
                        alert('Данные успешно восстановлены!');
                        window.location.reload();
                    }
                } catch (error) {
                    alert('Ошибка при чтении файла резервной копии: ' + error.message);
                }
            };
            
            reader.readAsText(file);
        };
        
        input.click();
    } catch (error) {
        console.error('Ошибка в restoreData:', error);
    }
}

function clearHistory() {
    try {
        if (!checkAccess()) return;
        
        if (confirm('Вы действительно хотите очистить всю историю документов?')) {
            localStorage.removeItem(DOCUMENTS_KEY);
            alert('История документов очищена!');
            if (document.getElementById('documentsList')) {
                loadDocuments();
            }
        }
    } catch (error) {
        console.error('Ошибка в clearHistory:', error);
    }
}

function exportAllData() {
    try {
        if (!checkAccess()) return;
        
        const data = {
            documents: getDocuments(),
            settings: JSON.parse(localStorage.getItem(SETTINGS_KEY)) || {},
            profile: JSON.parse(localStorage.getItem(PROFILE_KEY)) || {},
            exportDate: new Date().toISOString()
        };
        
        const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
        const link = document.createElement('a');
        const url = URL.createObjectURL(blob);
        
        link.setAttribute('href', url);
        link.setAttribute('download', `export_${new Date().toISOString().slice(0,10)}.json`);
        link.style.visibility = 'hidden';
        
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        
        alert('Все данные экспортированы успешно!');
    } catch (error) {
        console.error('Ошибка в exportAllData:', error);
        alert('Ошибка при экспорте данных');
    }
}

function showSystemInfo() {
    try {
        if (!checkAccess()) return;
        
        const info = `
            Система документооборота ООО "РЖД-ТехСервис"
            Версия: 2.0.0
            Дата сборки: 15.12.2025
            Пользователь: ${getUserData() ? getUserData().username : 'Неизвестный'}
            Всего документов: ${getDocuments().length}
            Размер данных: ${JSON.stringify(localStorage).length} байт
            Браузер: ${navigator.userAgent}
        `;
        
        alert(info);
    } catch (error) {
        console.error('Ошибка в showSystemInfo:', error);
    }
}

function checkForUpdates() {
    try {
        if (!checkAccess()) return;
        alert('Проверка обновлений...\nВаша система обновлена до последней версии.');
    } catch (error) {
        console.error('Ошибка в checkForUpdates:', error);
    }
}

function showLicense() {
    try {
        if (!checkAccess()) return;
        alert('Лицензионное соглашение\n\nООО "РЖД-ТехСервис"\nВсе права защищены.\n\nПрограммное обеспечение предоставляется "как есть".');
    } catch (error) {
        console.error('Ошибка в showLicense:', error);
    }
}

function showHelp() {
    try {
        if (!checkAccess()) return;
        alert('Справка по системе\n\nДля получения помощи обратитесь в техническую поддержку: support@rzd-techservice.ru');
    } catch (error) {
        console.error('Ошибка в showHelp:', error);
    }
}

// ==================== ИНИЦИАЛИЗАЦИЯ ====================

// Инициализация при загрузке страницы
document.addEventListener('DOMContentLoaded', function() {
    try {
        // Обновляем навигацию
        updateNavigation();
        
        // Защищаем страницы (кроме index.html)
        if (!window.location.pathname.includes('index.html')) {
            protectPage();
        }
        
        // Если мы на странице с формами, добавляем проверку на все кнопки
        if (!window.location.pathname.includes('index.html')) {
            // Блокируем кнопки если не авторизованы
            const buttons = document.querySelectorAll('button');
            buttons.forEach(button => {
                const originalOnClick = button.onclick;
                button.onclick = function() {
                    if (!checkAccess()) return false;
                    if (originalOnClick) {
                        return originalOnClick.call(this);
                    }
                };
            });
            
            // Блокируем ввод в формы если не авторизованы
            if (!checkSession()) {
                const inputs = document.querySelectorAll('input, select, textarea');
                inputs.forEach(input => {
                    input.disabled = true;
                });
            }
        }
        
        // Установка сегодняшней даты в соответствующие поля
        const today = new Date();
        const formattedDate = today.toLocaleDateString('ru-RU');
        
        if (document.getElementById('priceDate')) {
            const nextMonth = new Date(today);
            nextMonth.setMonth(nextMonth.getMonth() + 1);
            const nextMonthFormatted = nextMonth.toLocaleDateString('ru-RU');
            document.getElementById('priceDate').placeholder = `${formattedDate} - ${nextMonthFormatted}`;
        }
        
        if (document.getElementById('invoiceDate')) {
            document.getElementById('invoiceDate').placeholder = formattedDate;
        }
        
        if (document.getElementById('actDate')) {
            document.getElementById('actDate').placeholder = formattedDate;
        }
        
        // Запускаем проверку сессии каждую минуту
        setInterval(function() {
            if (!window.location.pathname.includes('index.html') && !checkSession()) {
                alert('Сессия истекла. Пожалуйста, войдите заново.');
                window.location.href = 'index.html';
            }
        }, 60000);
        
        // Автозагрузка данных для соответствующих страниц
        if (window.location.pathname.includes('history.html')) {
            loadDocuments();
        }
        
        if (window.location.pathname.includes('statistics.html')) {
            loadStatistics();
        }
        
        if (window.location.pathname.includes('settings.html')) {
            loadUserProfile();
            loadSystemSettings();
        }
    } catch (error) {
        console.error('Ошибка при инициализации:', error);
    }
});