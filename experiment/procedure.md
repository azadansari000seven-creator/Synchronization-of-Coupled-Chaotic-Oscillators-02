# Procedure

## Before you begin

Read the [theory](theory.md) and note the definitions of coupling strength κ, initial difference Δ, and synchronization error. The simulation starts two identical Rössler oscillators with a difference in their initial *x* values. It displays their *x* signals, phase portraits, absolute error \(|x_1-x_2|\), and recent RMS error calculated from the last 100 samples.

## Simulation steps

1. Open the **Simulation** page. The oscillators start running automatically.
2. Set **Coupling strength κ** to `0`. Watch the *x* signal, synchronization error, and phase portrait as the plots update.
3. Let the traces run for a few seconds. Click **＋ Record reading** to add κ, Δ, elapsed time, and recent RMS error to the on-screen notebook. In the final column, describe whether the two *x* traces remain close or separate over time.
4. Increase κ gradually. Try values such as `0.10`, `0.30`, `0.60`, and `1.00`. At each setting, allow the plots to update, then record the RMS error and describe the traces.
5. Compare the signal and error plots together. A brief decrease in error is not enough; check whether the traces stay close and the error stays low as time advances. Use the phase portraits as additional evidence.
6. Set **Initial difference Δ** to a larger value, such as `0.60`. This restarts the model. Repeat one or more coupling settings and record the results.
7. Use **Pause** to inspect the plots, **Run** to resume, and **Reset** to restart with the selected control values.
8. Repeat readings if useful. Use **Export CSV** to save the observation table, or **Clear** to remove the captured readings. Summarize how changing κ affected the behavior, using recorded RMS values and plot observations. State clearly that the measurement evaluates the *x* signals.

## Observation table

| Coupling strength κ | Initial difference Δ | Recent RMS error | Do the *x* traces stay close? | Notes on error and phase portrait |
|---:|---:|---:|---|---|
| 0.00 | 0.20 |  |  |  |
| 0.10 | 0.20 |  |  |  |
| 0.30 | 0.20 |  |  |  |
| 0.60 | 0.20 |  |  |  |
| 1.00 | 0.20 |  |  |  |
| 0.60 | 0.60 |  |  |  |

## Analysis questions

1. How did the signals behave when κ was zero?
2. How did the recent RMS error change as κ increased?
3. Which plot features and measurements support your conclusion about synchronization of the *x* signals?
4. How did increasing the initial difference affect the observed behavior or the time taken for the error to become small?
5. Why is a single low RMS reading insufficient evidence of sustained synchronization?

## Expected outcome

Learners should be able to describe how coupling changes the signals and use sustained agreement in the time traces and low recent RMS error as evidence when judging synchronization. The results should be interpreted from the observed plots; nonzero coupling alone does not guarantee synchronization.
