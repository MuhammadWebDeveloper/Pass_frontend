// src/pages/inspections/components/NavigationControls.jsx
import React from 'react';

const NavigationControls = ({
    currentPart,
    currentSection,
    totalSections,
    currentSectionIndex,
    onPrev,
    onNext,
    onSubmit,
    isSubmitting,
    isLastSection = false
}) => {
    const isFirstSection = currentSection === 'basic';
    const isLastOfAll = currentPart === 3 && currentSection === 'F';
    const showSubmit = isLastOfAll;

    return (
        <div className="navigation-controls">
            <div className="nav-left">
                {!isFirstSection && (
                    <button
                        type="button"
                        onClick={onPrev}
                        className="nav-button prev-button"
                    >
                        ← Previous
                    </button>
                )}
            </div>

            <div className="nav-center">
                <div className="progress-text">
                    Section {currentSection} • Part {currentPart}/3
                </div>
            </div>

            <div className="nav-right">
                {showSubmit ? (
                    <button
                        type="button"
                        onClick={onSubmit}
                        disabled={isSubmitting}
                        className="nav-button submit-button"
                    >
                        {isSubmitting ? 'Submitting...' : '✅ Submit Inspection'}
                    </button>
                ) : (
                    <button
                        type="button"
                        onClick={onNext}
                        className="nav-button next-button"
                    >
                        Next →
                    </button>
                )}
            </div>
        </div>
    );
};

export default NavigationControls;