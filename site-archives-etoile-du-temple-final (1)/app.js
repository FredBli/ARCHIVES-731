// ===== SYSTÈME DE VALIDATION ET NETTOYAGE DES DATES =====
class DateValidator {
    static cleanDate(dateStr) {
        if (!dateStr || dateStr === 'Invalid Date' || dateStr === 'NaN/NaN/NaN') {
            return null;
        }
        
        // Nettoyer la chaîne
        let cleaned = String(dateStr).trim();
        
        // Si c'est déjà une date valide au format DD/MM/YYYY
        if (/^\d{1,2}\/\d{1,2}\/\d{4}$/.test(cleaned)) {
            const [day, month, year] = cleaned.split('/');
            const date = new Date(year, month - 1, day);
            if (date.getFullYear() == year && date.getMonth() == month - 1 && date.getDate() == day) {
                return cleaned;
            }
        }
        
        // Essayer différents formats
        const formats = [
            /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/,  // DD/MM/YYYY
            /^(\d{1,2})-(\d{1,2})-(\d{4})$/,   // DD-MM-YYYY
            /^(\d{4})-(\d{1,2})-(\d{1,2})$/,   // YYYY-MM-DD
            /^(\d{1,2})\.(\d{1,2})\.(\d{4})$/  // DD.MM.YYYY
        ];
        
        for (let format of formats) {
            const match = cleaned.match(format);
            if (match) {
                let day, month, year;
                if (format.source.startsWith('^(\\d{4})')) {
                    // Format YYYY-MM-DD
                    [, year, month, day] = match;
                } else {
                    // Formats DD/MM/YYYY, DD-MM-YYYY, DD.MM.YYYY
                    [, day, month, year] = match;
                }
                
                const date = new Date(year, month - 1, day);
                if (date.getFullYear() == year && date.getMonth() == month - 1 && date.getDate() == day) {
                    return `${String(day).padStart(2, '0')}/${String(month).padStart(2, '0')}/${year}`;
                }
            }
        }
        
        return null;
    }
    
    static validateAndCleanDate(dateStr) {
        const cleaned = this.cleanDate(dateStr);
        return cleaned || 'Date invalide';
    }
    
    static formatDateForDisplay(dateStr) {
        const cleaned = this.cleanDate(dateStr);
        if (!cleaned) return 'Date invalide';
        
        const [day, month, year] = cleaned.split('/');
        const date = new Date(year, month - 1, day);
        
        return date.toLocaleDateString('fr-FR', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric'
        });
    }
}

// ===== SYSTÈME DE CLASSIFICATION DES DOCUMENTS =====
class DocumentClassifier {
    static typeToCategory = {
        // Planches d'apprenti
        'planche d\'apprenti': 'planche_apprenti',
        'planche apprenti': 'planche_apprenti',
        'planches d\'apprenti': 'planche_apprenti',
        'planches apprenti': 'planche_apprenti',
        
        // Planches de compagnon
        'planche de compagnon': 'planche_compagnon',
        'planche compagnon': 'planche_compagnon',
        'planches de compagnon': 'planche_compagnon',
        'planches compagnon': 'planche_compagnon',
        
        // Planches de maître
        'planche de maître': 'planche_maitre',
        'planche de maitre': 'planche_maitre',
        'planche maitre': 'planche_maitre',
        'planche maître': 'planche_maitre',
        'planches de maître': 'planche_maitre',
        'planches de maitre': 'planche_maitre',
        'planches maitre': 'planche_maitre',
        'planches maître': 'planche_maitre',
        
        // Planches tracées
        'planche tracée': 'planche_tracee',
        'planche tracee': 'planche_tracee',
        'planches tracées': 'planche_tracee',
        'planches tracees': 'planche_tracee',
        
        // Mots de l'orateur
        'mot de l\'orateur': 'mot_orateur',
        'mot de l orateur': 'mot_orateur',
        'mot orateur': 'mot_orateur',
        'mots de l\'orateur': 'mot_orateur',
        'mots de l orateur': 'mot_orateur',
        'mots orateur': 'mot_orateur',
        
        // Rituels
        'rituel': 'rituel',
        'rituels': 'rituel'
    };
    
    static mapTypeToCategory(type, accessLevel = 1) {
        if (!type || type.trim() === '') {
            console.warn('⚠️ Type vide reçu dans mapTypeToCategory');
            return 'autre';
        }
        
        const normalizedType = type.toLowerCase().trim();
        console.log(`🔍 Classification: "${type}" -> "${normalizedType}" (niveau ${accessLevel})`);
        
        // Recherche directe
        if (this.typeToCategory[normalizedType]) {
            let category = this.typeToCategory[normalizedType];
            
            // Ajouter le niveau pour certaines catégories
            if (category === 'planche_tracee' || category === 'mot_orateur' || category === 'rituel') {
                category += `_${accessLevel}`;
            } else if (category === 'planche_maitre' && accessLevel === 1) {
                category = 'planche_maitre_1';
            }
            
            console.log(`✅ Catégorie trouvée: ${category}`);
            return category;
        }
        
        // Recherche partielle
        for (const [key, value] of Object.entries(this.typeToCategory)) {
            if (normalizedType.includes(key) || key.includes(normalizedType)) {
                let category = value;
                
                if (category === 'planche_tracee' || category === 'mot_orateur' || category === 'rituel') {
                    category += `_${accessLevel}`;
                } else if (category === 'planche_maitre' && accessLevel === 1) {
                    category = 'planche_maitre_1';
                }
                
                console.log(`✅ Catégorie trouvée par recherche partielle: ${category}`);
                return category;
            }
        }
        
        console.warn(`⚠️ Aucune catégorie trouvée pour: "${type}"`);
        return 'autre';
    }
    
    static validateAndFixDocument(doc) {
        // Nettoyer la date
        if (doc.date) {
            doc.date = DateValidator.validateAndCleanDate(doc.date);
        }
        
        // Nettoyer et classifier le type
        if (doc.type && doc.type !== 'Non défini') {
            doc.category = this.mapTypeToCategory(doc.type, doc.accessLevel || 1);
        } else {
            doc.category = 'autre';
        }
        
        // S'assurer que tous les champs requis existent
        doc.id = doc.id || Date.now() + Math.random();
        doc.title = doc.title || 'Document sans titre';
        doc.speaker = doc.speaker || 'Inconnu';
        doc.accessLevel = doc.accessLevel || 1;
        doc.url = doc.url || '';
        
        return doc;
    }
}

// ===== VARIABLES GLOBALES =====
let currentUser = null;
let adherents = [];
let documents = [];
let mediaItems = [];
let histoireContent = "L'histoire de notre Respectable Loge sera bientôt disponible ici...";

// ===== FONCTIONS DE SAUVEGARDE ET CHARGEMENT =====
function saveData() {
    try {
        // Nettoyer les données avant sauvegarde
        const cleanedDocuments = documents.map(doc => DocumentClassifier.validateAndFixDocument({...doc}));
        const cleanedAdherents = adherents.map(adh => ({
            ...adh,
            dateNaissance: DateValidator.validateAndCleanDate(adh.dateNaissance)
        }));
        
        localStorage.setItem('adherents', JSON.stringify(cleanedAdherents));
        localStorage.setItem('documents', JSON.stringify(cleanedDocuments));
        localStorage.setItem('mediaItems', JSON.stringify(mediaItems));
        localStorage.setItem('histoireContent', histoireContent);
        
        // Sauvegarder le logo
        const logoImg = document.getElementById('logoImage');
        if (logoImg && logoImg.src && !logoImg.classList.contains('hidden')) {
            localStorage.setItem('logoUrl', logoImg.src);
        }
        
        console.log('✅ Données sauvegardées avec succès');
    } catch (error) {
        console.error('❌ Erreur lors de la sauvegarde:', error);
    }
}

function loadSavedData() {
    try {
        // Charger et nettoyer les adhérents
        const savedAdherents = localStorage.getItem('adherents');
        if (savedAdherents) {
            adherents = JSON.parse(savedAdherents).map(adh => ({
                ...adh,
                dateNaissance: DateValidator.validateAndCleanDate(adh.dateNaissance)
            }));
        }
        
        // Charger et nettoyer les documents
        const savedDocuments = localStorage.getItem('documents');
        if (savedDocuments) {
            documents = JSON.parse(savedDocuments).map(doc => DocumentClassifier.validateAndFixDocument({...doc}));
        }
        
        // Charger les médias
        const savedMedia = localStorage.getItem('mediaItems');
        if (savedMedia) {
            mediaItems = JSON.parse(savedMedia);
        }
        
        // Charger l'histoire
        const savedHistoire = localStorage.getItem('histoireContent');
        if (savedHistoire) {
            histoireContent = savedHistoire;
        }
        
        // Charger le logo
        const savedLogoUrl = localStorage.getItem('logoUrl');
        if (savedLogoUrl) {
            const logoImg = document.getElementById('logoImage');
            const addLogoBtn = document.getElementById('addLogoBtn');
            if (logoImg && addLogoBtn) {
                logoImg.src = savedLogoUrl;
                logoImg.classList.remove('hidden');
                addLogoBtn.classList.add('hidden');
            }
        }
        
        console.log('✅ Données chargées avec succès');
        console.log(`📊 Adhérents: ${adherents.length}, Documents: ${documents.length}, Médias: ${mediaItems.length}`);
    } catch (error) {
        console.error('❌ Erreur lors du chargement:', error);
    }
}

// ===== FONCTIONS D'AUTHENTIFICATION =====
function login(matricule, password) {
    // Admin
    if (matricule === 'B731' && password === '05051955') {
        return {
            matricule: 'B731',
            nom: 'Administrateur',
            prenom: 'Système',
            grade: 'ADMIN',
            accessLevel: 4
        };
    }
    
    // Rechercher l'adhérent
    const adherent = adherents.find(a => a.matricule === matricule);
    if (!adherent) {
        return null;
    }
    
    // Vérifier le mot de passe (date de naissance)
    const cleanedPassword = DateValidator.cleanDate(password);
    const cleanedAdherentDate = DateValidator.cleanDate(adherent.dateNaissance);
    
    if (cleanedPassword && cleanedAdherentDate && cleanedPassword === cleanedAdherentDate) {
        return adherent;
    }
    
    return null;
}

function logout() {
    currentUser = null;
    
    // Masquer les onglets
    document.querySelectorAll('.nav-tab').forEach(tab => {
        if (tab.id !== 'homeTab') {
            tab.disabled = true;
        }
    });
    
    // Masquer l'onglet admin
    document.getElementById('adminTab').classList.add('hidden');
    
    // Masquer les cartes
    document.getElementById('degreeCards').classList.add('hidden');
    
    // Afficher le bouton de connexion
    document.getElementById('loginBtn').style.display = 'block';
    
    // Retourner à l'accueil
    showPage('homePage');
    setActiveTab('homeTab');
}

// ===== FONCTIONS DE NAVIGATION =====
function showPage(pageId) {
    document.querySelectorAll('.page-content').forEach(page => {
        page.classList.add('hidden');
    });
    document.getElementById(pageId).classList.remove('hidden');
}

function setActiveTab(tabId) {
    document.querySelectorAll('.nav-tab').forEach(tab => {
        tab.classList.remove('active');
    });
    document.getElementById(tabId).classList.add('active');
}

// ===== FONCTIONS DE GESTION DES DOCUMENTS =====
function getDocumentsByCategory(category, level) {
    return documents.filter(doc => {
        // Vérifier la correspondance de catégorie
        const categoryMatch = doc.category === category;
        
        // Vérifier le niveau d'accès
        const levelMatch = doc.accessLevel <= level;
        
        console.log(`🔍 Document: ${doc.title}, Catégorie: ${doc.category}, Niveau: ${doc.accessLevel}, Match: ${categoryMatch && levelMatch}`);
        
        return categoryMatch && levelMatch;
    });
}

function getAdherentsByLevel(level) {
    return adherents.filter(adh => adh.accessLevel === level);
}

function displayDocuments(category, level, title) {
    const docs = getDocumentsByCategory(category, level);
    const documentList = document.getElementById('documentList');
    const documentListTitle = document.getElementById('documentListTitle');
    
    documentListTitle.textContent = title;
    
    if (docs.length === 0) {
        documentList.innerHTML = '<p class="text-gray-600 text-center py-8">Aucun document disponible dans cette catégorie.</p>';
    } else {
        documentList.innerHTML = docs.map(doc => `
            <div class="document-item bg-white border border-gray-200 rounded-lg p-6 hover:shadow-lg transition-all duration-200">
                <div class="flex justify-between items-start">
                    <div class="flex-1">
                        <h3 class="text-xl font-semibold text-gray-800 mb-2">${doc.title}</h3>
                        <div class="text-sm text-gray-600 space-y-1">
                            <p><i data-lucide="user" class="w-4 h-4 inline mr-2"></i><strong>Conférencier:</strong> ${doc.speaker}</p>
                            <p><i data-lucide="calendar" class="w-4 h-4 inline mr-2"></i><strong>Date:</strong> ${DateValidator.formatDateForDisplay(doc.date)}</p>
                            <p><i data-lucide="tag" class="w-4 h-4 inline mr-2"></i><strong>Type:</strong> ${doc.type}</p>
                        </div>
                    </div>
                    ${doc.url ? `
                        <a href="${doc.url}" target="_blank" class="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition-colors duration-200 ml-4">
                            <i data-lucide="external-link" class="w-4 h-4 inline mr-2"></i>
                            Consulter
                        </a>
                    ` : ''}
                </div>
            </div>
        `).join('');
        
        // Réinitialiser les icônes Lucide
        lucide.createIcons();
    }
    
    showPage('documentListPage');
}

function displayAdherents(level, title) {
    const adhs = getAdherentsByLevel(level);
    const documentList = document.getElementById('documentList');
    const documentListTitle = document.getElementById('documentListTitle');
    
    documentListTitle.textContent = title;
    
    if (adhs.length === 0) {
        documentList.innerHTML = '<p class="text-gray-600 text-center py-8">Aucun adhérent dans cette catégorie.</p>';
    } else {
        documentList.innerHTML = adhs.map(adh => `
            <div class="document-item bg-white border border-gray-200 rounded-lg p-6">
                <div class="flex items-center">
                    <div class="bg-blue-100 p-3 rounded-full mr-4">
                        <i data-lucide="user" class="w-6 h-6 text-blue-600"></i>
                    </div>
                    <div class="flex-1">
                        <h3 class="text-xl font-semibold text-gray-800">${adh.prenom} ${adh.nom}</h3>
                        <div class="text-sm text-gray-600 space-y-1">
                            <p><strong>Matricule:</strong> ${adh.matricule}</p>
                            <p><strong>Grade:</strong> ${adh.grade}</p>
                            ${adh.email ? `<p><strong>Email:</strong> <a href="mailto:${adh.email}" class="text-blue-600 hover:underline">${adh.email}</a></p>` : ''}
                            ${adh.portable ? `<p><strong>Portable:</strong> ${adh.portable}</p>` : ''}
                        </div>
                    </div>
                </div>
            </div>
        `).join('');
        
        // Réinitialiser les icônes Lucide
        lucide.createIcons();
    }
    
    showPage('documentListPage');
}

// ===== FONCTIONS D'IMPORT =====
function importDocuments(csvContent) {
    const lines = csvContent.split('\n').filter(line => line.trim());
    if (lines.length < 2) {
        throw new Error('Le fichier CSV doit contenir au moins une ligne d\'en-tête et une ligne de données');
    }
    
    const headers = lines[0].split(',').map(h => h.trim().replace(/"/g, ''));
    console.log('📋 En-têtes détectés:', headers);
    
    const errors = [];
    let imported = 0;
    
    for (let i = 1; i < lines.length; i++) {
        const line = lines[i].trim();
        if (!line) continue;
        
        const values = line.split(',').map(v => v.trim().replace(/"/g, ''));
        
        try {
            const doc = {};
            headers.forEach((header, index) => {
                const value = values[index] || '';
                switch (header.toLowerCase()) {
                    case 'nom':
                    case 'titre':
                        doc.title = value;
                        break;
                    case 'niveau d\'accès':
                    case 'niveau d\'acces':
                    case 'niveau':
                        doc.accessLevel = parseInt(value) || 1;
                        break;
                    case 'type':
                    case 'type de document':
                        doc.type = value || 'Non défini';
                        break;
                    case 'conférencier':
                    case 'conferencier':
                    case 'orateur':
                        doc.speaker = value || 'Inconnu';
                        break;
                    case 'date':
                        doc.date = DateValidator.validateAndCleanDate(value);
                        break;
                    case 'lien':
                    case 'url':
                        doc.url = value;
                        break;
                }
            });
            
            // Validation
            if (!doc.title) {
                errors.push(`Ligne ${i + 1}: Titre manquant`);
                continue;
            }
            
            // Classification automatique
            doc.category = DocumentClassifier.mapTypeToCategory(doc.type, doc.accessLevel);
            doc.id = Date.now() + Math.random();
            
            documents.push(doc);
            imported++;
            
            console.log(`✅ Document importé: ${doc.title} (${doc.type} -> ${doc.category})`);
            
        } catch (error) {
            errors.push(`Ligne ${i + 1}: ${error.message}`);
        }
    }
    
    if (errors.length > 0) {
        console.warn('⚠️ Erreurs d\'import:', errors);
    }
    
    saveData();
    return { imported, errors };
}

function importAdherents(csvContent) {
    const lines = csvContent.split('\n').filter(line => line.trim());
    if (lines.length < 2) {
        throw new Error('Le fichier CSV doit contenir au moins une ligne d\'en-tête et une ligne de données');
    }
    
    const headers = lines[0].split(',').map(h => h.trim().replace(/"/g, ''));
    console.log('📋 En-têtes détectés:', headers);
    
    const errors = [];
    let imported = 0;
    
    for (let i = 1; i < lines.length; i++) {
        const line = lines[i].trim();
        if (!line) continue;
        
        const values = line.split(',').map(v => v.trim().replace(/"/g, ''));
        
        try {
            const adherent = {};
            headers.forEach((header, index) => {
                const value = values[index] || '';
                switch (header.toLowerCase()) {
                    case 'nom':
                        adherent.nom = value;
                        break;
                    case 'prénom':
                    case 'prenom':
                        adherent.prenom = value;
                        break;
                    case 'matricule':
                    case 'n° matricule':
                    case 'numero matricule':
                        adherent.matricule = value;
                        break;
                    case 'grade':
                        adherent.grade = value;
                        // Déterminer le niveau d'accès basé sur le grade
                        if (value.toLowerCase().includes('apprenti')) {
                            adherent.accessLevel = 1;
                        } else if (value.toLowerCase().includes('compagnon')) {
                            adherent.accessLevel = 2;
                        } else if (value.toLowerCase().includes('maître') || value.toLowerCase().includes('maitre')) {
                            adherent.accessLevel = 3;
                        } else {
                            adherent.accessLevel = 1;
                        }
                        break;
                    case 'date de naissance':
                    case 'date naissance':
                    case 'naissance':
                        adherent.dateNaissance = DateValidator.validateAndCleanDate(value);
                        break;
                    case 'portable':
                    case 'téléphone':
                    case 'telephone':
                    case 'n° portable':
                        adherent.portable = value;
                        break;
                    case 'email':
                    case 'e-mail':
                    case 'mail':
                        adherent.email = value;
                        break;
                }
            });
            
            // Validation
            if (!adherent.nom || !adherent.prenom || !adherent.matricule) {
                errors.push(`Ligne ${i + 1}: Champs obligatoires manquants (nom, prénom, matricule)`);
                continue;
            }
            
            adherent.id = Date.now() + Math.random();
            adherents.push(adherent);
            imported++;
            
            console.log(`✅ Adhérent importé: ${adherent.prenom} ${adherent.nom} (${adherent.grade})`);
            
        } catch (error) {
            errors.push(`Ligne ${i + 1}: ${error.message}`);
        }
    }
    
    if (errors.length > 0) {
        console.warn('⚠️ Erreurs d\'import:', errors);
    }
    
    saveData();
    return { imported, errors };
}

// ===== FONCTIONS D'ADMINISTRATION =====
function showAdminSection(section) {
    const adminContent = document.getElementById('adminContent');
    
    // Mettre à jour les boutons de navigation
    document.querySelectorAll('.admin-nav-btn').forEach(btn => {
        btn.classList.remove('bg-blue-600', 'text-white');
        btn.classList.add('bg-gray-200', 'text-gray-700');
    });
    
    switch (section) {
        case 'adherents':
            document.getElementById('adminAdherentsBtn').classList.remove('bg-gray-200', 'text-gray-700');
            document.getElementById('adminAdherentsBtn').classList.add('bg-blue-600', 'text-white');
            showAdherentsAdmin();
            break;
        case 'documents':
            document.getElementById('adminDocumentsBtn').classList.remove('bg-gray-200', 'text-gray-700');
            document.getElementById('adminDocumentsBtn').classList.add('bg-blue-600', 'text-white');
            showDocumentsAdmin();
            break;
        case 'histoire':
            document.getElementById('adminHistoireBtn').classList.remove('bg-gray-200', 'text-gray-700');
            document.getElementById('adminHistoireBtn').classList.add('bg-blue-600', 'text-white');
            showHistoireAdmin();
            break;
        case 'media':
            document.getElementById('adminMediaBtn').classList.remove('bg-gray-200', 'text-gray-700');
            document.getElementById('adminMediaBtn').classList.add('bg-blue-600', 'text-white');
            showMediaAdmin();
            break;
    }
}

function showAdherentsAdmin() {
    const adminContent = document.getElementById('adminContent');
    adminContent.innerHTML = `
        <div class="space-y-6">
            <div class="flex justify-between items-center">
                <h3 class="text-2xl font-bold text-gray-800">Gestion des Adhérents</h3>
                <div class="space-x-4">
                    <button id="addAdherentBtn" class="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg transition-colors duration-200">
                        <i data-lucide="plus" class="w-4 h-4 inline mr-2"></i>
                        Ajouter
                    </button>
                    <button id="importAdherentsBtn" class="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition-colors duration-200">
                        <i data-lucide="upload" class="w-4 h-4 inline mr-2"></i>
                        Importer CSV
                    </button>
                    <button id="exportAdherentsBtn" class="bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-lg transition-colors duration-200">
                        <i data-lucide="download" class="w-4 h-4 inline mr-2"></i>
                        Exporter CSV
                    </button>
                </div>
            </div>
            
            <div class="bg-white rounded-lg shadow-lg overflow-hidden">
                <table class="w-full">
                    <thead class="bg-gray-50">
                        <tr>
                            <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Nom</th>
                            <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Matricule</th>
                            <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Grade</th>
                            <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date Naissance</th>
                            <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                        </tr>
                    </thead>
                    <tbody id="adherentsTableBody" class="bg-white divide-y divide-gray-200">
                        ${adherents.map(adh => `
                            <tr>
                                <td class="px-6 py-4 whitespace-nowrap">
                                    <div class="text-sm font-medium text-gray-900">${adh.prenom} ${adh.nom}</div>
                                    ${adh.email ? `<div class="text-sm text-gray-500">${adh.email}</div>` : ''}
                                </td>
                                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">${adh.matricule}</td>
                                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">${adh.grade}</td>
                                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">${DateValidator.formatDateForDisplay(adh.dateNaissance)}</td>
                                <td class="px-6 py-4 whitespace-nowrap text-sm font-medium space-x-2">
                                    <button onclick="editAdherent('${adh.id}')" class="text-blue-600 hover:text-blue-900">
                                        <i data-lucide="edit" class="w-4 h-4"></i>
                                    </button>
                                    <button onclick="deleteAdherent('${adh.id}')" class="text-red-600 hover:text-red-900">
                                        <i data-lucide="trash-2" class="w-4 h-4"></i>
                                    </button>
                                </td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            </div>
            
            <input type="file" id="adherentsFileInput" accept=".csv" class="hidden">
        </div>
    `;
    
    // Réinitialiser les icônes Lucide
    lucide.createIcons();
    
    // Ajouter les event listeners
    document.getElementById('importAdherentsBtn').addEventListener('click', () => {
        document.getElementById('adherentsFileInput').click();
    });
    
    document.getElementById('adherentsFileInput').addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (e) => {
                try {
                    const result = importAdherents(e.target.result);
                    alert(`Import terminé: ${result.imported} adhérents importés${result.errors.length > 0 ? `, ${result.errors.length} erreurs` : ''}`);
                    showAdherentsAdmin(); // Rafraîchir la liste
                } catch (error) {
                    alert('Erreur lors de l\'import: ' + error.message);
                }
            };
            reader.readAsText(file);
        }
    });
}

function showDocumentsAdmin() {
    const adminContent = document.getElementById('adminContent');
    adminContent.innerHTML = `
        <div class="space-y-6">
            <div class="flex justify-between items-center">
                <h3 class="text-2xl font-bold text-gray-800">Gestion des Documents</h3>
                <div class="space-x-4">
                    <button id="addDocumentBtn" class="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg transition-colors duration-200">
                        <i data-lucide="plus" class="w-4 h-4 inline mr-2"></i>
                        Ajouter
                    </button>
                    <button id="importDocumentsBtn" class="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition-colors duration-200">
                        <i data-lucide="upload" class="w-4 h-4 inline mr-2"></i>
                        Importer CSV
                    </button>
                    <button id="exportDocumentsBtn" class="bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-lg transition-colors duration-200">
                        <i data-lucide="download" class="w-4 h-4 inline mr-2"></i>
                        Exporter CSV
                    </button>
                </div>
            </div>
            
            <div class="bg-white rounded-lg shadow-lg overflow-hidden">
                <table class="w-full">
                    <thead class="bg-gray-50">
                        <tr>
                            <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Titre</th>
                            <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Type</th>
                            <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Conférencier</th>
                            <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                            <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Niveau</th>
                            <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                        </tr>
                    </thead>
                    <tbody id="documentsTableBody" class="bg-white divide-y divide-gray-200">
                        ${documents.map(doc => `
                            <tr>
                                <td class="px-6 py-4">
                                    <div class="text-sm font-medium text-gray-900">${doc.title}</div>
                                    ${doc.url ? `<div class="text-sm text-blue-600"><i data-lucide="link" class="w-3 h-3 inline mr-1"></i>Lien disponible</div>` : ''}
                                </td>
                                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">${doc.type}</td>
                                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">${doc.speaker}</td>
                                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">${DateValidator.formatDateForDisplay(doc.date)}</td>
                                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">${doc.accessLevel}${doc.accessLevel === 1 ? 'er' : 'ème'} Degré</td>
                                <td class="px-6 py-4 whitespace-nowrap text-sm font-medium space-x-2">
                                    <button onclick="editDocument('${doc.id}')" class="text-blue-600 hover:text-blue-900">
                                        <i data-lucide="edit" class="w-4 h-4"></i>
                                    </button>
                                    <button onclick="deleteDocument('${doc.id}')" class="text-red-600 hover:text-red-900">
                                        <i data-lucide="trash-2" class="w-4 h-4"></i>
                                    </button>
                                </td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            </div>
            
            <input type="file" id="documentsFileInput" accept=".csv" class="hidden">
        </div>
    `;
    
    // Réinitialiser les icônes Lucide
    lucide.createIcons();
    
    // Ajouter les event listeners
    document.getElementById('importDocumentsBtn').addEventListener('click', () => {
        document.getElementById('documentsFileInput').click();
    });
    
    document.getElementById('documentsFileInput').addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (e) => {
                try {
                    const result = importDocuments(e.target.result);
                    alert(`Import terminé: ${result.imported} documents importés${result.errors.length > 0 ? `, ${result.errors.length} erreurs` : ''}`);
                    showDocumentsAdmin(); // Rafraîchir la liste
                } catch (error) {
                    alert('Erreur lors de l\'import: ' + error.message);
                }
            };
            reader.readAsText(file);
        }
    });
}

function showHistoireAdmin() {
    const adminContent = document.getElementById('adminContent');
    adminContent.innerHTML = `
        <div class="space-y-6">
            <div class="flex justify-between items-center">
                <h3 class="text-2xl font-bold text-gray-800">Gestion de l'Histoire</h3>
                <button id="saveHistoireBtn" class="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition-colors duration-200">
                    <i data-lucide="save" class="w-4 h-4 inline mr-2"></i>
                    Sauvegarder
                </button>
            </div>
            
            <div class="bg-white rounded-lg shadow-lg p-6">
                <textarea id="histoireTextarea" class="w-full h-96 p-4 border border-gray-300 rounded-lg focus:outline-none focus:border-blue-500" placeholder="Rédigez l'histoire de l'Etoile du Temple...">${histoireContent}</textarea>
            </div>
        </div>
    `;
    
    // Réinitialiser les icônes Lucide
    lucide.createIcons();
    
    // Ajouter l'event listener pour la sauvegarde
    document.getElementById('saveHistoireBtn').addEventListener('click', () => {
        histoireContent = document.getElementById('histoireTextarea').value;
        saveData();
        alert('Histoire sauvegardée avec succès !');
        
        // Mettre à jour la page Histoire
        document.getElementById('histoireContent').innerHTML = `<p class="text-gray-600 text-lg leading-relaxed">${histoireContent}</p>`;
    });
}

function showMediaAdmin() {
    const adminContent = document.getElementById('adminContent');
    adminContent.innerHTML = `
        <div class="space-y-6">
            <div class="flex justify-between items-center">
                <h3 class="text-2xl font-bold text-gray-800">Gestion des Médias</h3>
                <button id="addMediaItemBtn" class="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg transition-colors duration-200">
                    <i data-lucide="plus" class="w-4 h-4 inline mr-2"></i>
                    Ajouter Média
                </button>
            </div>
            
            <div class="grid gap-4">
                ${mediaItems.length === 0 ? 
                    '<p class="text-gray-600 text-center py-8">Aucun média disponible.</p>' :
                    mediaItems.map(media => `
                        <div class="bg-white rounded-lg shadow-lg p-6 flex justify-between items-center">
                            <div>
                                <h4 class="text-lg font-semibold text-gray-800">${media.title}</h4>
                                <p class="text-sm text-gray-600">${media.type === 'photo' ? '📷 Photo' : '🎥 Vidéo'}</p>
                                <a href="${media.url}" target="_blank" class="text-blue-600 hover:underline text-sm">Voir le média</a>
                            </div>
                            <div class="space-x-2">
                                <button onclick="editMedia('${media.id}')" class="text-blue-600 hover:text-blue-900">
                                    <i data-lucide="edit" class="w-4 h-4"></i>
                                </button>
                                <button onclick="deleteMedia('${media.id}')" class="text-red-600 hover:text-red-900">
                                    <i data-lucide="trash-2" class="w-4 h-4"></i>
                                </button>
                            </div>
                        </div>
                    `).join('')
                }
            </div>
        </div>
    `;
    
    // Réinitialiser les icônes Lucide
    lucide.createIcons();
    
    // Ajouter l'event listener
    document.getElementById('addMediaItemBtn').addEventListener('click', () => {
        showMediaModal();
    });
}

// ===== FONCTIONS MODALES =====
function showMediaModal(mediaId = null) {
    const media = mediaId ? mediaItems.find(m => m.id === mediaId) : null;
    
    const modalHtml = `
        <div id="mediaModal" class="modal fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div class="bg-white rounded-2xl p-8 max-w-md w-full mx-4 shadow-2xl">
                <h3 class="text-2xl font-bold text-gray-800 mb-6 text-center">${media ? 'Modifier' : 'Ajouter'} un Média</h3>
                <form id="mediaForm">
                    <div class="mb-4">
                        <label class="block text-gray-700 text-sm font-bold mb-2">Titre</label>
                        <input type="text" id="mediaTitle" class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:border-blue-500" value="${media ? media.title : ''}" required>
                    </div>
                    <div class="mb-4">
                        <label class="block text-gray-700 text-sm font-bold mb-2">Type</label>
                        <select id="mediaType" class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:border-blue-500" required>
                            <option value="photo" ${media && media.type === 'photo' ? 'selected' : ''}>Photo</option>
                            <option value="video" ${media && media.type === 'video' ? 'selected' : ''}>Vidéo</option>
                        </select>
                    </div>
                    <div class="mb-6">
                        <label class="block text-gray-700 text-sm font-bold mb-2">URL Google Drive</label>
                        <input type="url" id="mediaUrl" class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:border-blue-500" value="${media ? media.url : ''}" required>
                        <p class="text-sm text-gray-600 mt-2">Assurez-vous que le fichier est partagé publiquement</p>
                    </div>
                    <div class="flex space-x-4">
                        <button type="submit" class="flex-1 bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-lg font-semibold transition-colors duration-200">
                            ${media ? 'Modifier' : 'Ajouter'}
                        </button>
                        <button type="button" id="cancelMediaBtn" class="flex-1 bg-gray-300 hover:bg-gray-400 text-gray-700 py-3 rounded-lg font-semibold transition-colors duration-200">
                            Annuler
                        </button>
                    </div>
                </form>
            </div>
        </div>
    `;
    
    document.body.insertAdjacentHTML('beforeend', modalHtml);
    
    // Event listeners
    document.getElementById('mediaForm').addEventListener('submit', (e) => {
        e.preventDefault();
        
        const title = document.getElementById('mediaTitle').value;
        const type = document.getElementById('mediaType').value;
        const url = document.getElementById('mediaUrl').value;
        
        if (media) {
            // Modifier
            media.title = title;
            media.type = type;
            media.url = url;
        } else {
            // Ajouter
            mediaItems.push({
                id: Date.now().toString(),
                title,
                type,
                url
            });
        }
        
        saveData();
        document.getElementById('mediaModal').remove();
        showMediaAdmin();
        updateMediaPage();
    });
    
    document.getElementById('cancelMediaBtn').addEventListener('click', () => {
        document.getElementById('mediaModal').remove();
    });
}

function updateMediaPage() {
    const mediaList = document.getElementById('mediaList');
    
    if (mediaItems.length === 0) {
        mediaList.innerHTML = '<p class="text-gray-600 text-center py-8">Aucun média disponible pour le moment.</p>';
    } else {
        mediaList.innerHTML = mediaItems.map(media => `
            <div class="media-item bg-white border border-gray-200 rounded-lg p-6 hover:shadow-lg transition-all duration-200 cursor-pointer" onclick="window.open('${media.url}', '_blank')">
                <div class="flex items-center">
                    <div class="bg-blue-100 p-3 rounded-full mr-4">
                        <i data-lucide="${media.type === 'photo' ? 'camera' : 'video'}" class="w-6 h-6 text-blue-600"></i>
                    </div>
                    <div class="flex-1">
                        <h3 class="text-xl font-semibold text-gray-800">${media.title}</h3>
                        <p class="text-sm text-gray-600">${media.type === 'photo' ? '📷 Photo' : '🎥 Vidéo'}</p>
                    </div>
                    <div class="text-blue-600">
                        <i data-lucide="external-link" class="w-5 h-5"></i>
                    </div>
                </div>
            </div>
        `).join('');
        
        // Réinitialiser les icônes Lucide
        lucide.createIcons();
    }
}

// ===== FONCTIONS UTILITAIRES =====
function editAdherent(id) {
    // Fonction pour éditer un adhérent (à implémenter)
    console.log('Éditer adhérent:', id);
}

function deleteAdherent(id) {
    if (confirm('Êtes-vous sûr de vouloir supprimer cet adhérent ?')) {
        adherents = adherents.filter(a => a.id !== id);
        saveData();
        showAdherentsAdmin();
    }
}

function editDocument(id) {
    // Fonction pour éditer un document (à implémenter)
    console.log('Éditer document:', id);
}

function deleteDocument(id) {
    if (confirm('Êtes-vous sûr de vouloir supprimer ce document ?')) {
        documents = documents.filter(d => d.id !== id);
        saveData();
        showDocumentsAdmin();
    }
}

function editMedia(id) {
    showMediaModal(id);
}

function deleteMedia(id) {
    if (confirm('Êtes-vous sûr de vouloir supprimer ce média ?')) {
        mediaItems = mediaItems.filter(m => m.id !== id);
        saveData();
        showMediaAdmin();
        updateMediaPage();
    }
}

// ===== INITIALISATION =====
document.addEventListener('DOMContentLoaded', function() {
    console.log('🚀 Initialisation de l\'application...');
    
    // Charger les données sauvegardées
    loadSavedData();
    
    // Event listeners pour la navigation
    document.getElementById('homeTab').addEventListener('click', () => {
        showPage('homePage');
        setActiveTab('homeTab');
    });
    
    document.getElementById('apprentiTab').addEventListener('click', () => {
        if (currentUser && currentUser.accessLevel >= 1) {
            showPage('homePage');
            setActiveTab('apprentiTab');
        }
    });
    
    document.getElementById('compagnonTab').addEventListener('click', () => {
        if (currentUser && currentUser.accessLevel >= 2) {
            showPage('homePage');
            setActiveTab('compagnonTab');
        }
    });
    
    document.getElementById('maitreTab').addEventListener('click', () => {
        if (currentUser && currentUser.accessLevel >= 3) {
            showPage('homePage');
            setActiveTab('maitreTab');
        }
    });
    
    document.getElementById('histoireTab').addEventListener('click', () => {
        if (currentUser) {
            document.getElementById('histoireContent').innerHTML = `<p class="text-gray-600 text-lg leading-relaxed">${histoireContent}</p>`;
            showPage('histoirePage');
            setActiveTab('histoireTab');
        }
    });
    
    document.getElementById('mediaTab').addEventListener('click', () => {
        if (currentUser) {
            updateMediaPage();
            showPage('mediaPage');
            setActiveTab('mediaTab');
        }
    });
    
    document.getElementById('adminTab').addEventListener('click', () => {
        if (currentUser && currentUser.accessLevel === 4) {
            showAdminSection('adherents');
            showPage('adminPage');
            setActiveTab('adminTab');
        }
    });
    
    // Event listener pour le bouton de connexion
    document.getElementById('loginBtn').addEventListener('click', () => {
        document.getElementById('loginModal').classList.remove('hidden');
    });
    
    // Event listeners pour les modales
    document.getElementById('cancelLoginBtn').addEventListener('click', () => {
        document.getElementById('loginModal').classList.add('hidden');
    });
    
    document.getElementById('loginForm').addEventListener('submit', (e) => {
        e.preventDefault();
        
        const matricule = document.getElementById('loginMatricule').value;
        const password = document.getElementById('loginPassword').value;
        
        const user = login(matricule, password);
        
        if (user) {
            currentUser = user;
            
            // Masquer la modal et le bouton de connexion
            document.getElementById('loginModal').classList.add('hidden');
            document.getElementById('loginBtn').style.display = 'none';
            
            // Afficher les cartes
            document.getElementById('degreeCards').classList.remove('hidden');
            
            // Activer les onglets selon le niveau d'accès
            if (user.accessLevel >= 1) {
                document.getElementById('apprentiTab').disabled = false;
                document.getElementById('histoireTab').disabled = false;
                document.getElementById('mediaTab').disabled = false;
            }
            if (user.accessLevel >= 2) {
                document.getElementById('compagnonTab').disabled = false;
            }
            if (user.accessLevel >= 3) {
                document.getElementById('maitreTab').disabled = false;
            }
            if (user.accessLevel === 4) {
                document.getElementById('adminTab').classList.remove('hidden');
                document.getElementById('editHistoireBtn').classList.remove('hidden');
                document.getElementById('addMediaBtn').classList.remove('hidden');
            }
            
            // Réinitialiser le formulaire
            document.getElementById('loginForm').reset();
            
            console.log('✅ Connexion réussie:', user.nom, user.prenom, '- Niveau:', user.accessLevel);
        } else {
            alert('Identifiants incorrects');
        }
    });
    
    // Event listeners pour les cartes de degré
    document.querySelectorAll('.category-item').forEach(item => {
        item.addEventListener('click', () => {
            if (!currentUser) return;
            
            const category = item.dataset.category;
            const level = parseInt(item.dataset.level);
            
            // Vérifier les permissions
            if (currentUser.accessLevel < level) {
                alert('Vous n\'avez pas accès à ce niveau.');
                return;
            }
            
            if (category === 'adherents') {
                const titles = {
                    1: 'Adhérents - 1er Degré R.E.A.A',
                    2: 'Adhérents - 2ème Degré R.E.A.A',
                    3: 'Adhérents - 3ème Degré R.E.A.A'
                };
                displayAdherents(level, titles[level]);
            } else {
                const titles = {
                    'planche_apprenti': 'Planches d\'Apprenti',
                    'planche_compagnon': 'Planches de Compagnon',
                    'planche_maitre': 'Planches de Maître',
                    'planche_maitre_1': 'Planches de Maître 1er Degré',
                    'planche_tracee_1': 'Planches tracées 1er Degré',
                    'planche_tracee_2': 'Planches tracées 2ème Degré',
                    'planche_tracee_3': 'Planches tracées 3ème Degré',
                    'mot_orateur_1': 'Mots de l\'Orateur 1er Degré',
                    'mot_orateur_2': 'Mots de l\'Orateur 2ème Degré',
                    'mot_orateur_3': 'Mots de l\'Orateur 3ème Degré',
                    'rituel_1': 'Rituels 1er Degré',
                    'rituel_2': 'Rituels 2ème Degré',
                    'rituel_3': 'Rituels 3ème Degré'
                };
                displayDocuments(category, level, titles[category] || category);
            }
        });
    });
    
    // Event listener pour le bouton retour
    document.getElementById('backToHomeBtn').addEventListener('click', () => {
        showPage('homePage');
    });
    
    // Event listeners pour les boutons d'administration
    document.getElementById('adminAdherentsBtn').addEventListener('click', () => {
        showAdminSection('adherents');
    });
    
    document.getElementById('adminDocumentsBtn').addEventListener('click', () => {
        showAdminSection('documents');
    });
    
    document.getElementById('adminHistoireBtn').addEventListener('click', () => {
        showAdminSection('histoire');
    });
    
    document.getElementById('adminMediaBtn').addEventListener('click', () => {
        showAdminSection('media');
    });
    
    // Event listeners pour le logo
    document.getElementById('addLogoBtn').addEventListener('click', () => {
        document.getElementById('logoModal').classList.remove('hidden');
    });
    
    document.getElementById('cancelLogoBtn').addEventListener('click', () => {
        document.getElementById('logoModal').classList.add('hidden');
    });
    
    document.getElementById('logoForm').addEventListener('submit', (e) => {
        e.preventDefault();
        
        const logoUrl = document.getElementById('logoUrl').value;
        const logoImg = document.getElementById('logoImage');
        const addLogoBtn = document.getElementById('addLogoBtn');
        
        // Convertir l'URL Google Drive si nécessaire
        let processedUrl = logoUrl;
        if (logoUrl.includes('drive.google.com')) {
            const fileIdMatch = logoUrl.match(/\/d\/([a-zA-Z0-9-_]+)/);
            if (fileIdMatch) {
                processedUrl = `https://drive.google.com/uc?export=view&id=${fileIdMatch[1]}`;
            }
        }
        
        logoImg.src = processedUrl;
        logoImg.classList.remove('hidden');
        addLogoBtn.classList.add('hidden');
        
        // Sauvegarder
        saveData();
        
        // Fermer la modal
        document.getElementById('logoModal').classList.add('hidden');
        document.getElementById('logoForm').reset();
        
        console.log('✅ Logo ajouté avec succès');
    });
    
    // Initialiser les icônes Lucide
    lucide.createIcons();
    
    console.log('✅ Application initialisée avec succès');
});

// ===== MISE À JOUR DU TODO =====
function updateTodo(taskIndex, completed) {
    // Cette fonction sera appelée pour mettre à jour le statut des tâches
    console.log(`Tâche ${taskIndex} ${completed ? 'terminée' : 'en cours'}`);
}