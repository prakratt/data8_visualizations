# Bootstrap Confidence Intervals - Interactive Visualization

An interactive web-based tool for understanding bootstrap confidence intervals, created for Data 8: The Foundations of Data Science.

## Overview

This visualization helps students understand:
- How bootstrapping works by resampling from a sample
- What confidence intervals mean in practice
- The long-run frequency interpretation of confidence levels
- Why some confidence intervals miss the true population parameter

## Features

### Interactive Controls
- **Sample Size**: Adjust the size of each sample (10-200)
- **Confidence Level**: Change the confidence level (80-99%)
- **Animation Speed**: Control how fast new samples are generated
- **Play/Pause**: Start, pause, and resume the simulation
- **Reset**: Clear all data and start fresh

### Visualizations

1. **Confidence Intervals Chart**
   - Shows up to 100 most recent confidence intervals
   - Green intervals contain the true population mean (μ)
   - Red intervals miss the population mean
   - Vertical dashed line shows the true population mean

2. **Bootstrap Sampling Distribution**
   - Histogram of all sample means collected so far
   - Shows how the sampling distribution builds up over time
   - Includes the population mean for reference

3. **Statistics Panel**
   - Total number of samples drawn
   - Count of CIs that contain μ (green)
   - Count of CIs that miss μ (red)
   - Overall coverage rate (should approach your confidence level)

## How to Use

1. Open `index.html` in a web browser
2. Read the explanatory text to understand the concepts
3. Adjust the sample size and confidence level as desired
4. Click "Start" to begin the simulation
5. Watch as confidence intervals are generated and displayed
6. Observe how the coverage rate stabilizes around your chosen confidence level
7. Pause at any time to examine the current state
8. Click "Reset" to start over with new settings

## Educational Goals

This tool demonstrates:
- **The Bootstrap Method**: We repeatedly resample with replacement from our original sample to estimate the sampling distribution
- **Confidence Interval Interpretation**: A 95% confidence interval means that 95% of such intervals (in repeated sampling) will contain the true parameter
- **Variability**: Different samples produce different intervals—some will miss the true value, and that's expected
- **Long-run Frequency**: The coverage rate converges to the confidence level as more samples are drawn

## Technical Details

- **Population**: Normal distribution with μ = 100 and σ = 15
- **Bootstrap Samples**: 1,000 bootstrap resamples per confidence interval
- **CI Method**: Percentile method (taking percentiles of the bootstrap distribution)
- **Max Display**: Shows the 100 most recent confidence intervals

## Design

The interface uses a warm, beige color palette designed to be:
- **Cozy**: Easy on the eyes for extended viewing
- **Minimalistic**: Clean design that doesn't distract from the content
- **Accessible**: Clear typography and sufficient contrast
- **Responsive**: Works on different screen sizes

## Based On

This visualization is aligned with the concepts taught in:
- [Computational and Inferential Thinking](https://inferentialthinking.com)
- Data 8: The Foundations of Data Science at UC Berkeley

## Browser Compatibility

Works best in modern browsers (Chrome, Firefox, Safari, Edge). Requires JavaScript to be enabled.
