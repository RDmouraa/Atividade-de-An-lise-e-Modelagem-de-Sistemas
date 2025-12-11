// ============================
// ARMAZENAMENTO LOCAL (SIMULA BANCO DE DADOS)
// ============================

// Dados iniciais (usuários pré-cadastrados)
const initialData = {
    users: [
        {
            id: 1,
            name: "Administrador",
            email: "admin@ecodenuncia.com",
            password: "123", // Em produção, usar hash!
            type: "admin"
        },
        {
            id: 2,
            name: "Usuário Teste",
            email: "usuario@teste.com",
            password: "123",
            type: "usuario"
        }
    ],
    reports: [
        {
            id: 1,
            userId: 2,
            userName: "Usuário Teste",
            title: "Desmatamento na Amazônia",
            description: "Área de floresta sendo desmatada ilegalmente",
            location: "Amazônia, Pará",
            status: "pendente",
            date: "2024-03-10",
            image: null
        },
        {
            id: 2,
            userId: 2,
            userName: "Usuário Teste",
            title: "Queimada em área protegida",
            description: "Fogo atingindo reserva ambiental",
            location: "Chapada dos Veadeiros, GO",
            status: "visto",
            date: "2024-03-09",
            image: null
        },
        {
            id: 3,
            userId: 2,
            userName: "Usuário Teste",
            title: "Extração ilegal de madeira",
            description: "Caminhões retirando árvores nativas",
            location: "Mata Atlântica, SP",
            status: "resolvido",
            date: "2024-03-05",
            image: null
        }
    ]
};

// Inicializar armazenamento local
function initStorage() {
    if (!localStorage.getItem('ecodenuncia_users')) {
        localStorage.setItem('ecodenuncia_users', JSON.stringify(initialData.users));
    }
    if (!localStorage.getItem('ecodenuncia_reports')) {
        localStorage.setItem('ecodenuncia_reports', JSON.stringify(initialData.reports));
    }
    if (!localStorage.getItem('ecodenuncia_nextReportId')) {
        localStorage.setItem('ecodenuncia_nextReportId', '4');
    }
    if (!localStorage.getItem('ecodenuncia_nextUserId')) {
        localStorage.setItem('ecodenuncia_nextUserId', '3');
    }
}

// ============================
// FUNÇÕES DE AUTENTICAÇÃO
// ============================

function login(email, password) {
    const users = JSON.parse(localStorage.getItem('ecodenuncia_users'));
    const user = users.find(u => u.email === email && u.password === password);
    
    if (user) {
        localStorage.setItem('currentUser', JSON.stringify({
            id: user.id,
            name: user.name,
            email: user.email,
            type: user.type
        }));
        return user;
    }
    return null;
}

function register(name, email, password, type) {
    const users = JSON.parse(localStorage.getItem('ecodenuncia_users'));
    
    // Verificar se email já existe
    if (users.find(u => u.email === email)) {
        return { error: "E-mail já cadastrado!" };
    }
    
    // Criar novo usuário
    const nextId = parseInt(localStorage.getItem('ecodenuncia_nextUserId'));
    const newUser = {
        id: nextId,
        name,
        email,
        password, // Em produção: hash da senha!
        type: type || "usuario"
    };
    
    users.push(newUser);
    localStorage.setItem('ecodenuncia_users', JSON.stringify(users));
    localStorage.setItem('ecodenuncia_nextUserId', (nextId + 1).toString());
    
    return newUser;
}

function logout() {
    localStorage.removeItem('currentUser');
    window.location.href = "index.html";
}

function getCurrentUser() {
    const user = localStorage.getItem('currentUser');
    return user ? JSON.parse(user) : null;
}

// ============================
// FUNÇÕES DE DENÚNCIAS
// ============================

function createReport(title, description, location, image = null) {
    const user = getCurrentUser();
    if (!user) return null;
    
    const reports = JSON.parse(localStorage.getItem('ecodenuncia_reports'));
    const nextId = parseInt(localStorage.getItem('ecodenuncia_nextReportId'));
    
    const newReport = {
        id: nextId,
        userId: user.id,
        userName: user.name,
        title,
        description,
        location,
        status: "pendente",
        date: new Date().toISOString().split('T')[0],
        image
    };
    
    reports.push(newReport);
    localStorage.setItem('ecodenuncia_reports', JSON.stringify(reports));
    localStorage.setItem('ecodenuncia_nextReportId', (nextId + 1).toString());
    
    return newReport;
}

function getUserReports() {
    const user = getCurrentUser();
    if (!user) return [];
    
    const reports = JSON.parse(localStorage.getItem('ecodenuncia_reports'));
    return reports.filter(r => r.userId === user.id);
}

function getAllReports() {
    return JSON.parse(localStorage.getItem('ecodenuncia_reports'));
}

function updateReportStatus(reportId, newStatus) {
    const reports = JSON.parse(localStorage.getItem('ecodenuncia_reports'));
    const reportIndex = reports.findIndex(r => r.id === reportId);
    
    if (reportIndex !== -1) {
        reports[reportIndex].status = newStatus;
        localStorage.setItem('ecodenuncia_reports', JSON.stringify(reports));
        return true;
    }
    return false;
}

// ============================
// INICIALIZAÇÃO DA PÁGINA
// ============================

document.addEventListener('DOMContentLoaded', function() {
    initStorage();
    
    // Página de Login/Registro
    if (document.getElementById('loginForm')) {
        const loginForm = document.getElementById('loginForm');
        const registerForm = document.getElementById('registerForm');
        
        loginForm.addEventListener('submit', function(e) {
            e.preventDefault();
            const email = document.getElementById('loginEmail').value;
            const password = document.getElementById('loginPassword').value;
            
            const user = login(email, password);
            if (user) {
                alert(`Bem-vindo, ${user.name}!`);
                window.location.href = "dashboard.html";
            } else {
                alert("E-mail ou senha incorretos!");
            }
        });
        
        registerForm.addEventListener('submit', function(e) {
            e.preventDefault();
            const name = document.getElementById('registerName').value;
            const email = document.getElementById('registerEmail').value;
            const password = document.getElementById('registerPassword').value;
            const type = document.getElementById('registerType').value;
            
            const result = register(name, email, password, type);
            if (result.error) {
                alert(result.error);
            } else {
                alert("Cadastro realizado com sucesso! Faça login.");
                document.getElementById('loginEmail').value = email;
                document.getElementById('loginPassword').value = "";
            }
        });
    }
    
    // Página Dashboard
    if (document.getElementById('reportsList')) {
        const user = getCurrentUser();
        if (!user) {
            window.location.href = "index.html";
            return;
        }
        
        // Mostrar nome do usuário
        document.getElementById('currentUser').textContent = `Olá, ${user.name}`;
        
        // Mostrar link admin se for admin
        if (user.type === 'admin') {
            document.getElementById('adminLink').style.display = 'block';
        }
        
        // Carregar denúncias
        loadUserReports();
    }
    
    // Página Admin
    if (document.getElementById('adminTable')) {
        const user = getCurrentUser();
        if (!user || user.type !== 'admin') {
            window.location.href = "index.html";
            return;
        }
        
        document.getElementById('currentUser').textContent = `Admin: ${user.name}`;
        loadAdminReports();
    }
});

// ============================
// FUNÇÕES DE CARREGAMENTO
// ============================

function loadUserReports(filter = 'all') {
    const reports = getUserReports();
    const container = document.getElementById('reportsList');
    
    if (!container) return;
    
    let filteredReports = reports;
    if (filter !== 'all') {
        filteredReports = reports.filter(r => r.status === filter);
    }
    
    if (filteredReports.length === 0) {
        container.innerHTML = '<p class="no-data">Nenhuma denúncia encontrada.</p>';
        return;
    }
    
    container.innerHTML = filteredReports.map(report => `
        <div class="report-card">
            <h3>${report.title}</h3>
            <p><strong>Local:</strong> ${report.location}</p>
            <p>${report.description}</p>
            <p><small>Data: ${report.date}</small></p>
            <span class="status status-${report.status}">${report.status.toUpperCase()}</span>
        </div>
    `).join('');
}

function loadAdminReports() {
    const reports = getAllReports();
    const container = document.getElementById('adminTable');
    
    if (!container) return;
    
    // Atualizar estatísticas
    document.getElementById('totalCount').textContent = reports.length;
    document.getElementById('pendenteCount').textContent = reports.filter(r => r.status === 'pendente').length;
    document.getElementById('vistoCount').textContent = reports.filter(r => r.status === 'visto').length;
    document.getElementById('resolvidoCount').textContent = reports.filter(r => r.status === 'resolvido').length;
    
    // Gerar tabela
    container.innerHTML = reports.map(report => `
        <tr>
            <td>#${report.id}</td>
            <td>${report.userName}</td>
            <td>${report.title}</td>
            <td>${report.location}</td>
            <td>${report.date}</td>
            <td><span class="status status-${report.status}">${report.status.toUpperCase()}</span></td>
            <td>
                <button onclick="changeStatus(${report.id}, 'pendente')" class="btn-small">🔄 Pendente</button>
                <button onclick="changeStatus(${report.id}, 'visto')" class="btn-small">👁️ Visto</button>
                <button onclick="changeStatus(${report.id}, 'resolvido')" class="btn-small">✅ Resolvido</button>
            </td>
        </tr>
    `).join('');
}

function changeStatus(reportId, newStatus) {
    if (updateReportStatus(reportId, newStatus)) {
        alert("Status atualizado com sucesso!");
        loadAdminReports();
    }
}

function filterReports(status) {
    // Ativar botão selecionado
    document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    event.target.classList.add('active');
    
    // Filtrar relatórios
    loadUserReports(status);
}

// Adicionar estilos para botões pequenos
const style = document.createElement('style');
style.textContent = `
    .btn-small {
        padding: 5px 10px;
        margin: 2px;
        font-size: 12px;
        border: none;
        border-radius: 4px;
        cursor: pointer;
    }
    .btn-small:nth-child(1) { background: #fff3cd; }
    .btn-small:nth-child(2) { background: #cce5ff; }
    .btn-small:nth-child(3) { background: #d4edda; }
    .no-data {
        grid-column: 1 / -1;
        text-align: center;
        padding: 40px;
        color: #666;
    }
`;
document.head.appendChild(style);