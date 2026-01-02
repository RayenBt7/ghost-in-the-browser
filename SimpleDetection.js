// Simple automation detection script
// This can be included in the site to detect potential automation

let clickCount = 0;
let lastClickTime = 0;

document.addEventListener('click', function() {
    const now = Date.now();
    clickCount++;
    if (now - lastClickTime < 500) { // Clicks too fast
        console.warn('Rapid clicking detected. Possible automation.');
    }
    lastClickTime = now;
    // Reset count after 10 seconds
    setTimeout(() => clickCount = 0, 10000);
});

// Check for headless browser indicators
if (navigator.webdriver || window.outerHeight === 0) {
    console.warn('Headless browser detected.');
}

// Check for unusual timing
let formSubmitTimes = [];
document.addEventListener('submit', function(e) {
    const now = Date.now();
    formSubmitTimes.push(now);
    if (formSubmitTimes.length > 5) {
        formSubmitTimes.shift();
        const avgInterval = (now - formSubmitTimes[0]) / (formSubmitTimes.length - 1);
        if (avgInterval < 2000) { // Submits too frequent
            console.warn('Frequent form submissions detected. Possible automation.');
            e.preventDefault(); // Block submission
        }
    }
});
