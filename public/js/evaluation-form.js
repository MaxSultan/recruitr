// Evaluation Form Handler
class EvaluationForm {
    constructor() {
        this.categoryLimits = {
            physical: 20,
            motor: 15,
            technical: 20,
            matIQ: 15,
            coachability: 20,
            results: 10,
        };

        this.init();
    }

    init() {
        this.bindEvents();
        this.updateAllScores();
        this.updateNotesCount();
    }

    bindEvents() {
        // Score input changes
        document.querySelectorAll('.score-input').forEach(input => {
            input.addEventListener('input', () => {
                this.validateScoreInput(input);
                this.updateAllScores();
            });
        });

        // Notes character count
        const notesTextarea = document.getElementById('notes');
        if (notesTextarea) {
            notesTextarea.addEventListener('input', () => {
                this.updateNotesCount();
            });
        }

        // Form submission validation
        const form = document.getElementById('evaluationForm');
        if (form) {
            form.addEventListener('submit', (e) => {
                if (!this.validateForm()) {
                    e.preventDefault();
                    return false;
                }
            });
        }
    }

    validateScoreInput(input) {
        const value = parseInt(input.value) || 0;
        const min = parseInt(input.getAttribute('min')) || 0;
        const max = parseInt(input.getAttribute('max')) || 5;

        if (value < min) {
            input.value = min;
        } else if (value > max) {
            input.value = max;
        }
    }

    calculateCategoryScore(category) {
        const inputs = document.querySelectorAll(`.score-input[data-category="${category}"]`);
        let total = 0;
        inputs.forEach(input => {
            total += parseInt(input.value) || 0;
        });
        return total;
    }

    updateCategoryScore(category, limit) {
        const score = this.calculateCategoryScore(category);
        const scoreElement = document.getElementById(`${category}Score`);
        if (scoreElement) {
            scoreElement.textContent = score;
            scoreElement.parentElement.classList.toggle('score-warning', score > limit);
        }
    }

    updateAllScores() {
        // Update individual category scores
        this.updateCategoryScore('physical', 20);
        this.updateCategoryScore('motor', 15);
        this.updateCategoryScore('technical', 20);
        this.updateCategoryScore('matIQ', 15);
        this.updateCategoryScore('coachability', 20);
        this.updateCategoryScore('results', 10);

        // Calculate and update total score
        const totalScore = this.calculateTotalScore();
        const totalScoreElement = document.getElementById('totalScore');
        if (totalScoreElement) {
            totalScoreElement.textContent = totalScore;
            this.updateRecommendation(totalScore);
        }
    }

    calculateTotalScore() {
        let total = 0;
        
        // Sum all category scores
        Object.keys(this.categoryLimits).forEach(category => {
            total += this.calculateCategoryScore(category);
        });

        // Add additional modifiers
        const modifiersInput = document.getElementById('additionalModifiers');
        if (modifiersInput) {
            total += parseInt(modifiersInput.value) || 0;
        }

        return total;
    }

    updateRecommendation(score) {
        const recommendationElement = document.getElementById('recommendation');
        if (!recommendationElement) return;

        let recommendation = '';
        let className = '';

        if (score >= 85) {
            recommendation = 'Immediate Recruit';
            className = 'recommendation-elite';
        } else if (score >= 70) {
            recommendation = 'Strong JUCO Upside';
            className = 'recommendation-strong';
        } else if (score >= 55) {
            recommendation = 'Developmental / Walk-On';
            className = 'recommendation-developmental';
        } else {
            recommendation = 'Pass unless special case';
            className = 'recommendation-pass';
        }

        recommendationElement.textContent = recommendation;
        recommendationElement.className = `total-score-recommendation ${className}`;
    }

    updateNotesCount() {
        const notesTextarea = document.getElementById('notes');
        const notesCountElement = document.getElementById('notesCount');
        
        if (notesTextarea && notesCountElement) {
            const count = notesTextarea.value.length;
            notesCountElement.textContent = count;
            
            if (count > 500) {
                notesTextarea.value = notesTextarea.value.substring(0, 500);
                notesCountElement.textContent = 500;
            }
        }
    }

    validateForm() {
        const athleteId = document.getElementById('athleteId');
        const date = document.getElementById('date');
        const opponentName = document.getElementById('opponentName');

        if (!athleteId || !athleteId.value) {
            alert('Please select an athlete');
            athleteId.focus();
            return false;
        }

        if (!date || !date.value) {
            alert('Please select a date');
            date.focus();
            return false;
        }

        if (!opponentName || !opponentName.value.trim()) {
            alert('Please enter an opponent name');
            opponentName.focus();
            return false;
        }

        return true;
    }
}

// Initialize form handler when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    new EvaluationForm();
});

