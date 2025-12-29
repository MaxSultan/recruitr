// Evaluatr Application
class EvaluatrApp {
    constructor() {
        this.evaluations = [];
        this.currentPage = 1;
        this.itemsPerPage = 20;
        this.sortBy = 'date';
        this.sortOrder = 'DESC';
        this.filters = {
            athleteId: '',
            dateFrom: '',
            dateTo: '',
            minScore: '',
            maxScore: '',
        };
        
        this.init();
    }

    async init() {
        this.readFiltersFromURL();
        this.bindEvents();
        this.showLoading();
        await this.loadEvaluations();
    }

    bindEvents() {
        // Filter form submission
        const filterForm = document.getElementById('filterForm');
        if (filterForm) {
            filterForm.addEventListener('submit', async (e) => {
                e.preventDefault();
                await this.applyFiltersFromForm();
            });
        }

        // Clear filters button
        const clearFiltersBtn = document.getElementById('clearFiltersBtn');
        if (clearFiltersBtn) {
            clearFiltersBtn.addEventListener('click', () => {
                this.clearFilters();
            });
        }

        // Sorting
        document.getElementById('sortBy').addEventListener('change', (e) => {
            this.sortBy = e.target.value;
            this.loadEvaluations();
        });

        document.getElementById('sortOrder').addEventListener('change', (e) => {
            this.sortOrder = e.target.value;
            this.loadEvaluations();
        });

        // Pagination
        const prevPageBtn = document.getElementById('prevPageBtn');
        if (prevPageBtn) {
            prevPageBtn.addEventListener('click', () => {
                if (this.currentPage > 1) {
                    this.currentPage--;
                    this.updateURLWithFilters();
                    this.loadEvaluations();
                }
            });
        }

        const nextPageBtn = document.getElementById('nextPageBtn');
        if (nextPageBtn) {
            nextPageBtn.addEventListener('click', () => {
                this.currentPage++;
                this.updateURLWithFilters();
                this.loadEvaluations();
            });
        }

        // Table sorting
        document.querySelectorAll('th[data-sort]').forEach(th => {
            th.addEventListener('click', () => {
                const sortBy = th.dataset.sort;
                if (this.sortBy === sortBy) {
                    this.sortOrder = this.sortOrder === 'ASC' ? 'DESC' : 'ASC';
                } else {
                    this.sortBy = sortBy;
                    this.sortOrder = 'DESC';
                }
                const sortBySelect = document.getElementById('sortBy');
                if (sortBySelect) sortBySelect.value = this.sortBy;
                const sortOrderSelect = document.getElementById('sortOrder');
                if (sortOrderSelect) sortOrderSelect.value = this.sortOrder;
                this.updateURLWithFilters();
                this.loadEvaluations();
            });
        });

        // Retry button
        document.getElementById('retryBtn').addEventListener('click', () => {
            this.loadEvaluations();
        });
    }

    async loadEvaluations() {
        try {
            this.showLoading();
            this.hideError();

            const params = new URLSearchParams({
                page: this.currentPage,
                limit: this.itemsPerPage,
                sortBy: this.sortBy,
                sortOrder: this.sortOrder,
            });

            // Add filters
            if (this.filters.athleteId) params.append('athleteId', this.filters.athleteId);
            if (this.filters.dateFrom) params.append('dateFrom', this.filters.dateFrom);
            if (this.filters.dateTo) params.append('dateTo', this.filters.dateTo);
            if (this.filters.minScore) params.append('minScore', this.filters.minScore);
            if (this.filters.maxScore) params.append('maxScore', this.filters.maxScore);

            const response = await fetch(`/api/match-evaluations?${params.toString()}`);
            
            if (!response.ok) {
                throw new Error('Failed to load evaluations');
            }

            const data = await response.json();

            if (data.success) {
                this.evaluations = data.data || [];
                this.renderEvaluations();
                if (data.pagination) {
                    this.updatePagination(data.pagination);
                }
                // Update URL with current filters and pagination
                this.updateURLWithFilters();
                // hideLoading is called in renderEvaluations/showEmpty, but ensure it's hidden here too
                this.hideLoading();
            } else {
                throw new Error(data.error || 'Failed to load evaluations');
            }
        } catch (error) {
            console.error('Error loading evaluations:', error);
            this.showError();
            this.hideLoading();
        }
    }

    renderEvaluations() {
        const tbody = document.getElementById('evaluationsTableBody');
        if (tbody) {
            tbody.innerHTML = '';
        }

        if (this.evaluations.length === 0) {
            this.showEmpty(this.hasActiveFilters());
            // Ensure loading is hidden when showing empty state
            this.hideLoading();
            return;
        }
        
        this.hideEmpty();

        this.evaluations.forEach(evaluation => {
            const row = document.createElement('tr');
            const athleteName = evaluation.athlete 
                ? `${evaluation.athlete.firstName} ${evaluation.athlete.lastName}` 
                : 'Unknown';
            const date = new Date(evaluation.date).toLocaleDateString();
            const scoreClass = this.getScoreClass(evaluation.totalScore);

            row.innerHTML = `
                <td>${date}</td>
                <td>${athleteName}</td>
                <td>${evaluation.opponentName}</td>
                <td class="${scoreClass}">${evaluation.totalScore}</td>
                <td>
                    <a href="/evaluatr/${evaluation.id}" class="btn btn-small btn-secondary" style="margin-right: 0.5rem;">
                        <i class="fas fa-eye"></i> View
                    </a>
                    <a href="/evaluatr/${evaluation.id}/edit" class="btn btn-small btn-primary">
                        <i class="fas fa-edit"></i> Edit
                    </a>
                </td>
            `;
            tbody.appendChild(row);
        });

        document.getElementById('resultsSection').style.display = 'block';
    }

    getScoreClass(score) {
        if (score >= 85) return 'score-elite';
        if (score >= 70) return 'score-strong';
        if (score >= 55) return 'score-developmental';
        return 'score-pass';
    }

    updatePagination(pagination) {
        const { page, totalPages, total } = pagination;
        
        document.getElementById('pageInfo').textContent = 
            `Page ${page} of ${totalPages} (${total} total)`;
        
        document.getElementById('prevPageBtn').disabled = page <= 1;
        document.getElementById('nextPageBtn').disabled = page >= totalPages;
    }

    readFiltersFromURL() {
        const urlParams = new URLSearchParams(window.location.search);
        
        // Read filter values from URL
        this.filters.athleteId = urlParams.get('athleteId') || '';
        this.filters.dateFrom = urlParams.get('dateFrom') || '';
        this.filters.dateTo = urlParams.get('dateTo') || '';
        this.filters.minScore = urlParams.get('minScore') || '';
        this.filters.maxScore = urlParams.get('maxScore') || '';
        
        // Read sort params
        const sortBy = urlParams.get('sortBy');
        if (sortBy) {
            this.sortBy = sortBy;
        }
        const sortOrder = urlParams.get('sortOrder');
        if (sortOrder) {
            this.sortOrder = sortOrder;
        }
        
        // Read page
        const page = urlParams.get('page');
        if (page) {
            this.currentPage = parseInt(page);
        }
        
        // Populate form elements with URL values
        const athleteFilter = document.getElementById('athleteFilter');
        if (athleteFilter && this.filters.athleteId) {
            athleteFilter.value = this.filters.athleteId;
        }
        
        const dateFromFilter = document.getElementById('dateFromFilter');
        if (dateFromFilter && this.filters.dateFrom) {
            dateFromFilter.value = this.filters.dateFrom;
        }
        
        const dateToFilter = document.getElementById('dateToFilter');
        if (dateToFilter && this.filters.dateTo) {
            dateToFilter.value = this.filters.dateTo;
        }
        
        const minScoreFilter = document.getElementById('minScoreFilter');
        if (minScoreFilter && this.filters.minScore) {
            minScoreFilter.value = this.filters.minScore;
        }
        
        const maxScoreFilter = document.getElementById('maxScoreFilter');
        if (maxScoreFilter && this.filters.maxScore) {
            maxScoreFilter.value = this.filters.maxScore;
        }
        
        const sortBySelect = document.getElementById('sortBy');
        if (sortBySelect && this.sortBy) {
            sortBySelect.value = this.sortBy;
        }
        
        const sortOrderSelect = document.getElementById('sortOrder');
        if (sortOrderSelect && this.sortOrder) {
            sortOrderSelect.value = this.sortOrder;
        }
    }
    
    updateURLWithFilters() {
        const urlParams = new URLSearchParams();
        
        // Add non-empty filter values to URL
        if (this.filters.athleteId) urlParams.set('athleteId', this.filters.athleteId);
        if (this.filters.dateFrom) urlParams.set('dateFrom', this.filters.dateFrom);
        if (this.filters.dateTo) urlParams.set('dateTo', this.filters.dateTo);
        if (this.filters.minScore) urlParams.set('minScore', this.filters.minScore);
        if (this.filters.maxScore) urlParams.set('maxScore', this.filters.maxScore);
        
        // Add sort params
        if (this.sortBy) urlParams.set('sortBy', this.sortBy);
        if (this.sortOrder) urlParams.set('sortOrder', this.sortOrder);
        
        // Add page if not first page
        if (this.currentPage > 1) urlParams.set('page', this.currentPage);
        
        // Update URL without page reload
        const newURL = urlParams.toString() 
            ? `${window.location.pathname}?${urlParams.toString()}`
            : window.location.pathname;
        window.history.pushState({}, '', newURL);
    }
    
    async applyFiltersFromForm() {
        // Read filter values from form
        const athleteFilter = document.getElementById('athleteFilter');
        this.filters.athleteId = athleteFilter ? athleteFilter.value : '';
        
        const dateFromFilter = document.getElementById('dateFromFilter');
        this.filters.dateFrom = dateFromFilter ? dateFromFilter.value : '';
        
        const dateToFilter = document.getElementById('dateToFilter');
        this.filters.dateTo = dateToFilter ? dateToFilter.value : '';
        
        const minScoreFilter = document.getElementById('minScoreFilter');
        this.filters.minScore = minScoreFilter ? minScoreFilter.value : '';
        
        const maxScoreFilter = document.getElementById('maxScoreFilter');
        this.filters.maxScore = maxScoreFilter ? maxScoreFilter.value : '';
        
        // Read sort values
        const sortBySelect = document.getElementById('sortBy');
        if (sortBySelect) {
            this.sortBy = sortBySelect.value;
        }
        
        const sortOrderSelect = document.getElementById('sortOrder');
        if (sortOrderSelect) {
            this.sortOrder = sortOrderSelect.value;
        }
        
        // Reset to first page when applying filters
        this.currentPage = 1;
        
        // Update URL with current filters
        this.updateURLWithFilters();
        
        // Load evaluations with new filters
        await this.loadEvaluations();
    }

    clearFilters() {
        this.filters = {
            athleteId: '',
            dateFrom: '',
            dateTo: '',
            minScore: '',
            maxScore: '',
        };

        const athleteFilter = document.getElementById('athleteFilter');
        if (athleteFilter) athleteFilter.value = '';
        
        const dateFromFilter = document.getElementById('dateFromFilter');
        if (dateFromFilter) dateFromFilter.value = '';
        
        const dateToFilter = document.getElementById('dateToFilter');
        if (dateToFilter) dateToFilter.value = '';
        
        const minScoreFilter = document.getElementById('minScoreFilter');
        if (minScoreFilter) minScoreFilter.value = '';
        
        const maxScoreFilter = document.getElementById('maxScoreFilter');
        if (maxScoreFilter) maxScoreFilter.value = '';

        this.currentPage = 1;
        
        // Clear URL parameters
        window.history.pushState({}, '', window.location.pathname);
        
        // Reload evaluations
        this.loadEvaluations();
    }

    showLoading() {
        const loadingState = document.getElementById('loadingState');
        if (loadingState) {
            loadingState.style.display = 'block';
        }
        const resultsSection = document.getElementById('resultsSection');
        if (resultsSection) {
            resultsSection.style.display = 'none';
        }
        const errorState = document.getElementById('errorState');
        if (errorState) {
            errorState.style.display = 'none';
        }
        const emptyState = document.getElementById('emptyState');
        if (emptyState) {
            emptyState.style.display = 'none';
        }
    }

    hideLoading() {
        const loadingState = document.getElementById('loadingState');
        if (loadingState) {
            loadingState.style.display = 'none';
        }
    }

    showError() {
        document.getElementById('errorState').style.display = 'block';
        document.getElementById('resultsSection').style.display = 'none';
        document.getElementById('emptyState').style.display = 'none';
        this.hideLoading();
    }

    hideError() {
        document.getElementById('errorState').style.display = 'none';
    }
    
    hasActiveFilters() {
        return !!(this.filters.athleteId || this.filters.dateFrom || this.filters.dateTo || 
                 this.filters.minScore || this.filters.maxScore);
    }
    
    showEmpty(hasFilters = false) {
        const emptyState = document.getElementById('emptyState');
        const emptyIcon = document.getElementById('emptyStateIcon');
        const emptyTitle = document.getElementById('emptyStateTitle');
        const emptyMessage = document.getElementById('emptyStateMessage');
        const emptyActions = document.getElementById('emptyStateActions');
        
        if (hasFilters) {
            // Update message for filtered empty state
            if (emptyIcon) {
                emptyIcon.className = 'fas fa-search';
            }
            if (emptyTitle) {
                emptyTitle.textContent = 'No Evaluations Found';
            }
            if (emptyMessage) {
                emptyMessage.textContent = 'No match evaluations match your current filters. Try adjusting your filter criteria.';
            }
            if (emptyActions) {
                emptyActions.innerHTML = '<button id="clearFiltersEmptyBtn" class="btn btn-secondary">Clear Filters</button>';
                // Add event listener for clear filters button
                const clearBtn = document.getElementById('clearFiltersEmptyBtn');
                if (clearBtn) {
                    clearBtn.addEventListener('click', () => this.clearFilters());
                }
            }
        } else {
            // Default empty state
            if (emptyIcon) {
                emptyIcon.className = 'fas fa-clipboard-list';
            }
            if (emptyTitle) {
                emptyTitle.textContent = 'No Match Evaluations';
            }
            if (emptyMessage) {
                emptyMessage.textContent = 'You haven\'t created any match evaluations yet. Get started by creating your first evaluation!';
            }
            if (emptyActions) {
                emptyActions.innerHTML = '<a href="/evaluatr/new" class="btn btn-primary"><i class="fas fa-plus"></i> Create First Evaluation</a>';
            }
        }
        
        if (emptyState) {
            emptyState.style.display = 'block';
        }
        const resultsSection = document.getElementById('resultsSection');
        if (resultsSection) {
            resultsSection.style.display = 'none';
        }
        const errorState = document.getElementById('errorState');
        if (errorState) {
            errorState.style.display = 'none';
        }
        // Always hide loading when showing empty state
        this.hideLoading();
    }
    
    hideEmpty() {
        document.getElementById('emptyState').style.display = 'none';
        document.getElementById('resultsSection').style.display = 'block';
    }

    debounce(func, wait) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    }
}

// Initialize app when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    new EvaluatrApp();
});

