# Synchronization of Coupled Chaotic Oscillators

An interactive virtual laboratory experiment on how coupling affects two chaotic systems. The simulation uses a pair of identical Rössler oscillators and lets learners compare their signals, phase portraits, and synchronization error as the coupling strength changes.

## Experiment at a glance

- **Topic:** Nonlinear dynamics and chaos
- **Model:** Two symmetrically coupled Rössler oscillators
- **Coupled variable:** *x*
- **Main parameter:** Coupling strength, κ
- **Numerical method:** Fourth-order Runge–Kutta (RK4)

## Learning goals

After completing the experiment, learners should be able to:

- Describe deterministic chaos and sensitivity to initial conditions.
- Explain how symmetric coupling affects the evolution of two oscillators.
- Compare oscillator time traces and phase portraits.
- Use the absolute signal difference and its recent RMS value as evidence when assessing synchronization.
- Explain why a brief low-error interval alone does not establish sustained synchronization.

## Project contents

| File or directory | Purpose |
|---|---|
| [`experiment/aim.md`](experiment/aim.md) | Aim and learning objectives |
| [`experiment/theory.md`](experiment/theory.md) | Model equations, coupling, and synchronization measures |
| [`experiment/procedure.md`](experiment/procedure.md) | Simulation steps and observation table |
| [`experiment/simulation/`](experiment/simulation/) | Interactive browser simulation |
| [`experiment/references.md`](experiment/references.md) | Background references |
| [`pedagogy/`](pedagogy/) | Pedagogical material |
| [`storyboard/`](storyboard/) | Experiment storyboard |

## Run the simulation

Open [`experiment/simulation/index.html`](experiment/simulation/index.html) in a modern web browser. The model runs locally in the page; no build step is needed for this standalone preview.

The controls adjust the coupling strength κ (0 to 1.2) and the initial difference in the oscillators’ *x* values (0.02 to 1.00). Compare the plots and recent RMS error after each change. The numerical parameters, equations, and interpretation are explained in the theory page.

## Model parameters

The Rössler parameters are *a* = 0.2, *b* = 0.2, and *c* = 5.7. The simulation uses a fixed time step of 0.025 model time units. These values are dimensionless model settings, not physical measurements.

## Repository context

This project follows the Virtual Labs experiment structure. The `experiment/` directory contains the learner-facing material and simulator. See [`experiment/README.md`](experiment/README.md) for the repository development workflow.
