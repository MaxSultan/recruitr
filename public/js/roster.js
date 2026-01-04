class RosterApp {
    constructor() {
        this.rosteredAthletes = [];
        this.init();
    }

    async init() {
        await this.loadRoster();
    }

    async loadRoster() {
        try {
            const response = await fetch('/api/rostered-athletes?limit=1000');
            const result = await response.json();
            
            if (result.success) {
                this.rosteredAthletes = result.data || [];
                this.renderRoster();
            }
        } catch (error) {
            console.error('Error loading roster:', error);
        }
    }

    renderRoster() {
        const list = document.getElementById('rosterList');
        const loading = document.getElementById('loadingState');
        const empty = document.getElementById('emptyState');

        if (loading) loading.style.display = 'none';

        if (this.rosteredAthletes.length === 0) {
            if (empty) empty.style.display = 'block';
            if (list) list.innerHTML = '';
            return;
        }

        if (empty) empty.style.display = 'none';

        if (list) {
            list.innerHTML = `
                <table class="roster-table">
                    <thead>
                        <tr>
                            <th>Name</th>
                            <th>Weight Class</th>
                            <th>Status</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${this.rosteredAthletes.map(ra => {
                            const name = `${ra.firstName || ''} ${ra.lastName || ''}`.trim() || 'Unknown';
                            return `
                                <tr>
                                    <td>${name}</td>
                                    <td>${ra.weightClass || '—'}</td>
                                    <td><span class="status-badge status-${ra.rosterStatus}">${ra.rosterStatus}</span></td>
                                    <td>
                                        <a href="/startr/roster/${ra.id}" class="btn btn-small btn-secondary">View</a>
                                        <a href="/startr/roster/${ra.id}/edit" class="btn btn-small btn-primary">Edit</a>
                                    </td>
                                </tr>
                            `;
                        }).join('')}
                    </tbody>
                </table>
            `;
        }
    }
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => new RosterApp());
} else {
    new RosterApp();
}

