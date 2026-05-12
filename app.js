/* ===================================
   RASOI BHANDAR - MAIN APPLICATION (v2.0)
   Complete, Event-Delegated Architecture
   =================================== */

const AppState = {
    currentTab: 'builder',
    masterList: [],
    selectedItems: new Map(), 
    currentFilter: 'all', 
    editingItemId: null,
    searchTerm: '' 
};

const CURRENT_LIST_KEY = 'rasoiBhandar_currentList';

document.addEventListener('DOMContentLoaded', initializeApp);
window.addEventListener('beforeunload', saveCurrentListState);

function saveCurrentListState() {
    try {
        const serializableList = Array.from(AppState.selectedItems.values());
        localStorage.setItem(CURRENT_LIST_KEY, JSON.stringify(serializableList));
    } catch (e) {
        console.error("Failed to save state:", e);
    }
}

function loadCurrentListState() {
    try {
        const savedList = localStorage.getItem(CURRENT_LIST_KEY);
        if (savedList) {
            const listArray = JSON.parse(savedList);
            AppState.selectedItems.clear();
            listArray.forEach(item => AppState.selectedItems.set(item.id, item));
            return true;
        }
    } catch (e) {
        console.error("Failed to load state:", e);
    }
    return false;
}

function initializeApp() {
    AppState.masterList = StorageManager.getMasterList();
    loadCurrentListState();
    
    setupNavigationListeners();
    setupBuilderDelegation(); 
    setupSettingsListeners();
    setupFinalizeListeners();
    setupModalListeners();
    
    renderBuilderItems(); 
    renderMasterList();
    renderHistory();
    
    switchTab('builder');
    console.log('Rasoi Bhandar v2 initialized. 🛒');
}

/* ===================================
   NAVIGATION
   =================================== */

function setupNavigationListeners() {
    document.querySelectorAll('.nav-btn').forEach(btn => {
        btn.addEventListener('click', () => switchTab(btn.dataset.tab));
    });
}

function switchTab(tabName) {
    saveCurrentListState(); 
    AppState.currentTab = tabName;
    
    document.querySelectorAll('.tab-content').forEach(tab => tab.classList.remove('active'));
    document.getElementById(`tab-${tabName}`).classList.add('active');
    
    document.querySelectorAll('.nav-btn').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.tab === tabName);
    });
    
    if (tabName === 'finalize') renderReviewSection();
    if (tabName === 'settings') renderMasterList();
}

/* ===================================
   TAB 1: BUILDER (Event Delegated)
   =================================== */

function setupBuilderDelegation() {
    document.getElementById('clearSelections').addEventListener('click', clearAllSelections);
    document.getElementById('proceedToFinalize').addEventListener('click', validateAndProceed);
    
    document.getElementById('builderFilterCategory').addEventListener('change', (e) => {
        AppState.currentFilter = e.target.value;
        renderBuilderItems();
    });
    
    document.getElementById('builderSearchInput').addEventListener('input', (e) => {
        AppState.searchTerm = e.target.value.toLowerCase();
        renderBuilderItems();
    });

    // Single event listener for the entire list (Surgical updates, no re-rendering)
    document.getElementById('itemsContainer').addEventListener('input', (e) => {
        const card = e.target.closest('.item-card');
        if (!card) return;
        
        const itemId = card.dataset.itemId;
        const item = AppState.masterList.find(i => i.id === itemId);
        
        if (e.target.classList.contains('item-checkbox')) {
            handleItemSelection(item, e.target.checked, card);
        }
        
        if (e.target.classList.contains('weight-input')) {
            updateItemQuantity(itemId, 'weight', parseFloat(e.target.value) || 0);
        }
        
        if (e.target.classList.contains('units-input')) {
            updateItemQuantity(itemId, 'units', parseInt(e.target.value) || 0);
        }
    });
}

function handleItemSelection(item, isChecked, cardDOM) {
    const weightInput = cardDOM.querySelector('.weight-input');
    const unitsInput = cardDOM.querySelector('.units-input');

    if (isChecked) {
        const defaults = AppState.masterList.find(i => i.id === item.id) || { defaultWeight: 0, defaultUnits: 0 };
        AppState.selectedItems.set(item.id, {
            ...item,
            weight: defaults.defaultWeight || 0,
            units: defaults.defaultUnits || 0
        });
        cardDOM.classList.add('selected');
        weightInput.disabled = false;
        unitsInput.disabled = false;
        weightInput.value = defaults.defaultWeight || 0;
        unitsInput.value = defaults.defaultUnits || 0;
    } else {
        AppState.selectedItems.delete(item.id);
        cardDOM.classList.remove('selected');
        weightInput.value = '';
        unitsInput.value = '';
        weightInput.disabled = true;
        unitsInput.disabled = true;
    }
    updateSelectedCount();
}

function updateItemQuantity(itemId, field, value) {
    const item = AppState.selectedItems.get(itemId);
    if (item) {
        item[field] = value;
        AppState.selectedItems.set(itemId, item);
    }
}

function renderBuilderItems() {
    const container = document.getElementById('itemsContainer');
    container.innerHTML = '';
    
    let list = AppState.masterList;
    if (AppState.currentFilter !== 'all') list = list.filter(i => i.category === AppState.currentFilter);
    if (AppState.searchTerm) list = list.filter(i => i.name.toLowerCase().includes(AppState.searchTerm));
    
    list.sort((a, b) => a.name.localeCompare(b.name));

    if (list.length === 0) {
        container.innerHTML = `<div class="review-empty"><p>No items match your criteria.</p></div>`;
        return;
    }

    const fragment = document.createDocumentFragment();
    
    list.forEach((item, index) => {
        const isSelected = AppState.selectedItems.has(item.id);
        const data = isSelected ? AppState.selectedItems.get(item.id) : null;
        
        const card = document.createElement('div');
        card.className = `item-card ${isSelected ? 'selected' : ''}`;
        card.dataset.itemId = item.id;
        card.style.animationDelay = `${Math.min(index * 0.03, 0.5)}s`;
        
        card.innerHTML = `
            <div class="item-header">
                <label class="custom-checkbox">
                    <input type="checkbox" class="item-checkbox" ${isSelected ? 'checked' : ''}>
                    <span class="checkmark"></span>
                </label>
                <div class="item-info">
                    <div class="item-name">${item.name}</div>
                    <div class="item-category">${item.category}</div>
                </div>
            </div>
            <div class="item-quantities">
                <div class="input-group">
                    <span class="input-label">Kg/Ltr/Pkt</span>
                    <input type="number" class="qty-input weight-input" value="${isSelected ? data.weight : ''}" placeholder="0" min="0" step="0.1" ${!isSelected ? 'disabled' : ''}>
                </div>
                <div class="input-group">
                    <span class="input-label">Pieces</span>
                    <input type="number" class="qty-input units-input" value="${isSelected ? data.units : ''}" placeholder="0" min="0" step="1" ${!isSelected ? 'disabled' : ''}>
                </div>
            </div>
        `;
        fragment.appendChild(card);
    });
    
    container.appendChild(fragment);
    updateSelectedCount();
}

function validateAndProceed() {
    if (AppState.selectedItems.size === 0) {
        showToast('Please select at least one item!', 'error');
        return;
    }
    
    const selectedArray = Array.from(AppState.selectedItems.values());
    const firstUnfilled = selectedArray.find(item => 
        (item.weight === 0 || isNaN(item.weight)) && (item.units === 0 || isNaN(item.units))
    );
    
    if (firstUnfilled) {
        showToast(`ACTION REQUIRED: Please enter a quantity for "${firstUnfilled.name}"`, 'error');
        const card = document.querySelector(`.item-card[data-item-id="${firstUnfilled.id}"]`);
        if (card) {
            card.scrollIntoView({ behavior: 'smooth', block: 'center' });
            card.classList.add('error-shake');
            setTimeout(() => card.classList.remove('error-shake'), 400);
        }
        return;
    }
    switchTab('finalize');
}

function updateSelectedCount() {
    document.getElementById('selectedCount').textContent = AppState.selectedItems.size;
}

function clearAllSelections() {
    if (AppState.selectedItems.size === 0) return;
    if (confirm('Clear all selections?')) {
        AppState.selectedItems.clear();
        renderBuilderItems();
        showToast('All selections cleared!', 'success');
    }
}

/* ===================================
   TAB 2: SETTINGS (Master List)
   =================================== */

function setupSettingsListeners() {
    document.getElementById('addItemForm').addEventListener('submit', handleAddItem);
    document.getElementById('filterCategory').addEventListener('change', renderMasterList);
    document.getElementById('exportMaster').addEventListener('click', exportMasterList);
    document.getElementById('importMaster').addEventListener('click', () => document.getElementById('importFileInput').click());
    document.getElementById('importFileInput').addEventListener('change', handleImportMasterList);
}

function handleAddItem(e) {
    e.preventDefault();
    const name = document.getElementById('newItemName').value.trim();
    const category = document.getElementById('newItemCategory').value;
    
    if (!name || !category) return;
    
    const newItem = { name, category, defaultWeight: 1, defaultUnits: 1 };
    
    if (StorageManager.addMasterItem(newItem)) {
        AppState.masterList = StorageManager.getMasterList();
        renderMasterList();
        renderBuilderItems(); 
        e.target.reset();
        showToast('Item added!', 'success');
    }
}

function renderMasterList() {
    const container = document.getElementById('masterListContainer');
    const filterValue = document.getElementById('filterCategory').value;
    
    let filteredList = AppState.masterList;
    if (filterValue !== 'all') filteredList = filteredList.filter(i => i.category === filterValue);
    
    container.innerHTML = '';
    
    if (filteredList.length === 0) {
        container.innerHTML = `<div class="review-empty"><p>No items found.</p></div>`;
        return;
    }
    
    filteredList.forEach(item => {
        const itemDiv = document.createElement('div');
        itemDiv.className = 'master-item';
        itemDiv.innerHTML = `
            <div class="master-item-info">
                <h4>${item.name}</h4>
                <p>${item.category}</p>
            </div>
            <div class="master-item-actions">
                <button class="btn-icon edit" data-id="${item.id}" title="Edit">✏️</button>
                <button class="btn-icon delete" data-id="${item.id}" title="Delete">🗑️</button>
            </div>
        `;
        itemDiv.querySelector('.edit').addEventListener('click', () => openEditModal(item));
        itemDiv.querySelector('.delete').addEventListener('click', () => deleteItem(item.id));
        container.appendChild(itemDiv);
    });
}

function openEditModal(item) {
    AppState.editingItemId = item.id;
    document.getElementById('editItemId').value = item.id;
    document.getElementById('editItemName').value = item.name;
    document.getElementById('editItemCategory').value = item.category;
    document.getElementById('editModal').classList.add('show');
}

function deleteItem(itemId) {
    const item = AppState.masterList.find(i => i.id === itemId);
    if (!item) return;
    
    if (confirm(`Delete "${item.name}"?`)) {
        if (StorageManager.deleteMasterItem(itemId)) {
            AppState.masterList = StorageManager.getMasterList();
            AppState.selectedItems.delete(itemId);
            renderMasterList();
            renderBuilderItems();
            showToast('Item deleted!', 'success');
        }
    }
}

function handleEditItem(e) {
    e.preventDefault();
    const id = document.getElementById('editItemId').value;
    const name = document.getElementById('editItemName').value.trim();
    const category = document.getElementById('editItemCategory').value;
    
    if (StorageManager.updateMasterItem(id, { name, category })) {
        AppState.masterList = StorageManager.getMasterList();
        if (AppState.selectedItems.has(id)) {
            const current = AppState.selectedItems.get(id);
            AppState.selectedItems.set(id, { ...current, name, category });
        }
        renderMasterList();
        renderBuilderItems();
        closeEditModal();
        showToast('Item updated!', 'success');
    }
}

function exportMasterList() {
    const json = StorageManager.exportMasterList();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `master-list-${new Date().toISOString().split('T')[0]}.json`;
    link.click();
    URL.revokeObjectURL(url);
    StorageManager.markBackupDone();
}

function handleImportMasterList(e) {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
        if (StorageManager.importMasterList(event.target.result)) {
            AppState.masterList = StorageManager.getMasterList();
            AppState.selectedItems.clear();
            renderMasterList();
            renderBuilderItems();
            showToast('Master list imported!', 'success');
        }
    };
    reader.readAsText(file);
    e.target.value = '';
}

/* ===================================
   TAB 3: FINALIZE
   =================================== */

function setupFinalizeListeners() {
    document.getElementById('generatePDF').addEventListener('click', generatePDF);
    document.getElementById('exportCSV').addEventListener('click', exportCSV);
    document.getElementById('saveToHistory').addEventListener('click', saveToHistory);
    document.getElementById('clearHistory').addEventListener('click', clearHistory);
}

function renderReviewSection() {
    const container = document.getElementById('reviewContainer');
    const selectedArray = Array.from(AppState.selectedItems.values());
    
    if (selectedArray.length === 0) {
        container.innerHTML = `<div class="review-empty"><p>No items selected. Go to Build tab.</p></div>`;
        return;
    }
    
    const grouped = {};
    selectedArray.forEach(item => {
        const cat = item.category || 'Other';
        if (!grouped[cat]) grouped[cat] = [];
        grouped[cat].push(item);
    });
    
    container.innerHTML = '';
    Object.entries(grouped).forEach(([category, items]) => {
        const categoryDiv = document.createElement('div');
        categoryDiv.className = 'review-category';
        
        let itemsHTML = items.map(item => {
            const parts = [];
            if (item.weight > 0) parts.push(`${item.weight} kg/L`);
            if (item.units > 0) parts.push(`${item.units} pcs`);
            const qty = parts.join(' + ') || 'As needed';
            return `<div class="review-item"><span class="review-item-name">${item.name}</span><span class="review-item-qty">${qty}</span></div>`;
        }).join('');
        
        categoryDiv.innerHTML = `<h4>${category}</h4>${itemsHTML}`;
        container.appendChild(categoryDiv);
    });
}

function generatePDF() {
    if (AppState.selectedItems.size === 0) return showToast('No items!', 'error');
    const items = Array.from(AppState.selectedItems.values());
    PDFGenerator.generateGroceryListPDF(items, `grocery-list-${new Date().toISOString().split('T')[0]}.pdf`);
}

function exportCSV() {
    if (AppState.selectedItems.size === 0) return showToast('No items!', 'error');
    const items = Array.from(AppState.selectedItems.values());
    PDFGenerator.exportToCSV(items, `grocery-list-${new Date().toISOString().split('T')[0]}.csv`);
}

function saveToHistory() {
    const itemsToSave = Array.from(AppState.selectedItems.values()).filter(item => 
        (item.weight > 0 && !isNaN(item.weight)) || (item.units > 0 && !isNaN(item.units))
    );
    if (itemsToSave.length === 0) return showToast('No quantities entered!', 'error');
    
    if (StorageManager.addToHistory(itemsToSave)) {
        renderHistory();
        showToast('List saved!', 'success');
    }
}

function renderHistory() {
    const container = document.getElementById('historyContainer');
    const history = StorageManager.getHistory();
    
    if (history.length === 0) {
        container.innerHTML = `<div class="review-empty"><p>No saved lists.</p></div>`;
        return;
    }
    
    container.innerHTML = '';
    history.forEach(entry => {
        const date = new Date(entry.timestamp);
        const historyDiv = document.createElement('div');
        historyDiv.className = 'history-item';
        historyDiv.innerHTML = `
            <div class="history-item-header">
                <span class="history-date">${date.toLocaleDateString('en-IN')}</span>
                <span class="history-time">${date.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}</span>
            </div>
            <div class="history-summary">${entry.items.length} items</div>
            <button class="btn-secondary recall-btn">Recall List</button>
        `;
        historyDiv.querySelector('.recall-btn').addEventListener('click', () => recallList(entry));
        container.appendChild(historyDiv);
    });
}

function recallList(entry) {
    if (confirm('Load this list? Current selections will be replaced.')) {
        AppState.selectedItems.clear();
        entry.items.forEach(item => AppState.selectedItems.set(item.id, {
            ...item, weight: item.weight || 0, units: item.units || 0
        }));
        saveCurrentListState();
        renderBuilderItems();
        switchTab('builder');
        showToast('List recalled!', 'success');
    }
}

function clearHistory() {
    if (confirm('Clear all history?')) {
        StorageManager.clearHistory();
        renderHistory();
    }
}

/* ===================================
   MODALS & UTILS
   =================================== */

function setupModalListeners() {
    document.getElementById('closeEditModal').addEventListener('click', closeEditModal);
    document.getElementById('cancelEdit').addEventListener('click', closeEditModal);
    document.getElementById('editItemForm').addEventListener('submit', handleEditItem);
    document.getElementById('editModal').addEventListener('click', (e) => {
        if (e.target.id === 'editModal') closeEditModal();
    });
}

function closeEditModal() {
    document.getElementById('editModal').classList.remove('show');
    AppState.editingItemId = null;
}

function showToast(message, type = 'info') {
    const toast = document.getElementById('toast');
    toast.textContent = message;
    toast.className = `toast show ${type}`;
    setTimeout(() => toast.className = 'toast', 3000);
}