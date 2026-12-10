# Theory

## 1. Chaotic oscillators

A dynamical system evolves according to rules that depend on its current state. A chaotic system is deterministic, yet its trajectory can be highly sensitive to small changes in initial conditions. Two similar oscillators may therefore develop very different trajectories when they evolve independently.

This experiment studies two identical Rössler oscillators. For suitable parameter values, a Rössler oscillator has bounded, aperiodic motion.

## 2. The Rössler system

The state of oscillator *i* is described by three variables, \((x_i,y_i,z_i)\). Its equations are

```text
dxᵢ/dt = −yᵢ − zᵢ
dyᵢ/dt =  xᵢ + a yᵢ
dzᵢ/dt =  b + zᵢ(xᵢ − c)
```

The simulation uses the parameter values

```text
a = 0.2,   b = 0.2,   c = 5.7
```

These are dimensionless model parameters, not physical units.

## 3. Symmetric coupling

The two oscillators are coupled through their *x* variables. The coupling is symmetric: each oscillator responds to the difference between its own *x* value and the other oscillator’s *x* value.

```text
dx₁/dt = −y₁ − z₁ + κ(x₂ − x₁)
dy₁/dt =  x₁ + a y₁
dz₁/dt =  b + z₁(x₁ − c)

dx₂/dt = −y₂ − z₂ + κ(x₁ − x₂)
dy₂/dt =  x₂ + a y₂
dz₂/dt =  b + z₂(x₂ − c)
```

Here, κ (kappa) is the coupling strength. At κ = 0 the oscillators evolve independently. For κ > 0, the coupling terms tend to reduce the difference between their *x* values. The control in the simulation ranges from 0 to 1.2. Whether the signals synchronize depends on the system’s dynamics and the chosen coupling; synchronization is something to assess from the results, not assume.

## 4. Initial conditions and transient behavior

The simulation starts with

```text
(x₁, y₁, z₁) = (0.1, 0, 0)
(x₂, y₂, z₂) = (0.1 + Δ, 0, 0)
```

where Δ is the selected initial difference (0.02 to 1.00). Thus, only the starting *x* coordinates differ. Before plotting, the model advances through a warm-up period to move past the initial transient. Changing Δ restarts the simulation. Changing κ changes the coupling used in subsequent integration steps.

## 5. Measuring synchronization

The plotted synchronization error is the absolute difference between the two *x* signals:

```text
eₓ(t) = |x₁(t) − x₂(t)|
```

The displayed recent RMS error is calculated from the last 100 error samples:

```text
RMS(eₓ) = sqrt((1/N) Σ eₓ(tⱼ)²),   N = 100
```

A low RMS value means the two *x* signals have been close over that recent window. Look for sustained low error and overlapping time traces; compare the phase portraits as additional visual evidence. A brief dip in error alone does not establish sustained synchronization. This measure concerns the *x* signals and should not by itself be interpreted as proof that all three state variables are identical.

## 6. Numerical integration

The model is integrated using the fixed-step, fourth-order Runge–Kutta (RK4) method with time step \(\Delta t = 0.025\) model time units. The plots display a moving window of recent samples. This is an idealized numerical simulation; it does not include measurement noise, component tolerances, or an electronic circuit implementation.

## 7. Interpretation

Compare κ = 0 with several positive coupling values. Record the recent RMS error and note whether the time traces remain close as the plot advances. Repeat with a different initial difference. Use both measured error and plotted behavior when describing the effect of coupling.

For background reading, see [`references.md`](references.md).
