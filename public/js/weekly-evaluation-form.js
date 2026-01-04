class WeeklyEvaluationForm {
    constructor() {
        this.init();
    }

    init() {
        this.bindEvents();
        this.calculateTotalScore();
    }

    bindEvents() {
        const form = document.getElementById('evaluationForm');
        if (!form) return;

        // Listen to all score input changes
        const scoreInputs = form.querySelectorAll('.score-input');
        scoreInputs.forEach(input => {
            input.addEventListener('input', () => this.calculateTotalScore());
            input.addEventListener('change', () => this.calculateTotalScore());
        });

        // Form submission
        form.addEventListener('submit', (e) => {
            // Total score is calculated on the server, but we can validate here
            this.calculateTotalScore();
        });
    }

    calculateTotalScore() {
        const form = document.getElementById('evaluationForm');
        if (!form) return;

        // Helper function to safely parse integer values, preserving negative numbers
        const parseValue = (value) => {
            if (!value || value === '') return 0;
            const parsed = parseInt(value, 10);
            return isNaN(parsed) ? 0 : parsed;
        };

        // Section 1: Daily Standards (already calculated scores - can be negative)
        const section1Score = 
            parseValue(form.practiceAttendanceScore?.value) +
            parseValue(form.effortScore?.value) +
            parseValue(form.conditioningFinishScore?.value) +
            parseValue(form.focusScore?.value) +
            parseValue(form.weightDisciplineScore?.value);

        // Section 2: Match Margins
        const section2Score = 
            (parseValue(form.firstTakedownCount?.value) * 2) +
            (parseValue(form.noFreePointsCount?.value) * 2) +
            (parseValue(form.escapeUnder10Count?.value) * 2) +
            (parseValue(form.rideOver30Count?.value) * 2) +
            (parseValue(form.boundaryControlCount?.value) * 1) +
            (parseValue(form.penaltyFreeCount?.value) * 1);

        // Section 3: Negatives
        const section3Score = 
            (parseValue(form.missedWeightCount?.value) * -5) +
            (parseValue(form.teamRuleViolationCount?.value) * -3) +
            (parseValue(form.backingToEdgeCount?.value) * -2) +
            (parseValue(form.lazyShotFromSpaceCount?.value) * -2) +
            (parseValue(form.unforcedStallCallCount?.value) * -2) +
            (parseValue(form.quittingPositionCount?.value) * -3);

        // Section 4: Weekly Grind Points
        const section4Score = 
            (parseValue(form.winsWrestleOffCount?.value) * 3) +
            (parseValue(form.bonusPointWinCount?.value) * 2) +
            (parseValue(form.lateMatchComebackCount?.value) * 3) +
            (parseValue(form.teamFirstBehaviorCount?.value) * 1) +
            (parseValue(form.filmCorrectionAppliedCount?.value) * 2);

        const totalScore = section1Score + section2Score + section3Score + section4Score;

        // Update display
        const totalScoreElement = document.getElementById('totalScore');
        const recommendationElement = document.getElementById('recommendation');

        if (totalScoreElement) {
            totalScoreElement.textContent = totalScore;
        }

        if (recommendationElement) {
            recommendationElement.textContent = this.getRecommendation(totalScore);
        }
    }

    getRecommendation(score) {
        if (score >= 40) return 'Starter / Captain consideration';
        if (score >= 30) return 'Starter';
        if (score >= 20) return 'Lineup bubble';
        if (score >= 10) return 'Scout / extra conditioning';
        return 'Not competing';
    }
}

// Initialize when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        new WeeklyEvaluationForm();
    });
} else {
    new WeeklyEvaluationForm();
}

