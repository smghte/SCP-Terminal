// SCP Terminal Application
class SCPTerminal {
    constructor() {
        this.entries = this.loadEntries();
        this.currentEntryId = null;
        this.initializeElements();
        this.attachEventListeners();
        this.renderEntries();
    }

    initializeElements() {
        this.titleInput = document.getElementById('titleInput');
        this.descriptionInput = document.getElementById('descriptionInput');
        this.saveBtn = document.getElementById('saveBtn');
        this.entriesList = document.getElementById('entriesList');
        this.contentArea = document.getElementById('contentArea');
        this.mainTitle = document.getElementById('mainTitle');
        this.mainDescription = document.getElementById('mainDescription');
    }

    attachEventListeners() {
        this.saveBtn.addEventListener('click', () => this.saveEntry());
        this.titleInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.saveEntry();
        });
        this.descriptionInput.addEventListener('keypress', (e) => {
            if (e.ctrlKey && e.key === 'Enter') this.saveEntry();
        });
    }

    saveEntry() {
        const title = this.titleInput.value.trim();
        const description = this.descriptionInput.value.trim();

        if (!title || !description) {
            alert('Please fill in both title and description!');
            return;
        }

        const entry = {
            id: Date.now(),
            title: title,
            description: description,
            timestamp: new Date().toLocaleString()
        };

        this.entries.unshift(entry);
        this.persistEntries();
        this.renderEntries();
        this.selectEntry(entry.id);
        this.clearInputs();
    }

    deleteEntry(id) {
        this.entries = this.entries.filter(entry => entry.id !== id);
        this.persistEntries();
        this.renderEntries();
        
        if (this.currentEntryId === id) {
            this.currentEntryId = null;
            this.displayDefault();
        }
    }

    selectEntry(id) {
        this.currentEntryId = id;
        const entry = this.entries.find(e => e.id === id);
        
        if (entry) {
            this.mainTitle.textContent = entry.title;
            this.mainDescription.textContent = `[${entry.timestamp}]`;
            this.contentArea.innerHTML = `<pre>${this.escapeHtml(entry.description)}</pre>`;
        }

        this.updateActiveStyles();
    }

    updateActiveStyles() {
        document.querySelectorAll('.entry-item').forEach(item => {
            item.classList.remove('active');
        });

        if (this.currentEntryId) {
            const activeItem = document.querySelector(`[data-id="${this.currentEntryId}"]`);
            if (activeItem) {
                activeItem.classList.add('active');
            }
        }
    }

    displayDefault() {
        this.mainTitle.textContent = 'SITE-19';
        this.mainDescription.textContent = 'Secure Containment Procedures Database';
        this.contentArea.innerHTML = '<p class="placeholder">Enter your SCP data in the terminal to begin...</p>';
        this.currentEntryId = null;
        this.updateActiveStyles();
    }

    renderEntries() {
        this.entriesList.innerHTML = '';

        if (this.entries.length === 0) {
            this.entriesList.innerHTML = '<p style="color: #00a031; text-align: center; font-size: 12px;">No entries yet...</p>';
            return;
        }

        this.entries.forEach(entry => {
            const entryDiv = document.createElement('div');
            entryDiv.className = 'entry-item';
            entryDiv.setAttribute('data-id', entry.id);

            const preview = entry.description.substring(0, 50).replace(/\n/g, ' ') + (entry.description.length > 50 ? '...' : '');

            entryDiv.innerHTML = `
                <div class="entry-title">${this.escapeHtml(entry.title)}</div>
                <div class="entry-preview">${this.escapeHtml(preview)}</div>
                <button class="entry-delete" onclick="scpTerminal.deleteEntry(${entry.id})">DELETE</button>
            `;

            entryDiv.addEventListener('click', (e) => {
                if (!e.target.classList.contains('entry-delete')) {
                    this.selectEntry(entry.id);
                }
            });

            this.entriesList.appendChild(entryDiv);
        });
    }

    clearInputs() {
        this.titleInput.value = '';
        this.descriptionInput.value = '';
        this.titleInput.focus();
    }

    persistEntries() {
        localStorage.setItem('scpEntries', JSON.stringify(this.entries));
    }

    loadEntries() {
        const saved = localStorage.getItem('scpEntries');
        return saved ? JSON.parse(saved) : [];
    }

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
}

// Initialize the application
let scpTerminal;
document.addEventListener('DOMContentLoaded', () => {
    scpTerminal = new SCPTerminal();
});
