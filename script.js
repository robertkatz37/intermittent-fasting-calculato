// Intermittent Fasting Calculator
class FastingCalculator {
    constructor() {
        this.selectedMethod = '16:8';
        this.init();
    }

    init() {
        this.bindEvents();
        this.setPresetTimes(this.selectedMethod);
    }

    bindEvents() {
        // Method selection cards
        document.querySelectorAll('.method-card').forEach(card => {
            card.addEventListener('click', (e) => this.selectMethod(e));
        });

        // Calculate button
        document.getElementById('calculateBtn').addEventListener('click', () => this.calculateFasting());

        // Input change events for real-time updates
        document.getElementById('startTime').addEventListener('change', () => this.validateAndUpdate());
        document.getElementById('endTime').addEventListener('change', () => this.validateAndUpdate());

        // Keyboard accessibility
        document.querySelectorAll('.method-card').forEach(card => {
            card.addEventListener('keydown', (e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    this.selectMethod(e);
                }
            });
            card.setAttribute('tabindex', '0');
        });
    }

    selectMethod(event) {
        // Remove active class from all cards
        document.querySelectorAll('.method-card').forEach(c => c.classList.remove('active'));
        
        // Add active class to clicked card
        event.currentTarget.classList.add('active');
        
        // Update selected method
        this.selectedMethod = event.currentTarget.dataset.method;
        
        // Set preset times if not custom
        if (this.selectedMethod !== 'custom') {
            this.setPresetTimes(this.selectedMethod);
        }

        // Add visual feedback
        event.currentTarget.style.transform = 'scale(0.95)';
        setTimeout(() => {
            event.currentTarget.style.transform = '';
        }, 150);
    }

    setPresetTimes(method) {
        const startTimeInput = document.getElementById('startTime');
        const endTimeInput = document.getElementById('endTime');
        
        const presets = {
            '16:8': { start: '12:00', end: '20:00' },
            '18:6': { start: '14:00', end: '20:00' },
            '20:4': { start: '16:00', end: '20:00' }
        };

        if (presets[method]) {
            startTimeInput.value = presets[method].start;
            endTimeInput.value = presets[method].end;
            
            // Add smooth transition effect
            [startTimeInput, endTimeInput].forEach(input => {
                input.style.background = '#e3f2fd';
                setTimeout(() => {
                    input.style.background = '';
                }, 500);
            });
        }
    }

    validateAndUpdate() {
        const startTime = document.getElementById('startTime').value;
        const endTime = document.getElementById('endTime').value;

        if (startTime && endTime) {
            // Auto-calculate if both times are set
            setTimeout(() => this.calculateFasting(), 300);
        }
    }

    calculateFasting() {
        const startTime = document.getElementById('startTime').value;
        const endTime = document.getElementById('endTime').value;
        
        if (!startTime || !endTime) {
            this.showError('Please select both start and end times for your eating window.');
            return;
        }

        try {
            const result = this.performCalculation(startTime, endTime);
            this.displayResults(result);
            this.showSuccess();
        } catch (error) {
            this.showError('Error calculating fasting schedule. Please check your time inputs.');
            console.error('Calculation error:', error);
        }
    }

    performCalculation(startTime, endTime) {
        const start = new Date(`2024-01-01T${startTime}:00`);
        const end = new Date(`2024-01-01T${endTime}:00`);
        
        // Handle overnight eating windows
        if (end <= start) {
            end.setDate(end.getDate() + 1);
        }
        
        const eatingDurationMs = end - start;
        const eatingHours = eatingDurationMs / (1000 * 60 * 60);
        const fastingHours = 24 - eatingHours;
        
        // Calculate fasting period
        const fastingStart = new Date(end);
        const fastingEnd = new Date(start);
        if (fastingEnd <= fastingStart) {
            fastingEnd.setDate(fastingEnd.getDate() + 1);
        }
        
        return {
            fastingHours,
            eatingHours,
            eatingWindow: `${this.formatTime(start)} - ${this.formatTime(end)}`,
            fastingPeriod: `${this.formatTime(fastingStart)} - ${this.formatTime(fastingEnd)}`,
            methodType: `${Math.round(fastingHours)}:${Math.round(eatingHours)}`
        };
    }

    formatTime(date) {
        return date.toLocaleTimeString([], { 
            hour: '2-digit', 
            minute: '2-digit', 
            hour12: true 
        });
    }

    displayResults(result) {
        // Update result values with animation
        const updates = [
            { id: 'fastingDuration', value: `${result.fastingHours.toFixed(1)} hours` },
            { id: 'eatingWindow', value: result.eatingWindow },
            { id: 'fastingPeriod', value: result.fastingPeriod },
            { id: 'methodType', value: `${result.methodType} Method` }
        ];

        updates.forEach((update, index) => {
            setTimeout(() => {
                const element = document.getElementById(update.id);
                element.style.opacity = '0';
                element.style.transform = 'translateX(-10px)';
                
                setTimeout(() => {
                    element.textContent = update.value;
                    element.style.opacity = '1';
                    element.style.transform = 'translateX(0)';
                }, 150);
            }, index * 100);
        });

        // Show results container
        const resultsContainer = document.getElementById('results');
        resultsContainer.classList.add('show');
        
        // Smooth scroll to results
        setTimeout(() => {
            resultsContainer.scrollIntoView({ 
                behavior: 'smooth',
                block: 'nearest'
            });
        }, 500);
    }

    showError(message) {
        // Create temporary error message
        const errorDiv = document.createElement('div');
        errorDiv.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: linear-gradient(135deg, #ff6b6b, #ee5a52);
            color: white;
            padding: 15px 20px;
            border-radius: 10px;
            box-shadow: 0 5px 20px rgba(255, 107, 107, 0.3);
            z-index: 1000;
            animation: slideInRight 0.3s ease;
        `;
        errorDiv.textContent = message;
        
        document.body.appendChild(errorDiv);
        
        setTimeout(() => {
            errorDiv.style.animation = 'slideOutRight 0.3s ease';
            setTimeout(() => document.body.removeChild(errorDiv), 300);
        }, 3000);

        // Add CSS for animations
        if (!document.getElementById('toast-animations')) {
            const style = document.createElement('style');
            style.id = 'toast-animations';
            style.textContent = `
                @keyframes slideInRight {
                    from { transform: translateX(100%); opacity: 0; }
                    to { transform: translateX(0); opacity: 1; }
                }
                @keyframes slideOutRight {
                    from { transform: translateX(0); opacity: 1; }
                    to { transform: translateX(100%); opacity: 0; }
                }
            `;
            document.head.appendChild(style);
        }
    }

    showSuccess() {
        // Add success animation to calculate button
        const button = document.getElementById('calculateBtn');
        const originalText = button.textContent;
        
        button.textContent = '✅ Schedule calculated!';
        button.style.background = 'linear-gradient(135deg, #00b894, #00a085)';
        
        setTimeout(() => {
            button.textContent = originalText;
            button.style.background = '';
        }, 2000);
    }

    // Utility method to get fasting recommendations
    getFastingRecommendation(hours) {
        if (hours >= 20) {
            return "Advanced fasting - ensure proper hydration and listen to your body";
        } else if (hours >= 18) {
            return "Intermediate fasting - good for experienced fasters";
        } else if (hours >= 16) {
            return "Popular beginner-friendly method";
        } else {
            return "Light fasting - good for starting out";
        }
    }
}

// Utility functions for enhanced UX
class UIEnhancements {
    static init() {
        this.addLoadingEffects();
        this.addInteractiveElements();
        this.trackUsageStats();
    }

    static addLoadingEffects() {
        // Add loading animation when page loads
        document.addEventListener('DOMContentLoaded', () => {
            document.body.style.opacity = '0';
            document.body.style.transform = 'translateY(20px)';
            
            setTimeout(() => {
                document.body.style.transition = 'all 0.8s ease';
                document.body.style.opacity = '1';
                document.body.style.transform = 'translateY(0)';
            }, 100);
        });
    }

    static addInteractiveElements() {
        // Add ripple effect to buttons
        document.querySelectorAll('.calculate-btn, .method-card').forEach(element => {
            element.addEventListener('click', function(e) {
                const ripple = document.createElement('span');
                const rect = this.getBoundingClientRect();
                const size = Math.max(rect.width, rect.height);
                const x = e.clientX - rect.left - size / 2;
                const y = e.clientY - rect.top - size / 2;
                
                ripple.style.cssText = `
                    position: absolute;
                    width: ${size}px;
                    height: ${size}px;
                    left: ${x}px;
                    top: ${y}px;
                    background: rgba(255, 255, 255, 0.3);
                    border-radius: 50%;
                    transform: scale(0);
                    animation: ripple 0.6s linear;
                    pointer-events: none;
                `;
                
                this.style.position = 'relative';
                this.style.overflow = 'hidden';
                this.appendChild(ripple);
                
                setTimeout(() => {
                    if (ripple.parentNode) {
                        ripple.parentNode.removeChild(ripple);
                    }
                }, 600);
            });
        });

        // Add ripple animation CSS
        if (!document.getElementById('ripple-animation')) {
            const style = document.createElement('style');
            style.id = 'ripple-animation';
            style.textContent = `
                @keyframes ripple {
                    to {
                        transform: scale(4);
                        opacity: 0;
                    }
                }
            `;
            document.head.appendChild(style);
        }
    }

    static trackUsageStats() {
        // Simple usage tracking (privacy-friendly)
        let pageViews = 0;
        try {
            pageViews = parseInt(sessionStorage.getItem('if-calc-views') || '0');
        } catch (e) {
            // Fallback if storage is not available
            pageViews = 0;
        }
        
        pageViews++;
        
        try {
            sessionStorage.setItem('if-calc-views', pageViews.toString());
        } catch (e) {
            // Storage not available, continue without tracking
        }
    }
}

// Initialize the application
document.addEventListener('DOMContentLoaded', () => {
    const calculator = new FastingCalculator();
    UIEnhancements.init();
    
    // Add accessibility improvements
    document.querySelectorAll('input[type="time"]').forEach(input => {
        input.setAttribute('aria-label', input.previousElementSibling.textContent);
    });
    
    // Add keyboard navigation
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            // Hide results if visible
            const results = document.getElementById('results');
            if (results.classList.contains('show')) {
                results.classList.remove('show');
            }
        }
    });
    
    // Performance optimization: lazy load non-critical animations
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.animation = 'fadeInUp 0.6s ease forwards';
            }
        });
    });
    
    document.querySelectorAll('.method-card, .tips, .footer-link').forEach(el => {
        observer.observe(el);
    });
});