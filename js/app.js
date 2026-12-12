import { startDashboard, inlineActions } from './ui/dashboard.js';

// Inline HTML controls remain compatible while implementation lives in ES modules.
if (typeof window !== 'undefined') {
    Object.assign(window, inlineActions);
    if (typeof document !== 'undefined') {
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', startDashboard, { once: true });
        } else {
            startDashboard();
        }
    }
}
