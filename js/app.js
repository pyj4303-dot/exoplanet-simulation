/**
 * Main Application Orchestrator for Exoplanet Simulator
 */

document.addEventListener('DOMContentLoaded', () => {
  // Unit conversion helper: 1 M_Jup in Earth masses (~317.82 M_Earth)
  const EARTH_MASSES_PER_JUP = CONSTANTS.M_JUP / CONSTANTS.M_EARTH;

  // 1. Initialize Physics Engine
  const physics = new PhysicsEngine({
    mStarSun: 1.0,
    mPlanetJup: 100.0 / EARTH_MASSES_PER_JUP,
    rStarSun: 1.0,
    rPlanetJup: 1.0,
    semiMajorAxisAU: 0.1,
    inclinationDeg: 0.0, // 0 deg = parallel to line of sight
    eccentricity: 0.0
  });

  // 2. Initialize Renderers
  const rvOrbitRenderer = new OrbitViewRenderer('orbitCanvas', 'spectrumCanvas');
  const rvChartRenderer = new ChartRenderer('rvChartCanvas');

  const transitOrbitRenderer = new OrbitViewRenderer('transitCanvas', null);
  transitOrbitRenderer.setViewMode('transit');
  const lightCurveChartRenderer = new ChartRenderer('lightCurveChartCanvas');

  // Microlensing (Screen 3)
  const microPhysics = new MicrolensingPhysics({
    mLensSun: 0.5,
    mPlanetJup: 3.0,
    u0: 0.20,
    s: 1.05,
    phiDeg: 45.0,
    tE_days: 30.0
  });
  const microViewRenderer = new MicrolensingViewRenderer('microlensingCanvas');
  const microChartRenderer = new MicrolensingChartRenderer('microlensingChartCanvas');

  // State Variables
  let isPlaying = true;
  let animSpeed = 1.0;
  let currentPhase = 0.0;
  let transitTimeDays = 0.0;
  let microTimeDays = -30.0;
  let activeTab = 'rv';

  // Cache DOM Elements
  const btnPlayPause = document.getElementById('btnPlayPause');
  const btnResetPhase = document.getElementById('btnResetPhase');
  const speedSelect = document.getElementById('speedSelect');
  const presetSelect = document.getElementById('presetSelect');
  const btnInfoModal = document.getElementById('btnInfoModal');
  const infoModal = document.getElementById('infoModal');
  const btnCloseModal = document.getElementById('btnCloseModal');

  // Sliders for RV (Screen 1)
  const inputPlanetMass = document.getElementById('inputPlanetMass');
  const inputStarMass = document.getElementById('inputStarMass');
  const inputInclination = document.getElementById('inputInclination');
  const inputSemiMajor = document.getElementById('inputSemiMajor');
  const inputEccentricity = document.getElementById('inputEccentricity');

  // Sliders for Transit (Screen 2)
  const inputPlanetMassTransit = document.getElementById('inputPlanetMassTransit');
  const inputStarMassTransit = document.getElementById('inputStarMassTransit');
  const inputPlanetRadius = document.getElementById('inputPlanetRadius');
  const inputStarRadius = document.getElementById('inputStarRadius');
  const inputInclinationTransit = document.getElementById('inputInclinationTransit');
  const inputSemiMajorTransit = document.getElementById('inputSemiMajorTransit');

  // Value Display Labels & Hints
  const valPlanetMass = document.getElementById('valPlanetMass');
  const valStarMass = document.getElementById('valStarMass');
  const valPlanetMassTransit = document.getElementById('valPlanetMassTransit');
  const valStarMassTransit = document.getElementById('valStarMassTransit');
  const valInclination = document.getElementById('valInclination');
  const valSemiMajor = document.getElementById('valSemiMajor');
  const valEccentricity = document.getElementById('valEccentricity');

  const valPlanetRadius = document.getElementById('valPlanetRadius');
  const valStarRadius = document.getElementById('valStarRadius');
  const valInclinationTransit = document.getElementById('valInclinationTransit');
  const valSemiMajorTransit = document.getElementById('valSemiMajorTransit');

  // Number Inputs for Direct Typing
  const numPlanetMass = document.getElementById('numPlanetMass');
  const numStarMass = document.getElementById('numStarMass');
  const numInclination = document.getElementById('numInclination');
  const numSemiMajor = document.getElementById('numSemiMajor');
  const numEccentricity = document.getElementById('numEccentricity');

  const numPlanetMassTransit = document.getElementById('numPlanetMassTransit');
  const numStarMassTransit = document.getElementById('numStarMassTransit');
  const numPlanetRadius = document.getElementById('numPlanetRadius');
  const numStarRadius = document.getElementById('numStarRadius');
  const numInclinationTransit = document.getElementById('numInclinationTransit');
  const numSemiMajorTransit = document.getElementById('numSemiMajorTransit');

  // Stats Text
  const statPeriod = document.getElementById('statPeriod');
  const statPeriodTransit = document.getElementById('statPeriodTransit');
  const statK = document.getElementById('statK');
  const rvAmplitudeText = document.getElementById('rvAmplitudeText');
  const statTransitDepth = document.getElementById('statTransitDepth');
  const lightCurveDepthText = document.getElementById('lightCurveDepthText');
  const transitStatusText = document.getElementById('transitStatusText');

  // Microlensing Elements (Screen 3)
  const inputPlanetMassMicro = document.getElementById('inputPlanetMassMicro');
  const inputLensStarMass = document.getElementById('inputLensStarMass');
  const inputImpactParamMicro = document.getElementById('inputImpactParamMicro');
  const inputPlanetSepMicro = document.getElementById('inputPlanetSepMicro');
  const inputPlanetPhiMicro = document.getElementById('inputPlanetPhiMicro');
  const inputCrossingTimeMicro = document.getElementById('inputCrossingTimeMicro');

  const numPlanetMassMicro = document.getElementById('numPlanetMassMicro');
  const numLensStarMass = document.getElementById('numLensStarMass');
  const numImpactParamMicro = document.getElementById('numImpactParamMicro');
  const numPlanetSepMicro = document.getElementById('numPlanetSepMicro');
  const numPlanetPhiMicro = document.getElementById('numPlanetPhiMicro');
  const numCrossingTimeMicro = document.getElementById('numCrossingTimeMicro');

  const valPlanetMassMicro = document.getElementById('valPlanetMassMicro');
  const valLensStarMass = document.getElementById('valLensStarMass');
  const valImpactParamMicro = document.getElementById('valImpactParamMicro');
  const valPlanetSepMicro = document.getElementById('valPlanetSepMicro');
  const valPlanetPhiMicro = document.getElementById('valPlanetPhiMicro');
  const valCrossingTimeMicro = document.getElementById('valCrossingTimeMicro');

  const statMaxMagnification = document.getElementById('statMaxMagnification');
  const statPlanetDeltaA = document.getElementById('statPlanetDeltaA');
  const statPlanetPeakTime = document.getElementById('statPlanetPeakTime');
  const microlensingMaxAText = document.getElementById('microlensingMaxAText');
  const microlensingStatusText = document.getElementById('microlensingStatusText');

  // Populate Presets Select Dropdown
  if (presetSelect && typeof EXOPLANET_PRESETS !== 'undefined') {
    EXOPLANET_PRESETS.forEach(preset => {
      const opt = document.createElement('option');
      opt.value = preset.id;
      opt.textContent = `${preset.name} (${preset.category})`;
      presetSelect.appendChild(opt);
    });
  }

  // Tab Switch Handler
  const tabBtns = document.querySelectorAll('.tab-btn');
  tabBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      tabBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      activeTab = btn.dataset.tab;
      document.getElementById('rvTabContent').classList.toggle('active', activeTab === 'rv');
      document.getElementById('transitTabContent').classList.toggle('active', activeTab === 'transit');
      document.getElementById('microlensingTabContent').classList.toggle('active', activeTab === 'microlensing');

      if (activeTab === 'transit') {
        updatePhysicsFromInputs(inputSemiMajorTransit);
      } else if (activeTab === 'rv') {
        updatePhysicsFromInputs(inputSemiMajor);
      }

      setTimeout(() => {
        rvOrbitRenderer.resizeCanvas();
        rvChartRenderer.resizeCanvas();
        transitOrbitRenderer.resizeCanvas();
        lightCurveChartRenderer.resizeCanvas();
        microViewRenderer.resizeCanvas();
        microChartRenderer.resizeCanvas();
      }, 50);
    });
  });

  function loadPreset(presetId) {
    const preset = EXOPLANET_PRESETS.find(p => p.id === presetId);
    if (!preset) return;

    const p = preset.params;
    const mPlanetEarth = p.mPlanetJup * EARTH_MASSES_PER_JUP;
    if (inputPlanetMass) {
      const minE = parseFloat(inputPlanetMass.min || 0.1);
      const maxE = parseFloat(inputPlanetMass.max || 350.0);
      inputPlanetMass.value = Math.max(minE, Math.min(maxE, mPlanetEarth));
    }
    if (inputPlanetMassTransit) inputPlanetMassTransit.value = p.mPlanetJup;
    if (inputStarMass) {
      const minS = parseFloat(inputStarMass.min || 0.1);
      const maxS = parseFloat(inputStarMass.max || 20.0);
      inputStarMass.value = Math.max(minS, Math.min(maxS, p.mStarSun));
    }
    if (inputStarMassTransit) {
      const minST = parseFloat(inputStarMassTransit.min || 0.1);
      const maxST = parseFloat(inputStarMassTransit.max || 5.0);
      inputStarMassTransit.value = Math.max(minST, Math.min(maxST, p.mStarSun));
    }
    if (inputInclination) inputInclination.value = p.inclinationDeg;
    if (inputSemiMajor) inputSemiMajor.value = p.semiMajorAxisAU;
    if (inputEccentricity) inputEccentricity.value = p.eccentricity;

    if (inputPlanetRadius) inputPlanetRadius.value = p.rPlanetJup;
    if (inputStarRadius) inputStarRadius.value = p.rStarSun;
    if (inputInclinationTransit) inputInclinationTransit.value = p.inclinationDeg;
    if (inputSemiMajorTransit) {
      const minT = parseFloat(inputSemiMajorTransit.min || 0.005);
      const maxT = parseFloat(inputSemiMajorTransit.max || 0.100);
      inputSemiMajorTransit.value = Math.max(minT, Math.min(maxT, p.semiMajorAxisAU));
    }

    updatePhysicsFromInputs();
  }

  function updatePhysicsFromInputs(changedSlider) {
    let mP_Jup = 100.0 / EARTH_MASSES_PER_JUP;
    let mP_Earth = 100.0;
    let mS = 1.0;

    if (changedSlider === inputPlanetMassTransit && inputPlanetMassTransit) {
      mP_Jup = parseFloat(inputPlanetMassTransit.value);
      mP_Earth = mP_Jup * EARTH_MASSES_PER_JUP;
    } else if (changedSlider === inputPlanetMass && inputPlanetMass) {
      mP_Earth = parseFloat(inputPlanetMass.value);
      mP_Jup = mP_Earth / EARTH_MASSES_PER_JUP;
    } else if (activeTab === 'transit' && inputPlanetMassTransit) {
      mP_Jup = parseFloat(inputPlanetMassTransit.value);
      mP_Earth = mP_Jup * EARTH_MASSES_PER_JUP;
    } else {
      mP_Earth = parseFloat(inputPlanetMass ? inputPlanetMass.value : 100.0);
      mP_Jup = mP_Earth / EARTH_MASSES_PER_JUP;
    }

    if (changedSlider === inputStarMassTransit && inputStarMassTransit) {
      mS = parseFloat(inputStarMassTransit.value);
    } else if (changedSlider === inputStarMass && inputStarMass) {
      mS = parseFloat(inputStarMass.value);
    } else if (activeTab === 'transit' && inputStarMassTransit) {
      mS = parseFloat(inputStarMassTransit.value);
    } else {
      mS = parseFloat(inputStarMass ? inputStarMass.value : 1.0);
    }

    let inc = 0;
    if (changedSlider === inputInclinationTransit && inputInclinationTransit) {
      inc = parseFloat(inputInclinationTransit.value);
    } else if (changedSlider === inputInclination && inputInclination) {
      inc = parseFloat(inputInclination.value);
    } else if (activeTab === 'transit' && inputInclinationTransit) {
      inc = parseFloat(inputInclinationTransit.value);
    } else {
      inc = parseFloat(inputInclination ? inputInclination.value : 0);
    }

    let a = 0.1;
    if (changedSlider === inputSemiMajorTransit && inputSemiMajorTransit) {
      a = parseFloat(inputSemiMajorTransit.value);
    } else if (changedSlider === inputSemiMajor && inputSemiMajor) {
      a = parseFloat(inputSemiMajor.value);
    } else if (activeTab === 'transit' && inputSemiMajorTransit) {
      a = parseFloat(inputSemiMajorTransit.value);
    } else {
      a = parseFloat(inputSemiMajor ? inputSemiMajor.value : 0.1);
    }

    const ecc = parseFloat(inputEccentricity ? inputEccentricity.value : 0);

    const rP = parseFloat(inputPlanetRadius ? inputPlanetRadius.value : 1.0);
    const rS = parseFloat(inputStarRadius ? inputStarRadius.value : 1.0);

    // Sync sliders within their respective valid ranges
    if (changedSlider === inputPlanetMassTransit && inputPlanetMassTransit) {
      inputPlanetMassTransit.value = mP_Jup;
      if (inputPlanetMass) {
        const minE = parseFloat(inputPlanetMass.min);
        const maxE = parseFloat(inputPlanetMass.max);
        if (mP_Earth >= minE && mP_Earth <= maxE) {
          inputPlanetMass.value = mP_Earth;
        }
      }
    } else if (changedSlider === inputPlanetMass && inputPlanetMass) {
      inputPlanetMass.value = mP_Earth;
      if (inputPlanetMassTransit) {
        const minJ = parseFloat(inputPlanetMassTransit.min);
        const maxJ = parseFloat(inputPlanetMassTransit.max);
        if (mP_Jup >= minJ && mP_Jup <= maxJ) {
          inputPlanetMassTransit.value = mP_Jup;
        }
      }
    } else {
      if (activeTab === 'transit' && inputPlanetMassTransit) {
        inputPlanetMassTransit.value = mP_Jup;
      } else if (activeTab === 'rv' && inputPlanetMass) {
        inputPlanetMass.value = mP_Earth;
      }
    }

    if (changedSlider === inputStarMassTransit && inputStarMassTransit) {
      inputStarMassTransit.value = mS;
      if (inputStarMass && mS >= parseFloat(inputStarMass.min) && mS <= parseFloat(inputStarMass.max)) {
        inputStarMass.value = mS;
      }
    } else if (changedSlider === inputStarMass && inputStarMass) {
      inputStarMass.value = mS;
      if (inputStarMassTransit && mS >= parseFloat(inputStarMassTransit.min) && mS <= parseFloat(inputStarMassTransit.max)) {
        inputStarMassTransit.value = mS;
      }
    } else {
      if (activeTab === 'transit' && inputStarMassTransit) {
        inputStarMassTransit.value = mS;
      } else if (activeTab === 'rv' && inputStarMass) {
        inputStarMass.value = mS;
      }
    }

    if (inputInclination) inputInclination.value = inc;
    if (inputInclinationTransit) inputInclinationTransit.value = inc;

    if (changedSlider === inputSemiMajorTransit && inputSemiMajorTransit) {
      inputSemiMajorTransit.value = a;
      if (inputSemiMajor && a >= parseFloat(inputSemiMajor.min) && a <= parseFloat(inputSemiMajor.max)) {
        inputSemiMajor.value = a;
      }
    } else if (changedSlider === inputSemiMajor && inputSemiMajor) {
      inputSemiMajor.value = a;
      if (inputSemiMajorTransit) {
        const minT = parseFloat(inputSemiMajorTransit.min);
        const maxT = parseFloat(inputSemiMajorTransit.max);
        if (a >= minT && a <= maxT) {
          inputSemiMajorTransit.value = a;
        }
      }
    } else {
      if (activeTab === 'transit' && inputSemiMajorTransit) {
        inputSemiMajorTransit.value = a;
      } else if (activeTab === 'rv' && inputSemiMajor) {
        inputSemiMajor.value = a;
      }
    }

    const getIncLabel = (deg) => {
      if (deg === 0) return '0.0° (평행 - 최대 시선속도)';
      if (deg === 90) return '90.0° (수직 - 시선속도 0)';
      return `${deg.toFixed(1)}°`;
    };

    const rvMpEarth = inputPlanetMass ? parseFloat(inputPlanetMass.value) : mP_Earth;
    const transitMpJup = inputPlanetMassTransit ? parseFloat(inputPlanetMassTransit.value) : mP_Jup;
    const rvMs = inputStarMass ? parseFloat(inputStarMass.value) : mS;
    const transitMs = inputStarMassTransit ? parseFloat(inputStarMassTransit.value) : mS;

    if (valPlanetMass) valPlanetMass.textContent = `${rvMpEarth.toFixed(1)} M_Earth`;
    if (valPlanetMassTransit) valPlanetMassTransit.textContent = `${transitMpJup.toFixed(2)} M_Jup`;
    if (valStarMass) valStarMass.textContent = `${rvMs.toFixed(2)} M_Sun`;
    if (valStarMassTransit) valStarMassTransit.textContent = `${transitMs.toFixed(2)} M_Sun`;
    if (valInclination) {
      valInclination.textContent = inc === 0 ? '(평행 - 최대 시선속도)' : (inc === 90 ? '(수직 - 시선속도 0)' : '');
    }
    if (valEccentricity) valEccentricity.textContent = `${ecc.toFixed(2)}`;

    const rvA = inputSemiMajor ? parseFloat(inputSemiMajor.value) : a;
    const transitA = inputSemiMajorTransit ? parseFloat(inputSemiMajorTransit.value) : a;
    if (valSemiMajor) valSemiMajor.textContent = `${rvA.toFixed(2)} AU`;
    if (valSemiMajorTransit) valSemiMajorTransit.textContent = `${transitA.toFixed(4)} AU`;

    if (valPlanetRadius) valPlanetRadius.textContent = `${rP.toFixed(2)} R_Jup`;
    if (valStarRadius) valStarRadius.textContent = `${rS.toFixed(2)} R_Sun`;
    if (valInclinationTransit) {
      valInclinationTransit.textContent = inc === 0 ? '(평행 - 최대 식현상)' : (inc === 90 ? '(수직 - 식 미발생)' : '');
    }

    // Two-way synchronization with number inputs (when not actively focused by user)
    if (numPlanetMass && document.activeElement !== numPlanetMass) {
      numPlanetMass.value = rvMpEarth.toFixed(1);
    }
    if (numPlanetMassTransit && document.activeElement !== numPlanetMassTransit) {
      numPlanetMassTransit.value = transitMpJup.toFixed(2);
    }
    if (numStarMass && document.activeElement !== numStarMass) {
      numStarMass.value = rvMs.toFixed(2);
    }
    if (numStarMassTransit && document.activeElement !== numStarMassTransit) {
      numStarMassTransit.value = transitMs.toFixed(2);
    }
    if (numInclination && document.activeElement !== numInclination) {
      numInclination.value = inc.toFixed(1);
    }
    if (numInclinationTransit && document.activeElement !== numInclinationTransit) {
      numInclinationTransit.value = inc.toFixed(1);
    }
    if (numSemiMajor && document.activeElement !== numSemiMajor) {
      numSemiMajor.value = rvA.toFixed(2);
    }
    if (numSemiMajorTransit && document.activeElement !== numSemiMajorTransit) {
      numSemiMajorTransit.value = transitA.toFixed(4);
    }
    if (numEccentricity && document.activeElement !== numEccentricity) {
      numEccentricity.value = ecc.toFixed(2);
    }
    if (numPlanetRadius && document.activeElement !== numPlanetRadius) {
      numPlanetRadius.value = rP.toFixed(2);
    }
    if (numStarRadius && document.activeElement !== numStarRadius) {
      numStarRadius.value = rS.toFixed(2);
    }

    physics.updateParams({
      mStarSun: mS,
      mPlanetJup: mP_Jup,
      rStarSun: rS,
      rPlanetJup: rP,
      semiMajorAxisAU: a,
      inclinationDeg: inc,
      eccentricity: ecc
    });
  }

  const allSliders = [
    inputPlanetMass, inputStarMass, inputInclination, inputSemiMajor, inputEccentricity,
    inputPlanetMassTransit, inputStarMassTransit,
    inputPlanetRadius, inputStarRadius, inputInclinationTransit, inputSemiMajorTransit
  ];

  allSliders.forEach(slider => {
    if (slider) {
      slider.addEventListener('input', (e) => {
        if (presetSelect) presetSelect.value = 'custom';
        updatePhysicsFromInputs(e.target);
      });
    }
  });

  // Helper for two-way binding with direct number inputs
  function bindNumberInput(numInput, rangeSlider, updateCallback, decimals = 2) {
    if (!numInput || !rangeSlider) return;

    numInput.addEventListener('input', () => {
      if (presetSelect) presetSelect.value = 'custom';
      const val = parseFloat(numInput.value);
      if (!isNaN(val)) {
        rangeSlider.value = val;
        updateCallback(rangeSlider);
      }
    });

    numInput.addEventListener('change', () => {
      let val = parseFloat(numInput.value);
      const min = parseFloat(numInput.min);
      const max = parseFloat(numInput.max);
      if (isNaN(val)) {
        val = parseFloat(rangeSlider.value);
      } else {
        if (!isNaN(min) && val < min) val = min;
        if (!isNaN(max) && val > max) val = max;
      }
      numInput.value = val.toFixed(decimals);
      rangeSlider.value = val;
      updateCallback(rangeSlider);
    });

    numInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        numInput.blur();
      }
    });
  }

  // Bind direct number typing inputs for RV and Transit
  bindNumberInput(numPlanetMass, inputPlanetMass, updatePhysicsFromInputs, 1);
  bindNumberInput(numStarMass, inputStarMass, updatePhysicsFromInputs, 2);
  bindNumberInput(numInclination, inputInclination, updatePhysicsFromInputs, 1);
  bindNumberInput(numSemiMajor, inputSemiMajor, updatePhysicsFromInputs, 2);
  bindNumberInput(numEccentricity, inputEccentricity, updatePhysicsFromInputs, 2);

  bindNumberInput(numPlanetMassTransit, inputPlanetMassTransit, updatePhysicsFromInputs, 2);
  bindNumberInput(numStarMassTransit, inputStarMassTransit, updatePhysicsFromInputs, 2);
  bindNumberInput(numPlanetRadius, inputPlanetRadius, updatePhysicsFromInputs, 2);
  bindNumberInput(numStarRadius, inputStarRadius, updatePhysicsFromInputs, 2);
  bindNumberInput(numInclinationTransit, inputInclinationTransit, updatePhysicsFromInputs, 1);
  bindNumberInput(numSemiMajorTransit, inputSemiMajorTransit, updatePhysicsFromInputs, 4);

  if (presetSelect) {
    presetSelect.addEventListener('change', (e) => {
      if (e.target.value !== 'custom') {
        loadPreset(e.target.value);
      }
    });
  }

  if (btnPlayPause) {
    btnPlayPause.addEventListener('click', () => {
      isPlaying = !isPlaying;
      btnPlayPause.textContent = isPlaying ? '⏸' : '▶';
    });
  }

  if (btnResetPhase) {
    btnResetPhase.addEventListener('click', () => {
      currentPhase = 0.0;
      transitTimeDays = 0.0;
      microTimeDays = -microPhysics.tSpanDays / 2;
    });
  }

  // Microlensing Slider Handlers
  function updateMicrolensingFromInputs() {
    const mP = parseFloat(inputPlanetMassMicro ? inputPlanetMassMicro.value : 3.0);
    const mL = parseFloat(inputLensStarMass ? inputLensStarMass.value : 0.5);
    const u0 = parseFloat(inputImpactParamMicro ? inputImpactParamMicro.value : 0.20);
    const s = parseFloat(inputPlanetSepMicro ? inputPlanetSepMicro.value : 1.05);
    const phi = parseFloat(inputPlanetPhiMicro ? inputPlanetPhiMicro.value : 45.0);
    const tE = parseFloat(inputCrossingTimeMicro ? inputCrossingTimeMicro.value : 30.0);

    if (valPlanetMassMicro) valPlanetMassMicro.textContent = `${mP.toFixed(2)} M_Jup`;
    if (valLensStarMass) valLensStarMass.textContent = `${mL.toFixed(2)} M_Sun`;
    if (valImpactParamMicro) valImpactParamMicro.textContent = `${u0.toFixed(2)} θ_E`;
    if (valPlanetSepMicro) valPlanetSepMicro.textContent = `${s.toFixed(2)} θ_E`;
    if (valPlanetPhiMicro) valPlanetPhiMicro.textContent = `${phi.toFixed(1)}°`;
    if (valCrossingTimeMicro) valCrossingTimeMicro.textContent = `${tE.toFixed(1)} 일`;

    // Two-way synchronization with Microlensing number inputs
    if (numPlanetMassMicro && document.activeElement !== numPlanetMassMicro) {
      numPlanetMassMicro.value = mP.toFixed(2);
    }
    if (numLensStarMass && document.activeElement !== numLensStarMass) {
      numLensStarMass.value = mL.toFixed(2);
    }
    if (numImpactParamMicro && document.activeElement !== numImpactParamMicro) {
      numImpactParamMicro.value = u0.toFixed(2);
    }
    if (numPlanetSepMicro && document.activeElement !== numPlanetSepMicro) {
      numPlanetSepMicro.value = s.toFixed(2);
    }
    if (numPlanetPhiMicro && document.activeElement !== numPlanetPhiMicro) {
      numPlanetPhiMicro.value = phi.toFixed(1);
    }
    if (numCrossingTimeMicro && document.activeElement !== numCrossingTimeMicro) {
      numCrossingTimeMicro.value = tE.toFixed(1);
    }

    microPhysics.updateParams({
      mLensSun: mL,
      mPlanetJup: mP,
      u0: u0,
      s: s,
      phiDeg: phi,
      tE_days: tE
    });
  }

  const microSliders = [
    inputPlanetMassMicro, inputLensStarMass, inputImpactParamMicro,
    inputPlanetSepMicro, inputPlanetPhiMicro, inputCrossingTimeMicro
  ];
  microSliders.forEach(slider => {
    if (slider) {
      slider.addEventListener('input', () => {
        updateMicrolensingFromInputs();
      });
    }
  });

  // Bind direct number typing inputs for Microlensing
  bindNumberInput(numPlanetMassMicro, inputPlanetMassMicro, () => updateMicrolensingFromInputs(), 2);
  bindNumberInput(numLensStarMass, inputLensStarMass, () => updateMicrolensingFromInputs(), 2);
  bindNumberInput(numImpactParamMicro, inputImpactParamMicro, () => updateMicrolensingFromInputs(), 2);
  bindNumberInput(numPlanetSepMicro, inputPlanetSepMicro, () => updateMicrolensingFromInputs(), 2);
  bindNumberInput(numPlanetPhiMicro, inputPlanetPhiMicro, () => updateMicrolensingFromInputs(), 1);
  bindNumberInput(numCrossingTimeMicro, inputCrossingTimeMicro, () => updateMicrolensingFromInputs(), 1);

  updateMicrolensingFromInputs();

  if (speedSelect) {
    speedSelect.addEventListener('change', (e) => {
      animSpeed = parseFloat(e.target.value);
    });
  }

  function renderMath() {
    if (typeof renderMathInElement === 'function') {
      renderMathInElement(document.body, {
        delimiters: [
          {left: '$$', right: '$$', display: true},
          {left: '\\[', right: '\\]', display: true},
          {left: '\\(', right: '\\)', display: false},
          {left: '$', right: '$', display: false}
        ],
        throwOnError: false
      });
    }
  }

  if (typeof renderMathInElement === 'function') {
    renderMath();
  } else {
    window.addEventListener('load', renderMath);
  }

  if (btnInfoModal && infoModal) {
    btnInfoModal.addEventListener('click', () => {
      infoModal.style.display = 'flex';
      renderMath();
    });
    if (btnCloseModal) btnCloseModal.addEventListener('click', () => infoModal.style.display = 'none');
    infoModal.addEventListener('click', (e) => {
      if (e.target === infoModal) infoModal.style.display = 'none';
    });
  }

  // Fullscreen Management for Each Tab
  const fullscreenButtons = document.querySelectorAll('.btn-fullscreen-toggle');

  function resizeAllCanvases() {
    rvOrbitRenderer.resizeCanvas();
    rvChartRenderer.resizeCanvas();
    transitOrbitRenderer.resizeCanvas();
    lightCurveChartRenderer.resizeCanvas();
    microViewRenderer.resizeCanvas();
    microChartRenderer.resizeCanvas();
  }

  function updateFullscreenButtons(isFullscreen) {
    const isFs = isFullscreen !== undefined 
      ? isFullscreen 
      : (!!document.fullscreenElement || document.body.classList.contains('fullscreen-mode'));

    fullscreenButtons.forEach(btn => {
      const iconSpan = btn.querySelector('.fs-icon');
      const textSpan = btn.querySelector('.fs-text');
      if (isFs) {
        if (iconSpan) iconSpan.textContent = '🗗';
        if (textSpan) textSpan.textContent = '전체화면 종료';
        btn.title = '전체 화면 종료 (원래 크기로 복귀)';
        btn.classList.add('is-active');
      } else {
        if (iconSpan) iconSpan.textContent = '⛶';
        if (textSpan) textSpan.textContent = '전체 화면';
        btn.title = '시뮬레이션 큰 화면으로 보기 (전체 화면)';
        btn.classList.remove('is-active');
      }
    });
  }

  function toggleFullscreen() {
    const isFs = !!document.fullscreenElement || document.body.classList.contains('fullscreen-mode');
    if (!isFs) {
      if (document.documentElement.requestFullscreen) {
        document.documentElement.requestFullscreen()
          .then(() => {
            document.body.classList.add('fullscreen-mode');
            updateFullscreenButtons(true);
            setTimeout(resizeAllCanvases, 60);
          })
          .catch(() => {
            // Fallback for restricted environments
            document.body.classList.add('fullscreen-mode');
            updateFullscreenButtons(true);
            setTimeout(resizeAllCanvases, 60);
          });
      } else if (document.documentElement.webkitRequestFullscreen) {
        document.documentElement.webkitRequestFullscreen();
        document.body.classList.add('fullscreen-mode');
        updateFullscreenButtons(true);
        setTimeout(resizeAllCanvases, 60);
      } else {
        document.body.classList.add('fullscreen-mode');
        updateFullscreenButtons(true);
        setTimeout(resizeAllCanvases, 60);
      }
    } else {
      if (document.fullscreenElement) {
        if (document.exitFullscreen) {
          document.exitFullscreen().catch(() => {});
        } else if (document.webkitExitFullscreen) {
          document.webkitExitFullscreen();
        }
      }
      document.body.classList.remove('fullscreen-mode');
      updateFullscreenButtons(false);
      setTimeout(resizeAllCanvases, 60);
    }
  }

  fullscreenButtons.forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      toggleFullscreen();
    });
  });

  document.addEventListener('fullscreenchange', () => {
    const isFs = !!document.fullscreenElement;
    document.body.classList.toggle('fullscreen-mode', isFs);
    updateFullscreenButtons(isFs);
    setTimeout(resizeAllCanvases, 60);
  });

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && document.body.classList.contains('fullscreen-mode') && !document.fullscreenElement) {
      document.body.classList.remove('fullscreen-mode');
      updateFullscreenButtons(false);
      setTimeout(resizeAllCanvases, 60);
    }
  });

  updateFullscreenButtons(false);

  updatePhysicsFromInputs();

  let lastTime = performance.now();

  function animate(now) {
    const dt = (now - lastTime) / 1000;
    lastTime = now;

    if (isPlaying) {
      const phaseDelta = (dt / 8.0) * animSpeed;
      currentPhase = (currentPhase + phaseDelta) % 1.0;
    }

    const currentState = physics.getStateAtPhase(currentPhase);
    const fullData = physics.generateFullOrbitData();

    if (statPeriod) statPeriod.textContent = `${physics.periodDays.toFixed(1)} 일`;
    if (statPeriodTransit) statPeriodTransit.textContent = `${physics.periodDays.toFixed(1)} 일`;
    if (statK) statK.textContent = `${physics.K.toFixed(2)} m/s`;
    if (rvAmplitudeText) rvAmplitudeText.textContent = `진폭 K: ${physics.K.toFixed(2)} m/s`;

    if (statTransitDepth) statTransitDepth.textContent = `${fullData.maxDepthPercent} %`;
    if (lightCurveDepthText) lightCurveDepthText.textContent = `식 깊이: ${fullData.maxDepthPercent} %`;

    if (activeTab === 'rv') {
      rvOrbitRenderer.render(physics, currentState);
      rvChartRenderer.renderRadialVelocity(
        fullData.rvData, 
        currentPhase, 
        physics.K, 
        fullData.periodDays, 
        fullData.rvTimeSpanDays
      );
    } else if (activeTab === 'transit') {
      if (isPlaying) {
        const daysDelta = (dt / 8.0) * animSpeed * physics.periodDays;
        transitTimeDays += daysDelta;
      }
      const transitPhase = ((transitTimeDays / physics.periodDays) % 1.0 + 1.0) % 1.0;
      const transitState = physics.getStateAtPhase(transitPhase);

      if (transitStatusText) {
        if (transitState.isTransiting) {
          transitStatusText.textContent = '● 1차 식 진행 중 (행성이 항성 앞 통과)';
          transitStatusText.style.color = 'var(--primary-green)';
        } else {
          const relX = (transitState.planetPos.x - transitState.starPos.x);
          const relY = (transitState.planetPos.y - transitState.starPos.y);
          const projDistMeters = Math.sqrt(relX * relX + relY * relY);
          const isBehindZ = transitState.planetPos.z <= transitState.starPos.z;
          const isOcculted = isBehindZ && (projDistMeters < physics.rStar + physics.rPlanet);

          if (isOcculted) {
            transitStatusText.textContent = '● 2차 식 진행 중 (행성이 항성 뒤로 가려짐)';
            transitStatusText.style.color = 'var(--primary-pink)';
          } else {
            transitStatusText.textContent = '● 정상 관측 중 (식 발생 없음)';
            transitStatusText.style.color = 'var(--primary-cyan)';
          }
        }
      }

      // 동적 슬라이딩 윈도우 계산: 2.5주기 폭을 유지하며 1.8주기 이후 시간축이 우측으로 계속 전진
      const windowSpanDays = physics.periodDays * 2.5;
      const startDays = transitTimeDays < physics.periodDays * 1.8 
        ? 0.0 
        : transitTimeDays - physics.periodDays * 1.8;
      const endDays = startDays + windowSpanDays;
      const windowData = physics.generateLightCurveWindow(startDays, endDays);

      transitOrbitRenderer.render(physics, transitState);
      lightCurveChartRenderer.renderLightCurve(
        windowData, 
        transitTimeDays, 
        fullData.maxDepthPercent, 
        fullData.hasTransit, 
        physics.periodDays, 
        startDays, 
        endDays
      );
    } else if (activeTab === 'microlensing') {
      const halfSpan = microPhysics.tSpanDays / 2;
      if (isPlaying) {
        // -30일에서 +30일까지 약 12초에 걸쳐 통과
        const dtDays = (dt / 12.0) * animSpeed * microPhysics.tSpanDays;
        microTimeDays += dtDays;
        if (microTimeDays > halfSpan) {
          microTimeDays = -halfSpan;
        }
      }

      const microState = microPhysics.getStateAtTime(microTimeDays);
      const microFullData = microPhysics.generateLightCurve();

      if (microlensingMaxAText) {
        microlensingMaxAText.textContent = `최대 증폭 A: ${microFullData.maxA.toFixed(2)} 배`;
      }
      if (statMaxMagnification) {
        statMaxMagnification.textContent = `${microFullData.maxA.toFixed(2)} 배`;
      }
      if (statPlanetDeltaA) {
        statPlanetDeltaA.textContent = `+${microFullData.maxDeltaA.toFixed(2)} 배`;
      }
      if (statPlanetPeakTime) {
        const sign = microFullData.planetPeakTime >= 0 ? '+' : '';
        statPlanetPeakTime.textContent = `${sign}${microFullData.planetPeakTime.toFixed(1)} 일`;
      }
      if (microlensingStatusText) {
        if (microState.isNearPlanet) {
          microlensingStatusText.textContent = '★ 행성 중력 렌즈 미세 피크 발생 중!';
          microlensingStatusText.style.color = 'var(--primary-green)';
        } else {
          microlensingStatusText.textContent = '● 렌즈계가 배경별 앞을 통과하는 중';
          microlensingStatusText.style.color = 'var(--primary-cyan)';
        }
      }

      microViewRenderer.render(microPhysics, microState);
      microChartRenderer.render(
        microFullData.data,
        microTimeDays,
        microFullData.maxA,
        microFullData.maxDeltaA,
        microFullData.planetPeakTime
      );
    }

    requestAnimationFrame(animate);
  }

  requestAnimationFrame(animate);
});
