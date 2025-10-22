// Configuration
const CONFIG = {
    populationMean: 100,
    populationStd: 15,
    bootstrapSamples: 1000,
    maxCIsToDisplay: 100,
    speedSettings: {
        1: { delay: 1000, label: 'Very Slow' },
        2: { delay: 500, label: 'Slow' },
        3: { delay: 200, label: 'Normal' },
        4: { delay: 50, label: 'Fast' },
        5: { delay: 10, label: 'Very Fast' }
    }
};

// State
let state = {
    isRunning: false,
    sampleSize: 30,
    confidenceLevel: 95,
    speed: 3,
    samplesDrawn: 0,
    cisCovered: 0,
    cisMissed: 0,
    originalSample: [],
    confidenceIntervals: [],
    sampleMeans: [],
    animationTimer: null
};

// Canvas references
let ciCanvas, ciCtx, distCanvas, distCtx;

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    initializeCanvases();
    initializeControls();
    generateOriginalSample();
    updateDisplay();
});

function initializeCanvases() {
    ciCanvas = document.getElementById('ciCanvas');
    ciCtx = ciCanvas.getContext('2d');
    distCanvas = document.getElementById('distributionCanvas');
    distCtx = distCanvas.getContext('2d');

    // Set canvas sizes
    resizeCanvases();
    window.addEventListener('resize', resizeCanvases);
}

function resizeCanvases() {
    const ciPanel = ciCanvas.parentElement;
    const distPanel = distCanvas.parentElement;

    ciCanvas.width = ciPanel.clientWidth - 40;
    ciCanvas.height = 500;

    distCanvas.width = distPanel.clientWidth - 40;
    distCanvas.height = 300;

    drawVisualization();
}

function initializeControls() {
    // Sample size
    const sampleSizeSlider = document.getElementById('sampleSize');
    const sampleSizeValue = document.getElementById('sampleSizeValue');
    sampleSizeSlider.addEventListener('input', (e) => {
        state.sampleSize = parseInt(e.target.value);
        sampleSizeValue.textContent = state.sampleSize;
        if (!state.isRunning) {
            reset();
        }
    });

    // Confidence level
    const confidenceLevelSlider = document.getElementById('confidenceLevel');
    const confidenceLevelValue = document.getElementById('confidenceLevelValue');
    confidenceLevelSlider.addEventListener('input', (e) => {
        state.confidenceLevel = parseInt(e.target.value);
        confidenceLevelValue.textContent = state.confidenceLevel;
    });

    // Speed
    const speedSlider = document.getElementById('speed');
    const speedValue = document.getElementById('speedValue');
    speedSlider.addEventListener('input', (e) => {
        state.speed = parseInt(e.target.value);
        speedValue.textContent = CONFIG.speedSettings[state.speed].label;
        if (state.isRunning) {
            stopAnimation();
            startAnimation();
        }
    });

    // Buttons
    document.getElementById('playPause').addEventListener('click', togglePlayPause);
    document.getElementById('reset').addEventListener('click', reset);
}

function generateOriginalSample() {
    state.originalSample = [];
    for (let i = 0; i < state.sampleSize; i++) {
        state.originalSample.push(randomNormal(CONFIG.populationMean, CONFIG.populationStd));
    }
}

function randomNormal(mean, std) {
    // Box-Muller transform
    const u1 = Math.random();
    const u2 = Math.random();
    const z0 = Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
    return z0 * std + mean;
}

function bootstrapSample(originalSample) {
    const sample = [];
    for (let i = 0; i < originalSample.length; i++) {
        const randomIndex = Math.floor(Math.random() * originalSample.length);
        sample.push(originalSample[randomIndex]);
    }
    return sample;
}

function mean(array) {
    return array.reduce((sum, val) => sum + val, 0) / array.length;
}

function standardDeviation(array) {
    const avg = mean(array);
    const squareDiffs = array.map(value => Math.pow(value - avg, 2));
    return Math.sqrt(mean(squareDiffs));
}

function generateBootstrapCI() {
    // Generate bootstrap resamples
    const bootstrapMeans = [];
    for (let i = 0; i < CONFIG.bootstrapSamples; i++) {
        const sample = bootstrapSample(state.originalSample);
        bootstrapMeans.push(mean(sample));
    }

    // Calculate confidence interval using percentile method
    bootstrapMeans.sort((a, b) => a - b);
    const lowerPercentile = (100 - state.confidenceLevel) / 2;
    const upperPercentile = 100 - lowerPercentile;

    const lowerIndex = Math.floor(bootstrapMeans.length * lowerPercentile / 100);
    const upperIndex = Math.floor(bootstrapMeans.length * upperPercentile / 100);

    const lower = bootstrapMeans[lowerIndex];
    const upper = bootstrapMeans[upperIndex];
    const sampleMean = mean(state.originalSample);

    return {
        lower,
        upper,
        sampleMean,
        containsMean: lower <= CONFIG.populationMean && upper >= CONFIG.populationMean
    };
}

function togglePlayPause() {
    const button = document.getElementById('playPause');
    if (state.isRunning) {
        stopAnimation();
        button.textContent = 'Resume';
    } else {
        startAnimation();
        button.textContent = 'Pause';
    }
}

function startAnimation() {
    state.isRunning = true;
    runSimulationStep();
}

function stopAnimation() {
    state.isRunning = false;
    if (state.animationTimer) {
        clearTimeout(state.animationTimer);
        state.animationTimer = null;
    }
}

function runSimulationStep() {
    if (!state.isRunning) return;

    // Generate new original sample and CI
    generateOriginalSample();
    const ci = generateBootstrapCI();

    // Update state
    state.samplesDrawn++;
    state.sampleMeans.push(ci.sampleMean);

    if (ci.containsMean) {
        state.cisCovered++;
    } else {
        state.cisMissed++;
    }

    // Store CI (limit to max display)
    state.confidenceIntervals.push(ci);
    if (state.confidenceIntervals.length > CONFIG.maxCIsToDisplay) {
        state.confidenceIntervals.shift();
    }

    updateDisplay();
    drawVisualization();

    // Schedule next step
    const delay = CONFIG.speedSettings[state.speed].delay;
    state.animationTimer = setTimeout(runSimulationStep, delay);
}

function reset() {
    stopAnimation();
    state.samplesDrawn = 0;
    state.cisCovered = 0;
    state.cisMissed = 0;
    state.confidenceIntervals = [];
    state.sampleMeans = [];
    generateOriginalSample();
    updateDisplay();
    drawVisualization();
    document.getElementById('playPause').textContent = 'Start';
}

function updateDisplay() {
    document.getElementById('samplesDrawn').textContent = state.samplesDrawn;
    document.getElementById('cisCovered').textContent = state.cisCovered;
    document.getElementById('cisMissed').textContent = state.cisMissed;

    const coverageRate = state.samplesDrawn > 0
        ? ((state.cisCovered / state.samplesDrawn) * 100).toFixed(1) + '%'
        : '—';
    document.getElementById('coverageRate').textContent = coverageRate;
}

function drawVisualization() {
    drawConfidenceIntervals();
    drawSamplingDistribution();
}

function drawConfidenceIntervals() {
    const width = ciCanvas.width;
    const height = ciCanvas.height;

    // Clear canvas
    ciCtx.clearRect(0, 0, width, height);

    if (state.confidenceIntervals.length === 0) {
        ciCtx.fillStyle = '#6b6256';
        ciCtx.font = '16px -apple-system, BlinkMacSystemFont, sans-serif';
        ciCtx.textAlign = 'center';
        ciCtx.fillText('Click "Start" to begin simulation', width / 2, height / 2);
        return;
    }

    // Calculate range for x-axis
    let minVal = CONFIG.populationMean - 30;
    let maxVal = CONFIG.populationMean + 30;

    state.confidenceIntervals.forEach(ci => {
        minVal = Math.min(minVal, ci.lower);
        maxVal = Math.max(maxVal, ci.upper);
    });

    const padding = 60;
    const chartWidth = width - 2 * padding;
    const chartHeight = height - 2 * padding;

    // Draw x-axis
    ciCtx.strokeStyle = '#d4cbb8';
    ciCtx.lineWidth = 2;
    ciCtx.beginPath();
    ciCtx.moveTo(padding, height - padding);
    ciCtx.lineTo(width - padding, height - padding);
    ciCtx.stroke();

    // Draw population mean line
    const meanX = padding + ((CONFIG.populationMean - minVal) / (maxVal - minVal)) * chartWidth;
    ciCtx.strokeStyle = '#4a4238';
    ciCtx.lineWidth = 2;
    ciCtx.setLineDash([5, 5]);
    ciCtx.beginPath();
    ciCtx.moveTo(meanX, padding);
    ciCtx.lineTo(meanX, height - padding);
    ciCtx.stroke();
    ciCtx.setLineDash([]);

    // Draw population mean label
    ciCtx.fillStyle = '#4a4238';
    ciCtx.font = 'bold 14px -apple-system, BlinkMacSystemFont, sans-serif';
    ciCtx.textAlign = 'center';
    ciCtx.fillText('μ = ' + CONFIG.populationMean, meanX, padding - 10);

    // Draw CIs
    const ciHeight = Math.min(chartHeight / CONFIG.maxCIsToDisplay, 5);
    const ciGap = 0.5;

    state.confidenceIntervals.forEach((ci, index) => {
        const y = padding + index * (ciHeight + ciGap);
        const x1 = padding + ((ci.lower - minVal) / (maxVal - minVal)) * chartWidth;
        const x2 = padding + ((ci.upper - minVal) / (maxVal - minVal)) * chartWidth;
        const centerX = padding + ((ci.sampleMean - minVal) / (maxVal - minVal)) * chartWidth;

        // Color based on whether it contains the mean
        const color = ci.containsMean ? '#7c9885' : '#c17767';

        // Draw CI line
        ciCtx.strokeStyle = color;
        ciCtx.lineWidth = 2;
        ciCtx.beginPath();
        ciCtx.moveTo(x1, y);
        ciCtx.lineTo(x2, y);
        ciCtx.stroke();

        // Draw endpoints
        ciCtx.fillStyle = color;
        ciCtx.beginPath();
        ciCtx.arc(x1, y, 2, 0, 2 * Math.PI);
        ciCtx.fill();
        ciCtx.beginPath();
        ciCtx.arc(x2, y, 2, 0, 2 * Math.PI);
        ciCtx.fill();

        // Draw sample mean point
        ciCtx.fillStyle = color;
        ciCtx.beginPath();
        ciCtx.arc(centerX, y, 3, 0, 2 * Math.PI);
        ciCtx.fill();
    });

    // Draw axis labels
    ciCtx.fillStyle = '#6b6256';
    ciCtx.font = '12px -apple-system, BlinkMacSystemFont, sans-serif';
    ciCtx.textAlign = 'center';

    const numTicks = 5;
    for (let i = 0; i <= numTicks; i++) {
        const value = minVal + (i / numTicks) * (maxVal - minVal);
        const x = padding + (i / numTicks) * chartWidth;

        ciCtx.fillText(value.toFixed(1), x, height - padding + 20);

        // Draw tick
        ciCtx.strokeStyle = '#d4cbb8';
        ciCtx.beginPath();
        ciCtx.moveTo(x, height - padding);
        ciCtx.lineTo(x, height - padding + 5);
        ciCtx.stroke();
    }
}

function drawSamplingDistribution() {
    const width = distCanvas.width;
    const height = distCanvas.height;

    // Clear canvas
    distCtx.clearRect(0, 0, width, height);

    if (state.sampleMeans.length === 0) {
        distCtx.fillStyle = '#6b6256';
        distCtx.font = '16px -apple-system, BlinkMacSystemFont, sans-serif';
        distCtx.textAlign = 'center';
        distCtx.fillText('Distribution will appear as samples are drawn', width / 2, height / 2);
        return;
    }

    const padding = 60;
    const chartWidth = width - 2 * padding;
    const chartHeight = height - 2 * padding;

    // Create histogram
    const numBins = 30;
    const minVal = Math.min(...state.sampleMeans);
    const maxVal = Math.max(...state.sampleMeans);
    const binWidth = (maxVal - minVal) / numBins;

    const bins = new Array(numBins).fill(0);
    state.sampleMeans.forEach(value => {
        const binIndex = Math.min(Math.floor((value - minVal) / binWidth), numBins - 1);
        bins[binIndex]++;
    });

    const maxBinCount = Math.max(...bins);

    // Draw axes
    distCtx.strokeStyle = '#d4cbb8';
    distCtx.lineWidth = 2;
    distCtx.beginPath();
    distCtx.moveTo(padding, padding);
    distCtx.lineTo(padding, height - padding);
    distCtx.lineTo(width - padding, height - padding);
    distCtx.stroke();

    // Draw histogram bars
    bins.forEach((count, i) => {
        const x = padding + (i / numBins) * chartWidth;
        const barWidth = chartWidth / numBins;
        const barHeight = (count / maxBinCount) * chartHeight;
        const y = height - padding - barHeight;

        distCtx.fillStyle = '#8b7e6a80';
        distCtx.fillRect(x, y, barWidth - 1, barHeight);
    });

    // Draw population mean line
    const meanX = padding + ((CONFIG.populationMean - minVal) / (maxVal - minVal)) * chartWidth;
    distCtx.strokeStyle = '#4a4238';
    distCtx.lineWidth = 2;
    distCtx.setLineDash([5, 5]);
    distCtx.beginPath();
    distCtx.moveTo(meanX, padding);
    distCtx.lineTo(meanX, height - padding);
    distCtx.stroke();
    distCtx.setLineDash([]);

    // Draw labels
    distCtx.fillStyle = '#6b6256';
    distCtx.font = '12px -apple-system, BlinkMacSystemFont, sans-serif';
    distCtx.textAlign = 'center';

    // X-axis labels
    const numTicks = 5;
    for (let i = 0; i <= numTicks; i++) {
        const value = minVal + (i / numTicks) * (maxVal - minVal);
        const x = padding + (i / numTicks) * chartWidth;

        distCtx.fillText(value.toFixed(1), x, height - padding + 20);
    }

    // Y-axis label
    distCtx.save();
    distCtx.translate(20, height / 2);
    distCtx.rotate(-Math.PI / 2);
    distCtx.textAlign = 'center';
    distCtx.fillText('Frequency', 0, 0);
    distCtx.restore();

    // X-axis label
    distCtx.fillText('Sample Mean', width / 2, height - 10);
}
