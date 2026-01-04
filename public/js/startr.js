class StartrApp {
    constructor() {
        this.weekStartDate = null;
        this.evaluations = [];
        this.init();
    }

    init() {
        this.weekStartDate = document.getElementById('weekStartDate')?.value || this.getWeekStartDate(new Date());
        this.bindEvents();
        this.loadScoreboard();
    }

    bindEvents() {
        const loadWeekBtn = document.getElementById('loadWeekBtn');
        if (loadWeekBtn) {
            loadWeekBtn.addEventListener('click', () => this.loadScoreboard());
        }

        const retryBtn = document.getElementById('retryBtn');
        if (retryBtn) {
            retryBtn.addEventListener('click', () => this.loadScoreboard());
        }

        const weekInput = document.getElementById('weekStartDate');
        if (weekInput) {
            weekInput.addEventListener('change', (e) => {
                this.weekStartDate = e.target.value;
            });
        }
    }

    getWeekStartDate(date) {
        const d = new Date(date);
        const day = d.getDay();
        const diff = d.getDate() - day + (day === 0 ? -6 : 1);
        const monday = new Date(d.setDate(diff));
        return monday.toISOString().split('T')[0];
    }

    async loadScoreboard() {
        this.showLoading();
        this.hideError();
        this.hideEmpty();
        this.hideScoreboard();

        try {
            const weekStartDate = this.weekStartDate || this.getWeekStartDate(new Date());
            const response = await fetch(`/api/weekly-evaluations?weekStartDate=${weekStartDate}&limit=1000&sortBy=totalScore&sortOrder=DESC`);
            
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            const result = await response.json();
            
            if (result.success) {
                this.evaluations = result.data || [];
                this.renderScoreboard();
            } else {
                throw new Error(result.error || 'Failed to load scoreboard');
            }
        } catch (error) {
            console.error('Error loading scoreboard:', error);
            this.showError(error.message);
        } finally {
            this.hideLoading();
        }
    }

    renderScoreboard() {
        if (this.evaluations.length === 0) {
            this.showEmpty();
            return;
        }

        this.hideEmpty();
        this.showScoreboard();

        const tbody = document.getElementById('scoreboardBody');
        if (!tbody) return;

        tbody.innerHTML = '';

        this.evaluations.forEach((evaluation, index) => {
            const row = document.createElement('tr');
            const rosteredAthlete = evaluation.rosteredAthlete;
            const athleteName = rosteredAthlete
                ? `${rosteredAthlete.firstName || ''} ${rosteredAthlete.lastName || ''}`.trim() || 'Unknown'
                : 'Unknown';
            const weightClass = rosteredAthlete?.weightClass || '—';
            const totalScore = evaluation.totalScore || 0;
            const status = this.getStatus(totalScore);
            const statusClass = this.getStatusClass(totalScore);

            row.innerHTML = `
                <td>${index + 1}</td>
                <td>${weightClass}</td>
                <td>${athleteName}</td>
                <td class="score-cell ${statusClass}">${totalScore}</td>
                <td class="status-cell ${statusClass}">${status}</td>
                <td>
                    <a href="/startr/evaluations/${evaluation.id}" class="btn btn-small btn-secondary" style="margin-right: 0.5rem;">
                        <i class="fas fa-eye"></i> View
                    </a>
                    <a href="/startr/evaluations/${evaluation.id}/edit" class="btn btn-small btn-primary">
                        <i class="fas fa-edit"></i> Edit
                    </a>
                </td>
            `;

            tbody.appendChild(row);
        });
    }

    getStatus(score) {
        if (score >= 40) return 'Starter / Captain';
        if (score >= 30) return 'Starter';
        if (score >= 20) return 'Lineup Bubble';
        if (score >= 10) return 'Scout / Extra Conditioning';
        return 'Not Competing';
    }

    getStatusClass(score) {
        if (score >= 40) return 'status-elite';
        if (score >= 30) return 'status-starter';
        if (score >= 20) return 'status-bubble';
        if (score >= 10) return 'status-scout';
        return 'status-not-competing';
    }

    showLoading() {
        const loading = document.getElementById('loadingState');
        if (loading) loading.style.display = 'block';
    }

    hideLoading() {
        const loading = document.getElementById('loadingState');
        if (loading) loading.style.display = 'none';
    }

    showError(message) {
        const error = document.getElementById('errorState');
        const errorMsg = document.getElementById('errorMessage');
        if (error) error.style.display = 'block';
        if (errorMsg) errorMsg.textContent = message;
    }

    hideError() {
        const error = document.getElementById('errorState');
        if (error) error.style.display = 'none';
    }

    showEmpty() {
        const empty = document.getElementById('emptyState');
        if (empty) empty.style.display = 'block';
    }

    hideEmpty() {
        const empty = document.getElementById('emptyState');
        if (empty) empty.style.display = 'none';
    }

    showScoreboard() {
        const scoreboard = document.getElementById('scoreboardSection');
        if (scoreboard) scoreboard.style.display = 'block';
    }

    hideScoreboard() {
        const scoreboard = document.getElementById('scoreboardSection');
        if (scoreboard) scoreboard.style.display = 'none';
    }
}

// Initialize when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        new StartrApp();
    });
} else {
    new StartrApp();
}

