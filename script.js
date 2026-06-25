/* ==========================================================================
   CYBER_HUD // ENGINE CONTROLLER
   Manages power-on intro, Linux boot sequence logger, transition animations,
   chronometer clock systems, dynamic telemetry trackers, canvas particle grids,
   PowerShell commands parser, and dual keyboard handlers.
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  // Sound Nodes
  const audioClick = document.getElementById('audio-click');
  const audioKeypress = document.getElementById('audio-keypress');
  const audioBoot = document.getElementById('audio-boot');

  function playClick() {
    audioClick.currentTime = 0;
    audioClick.play().catch(() => {});
  }

  function playKeypress() {
    audioKeypress.currentTime = 0;
    audioKeypress.play().catch(() => {});
  }

  function playBoot() {
    audioBoot.currentTime = 0;
    audioBoot.play().catch(() => {});
  }

  /* --------------------------------------------------------------------------
     1. Particles Canvas drifting engine
     -------------------------------------------------------------------------- */
  const canvas = document.getElementById('particle-canvas');
  const ctx = canvas.getContext('2d');
  let particlesArray = [];
  const numberOfParticles = 35;

  function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }
  window.addEventListener('resize', resizeCanvas);
  resizeCanvas();

  class Particle {
    constructor() {
      this.x = Math.random() * canvas.width;
      this.y = Math.random() * canvas.height;
      this.size = Math.random() * 2 + 0.5;
      this.speedX = Math.random() * 0.3 - 0.15;
      this.speedY = Math.random() * -0.5 - 0.1; // Float upward
      this.opacity = Math.random() * 0.4 + 0.2;
    }
    update() {
      this.x += this.speedX;
      this.y += this.speedY;
      if (this.y < 0) {
        this.y = canvas.height;
        this.x = Math.random() * canvas.width;
      }
      if (this.x < 0 || this.x > canvas.width) {
        this.x = Math.random() * canvas.width;
      }
    }
    draw() {
      ctx.fillStyle = `rgba(255, 140, 0, ${this.opacity})`;
      ctx.shadowBlur = 3;
      ctx.shadowColor = '#ff8c00';
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0; // Reset
    }
  }

  function initParticles() {
    particlesArray = [];
    for (let i = 0; i < numberOfParticles; i++) {
      particlesArray.push(new Particle());
    }
  }

  function animateParticles() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (let i = 0; i < particlesArray.length; i++) {
      particlesArray[i].update();
      particlesArray[i].draw();
    }
    requestAnimationFrame(animateParticles);
  }

  initParticles();
  animateParticles();

  /* --------------------------------------------------------------------------
     2. Power-on Linux Boot Sequence & Logo Transitions
     -------------------------------------------------------------------------- */
  const bootLogs = [
    { text: "Loading Kernel Core Linux v5.15.0-89-generic...", type: "" },
    { text: "Detecting CPU: AMD EPYC 7763 64-Core Processor...", type: "" },
    { text: "Initializing RAM: 65536MB LPDDR5 ECC Check OK [64GB]...", type: "ok" },
    { text: "Loading Graphics Driver: AMD Radeon Instinct MI200...", type: "" },
    { text: "Starting Firewall rules: IPTables security shields loaded...", type: "ok" },
    { text: "Checking Network topology: DHCP configuration...", type: "" },
    { text: "Starting SSH daemon service on port 22...", type: "ok" },
    { text: "Loading Modules: kernel modules mounting...", type: "" },
    { text: "Detecting USB Devices: Keyboard, Mouse, Reticle scanner...", type: "ok" },
    { text: "Loading File System: /dev/sda1 encrypted overlay mounted...", type: "" },
    { text: "Verifying Packages: SHA-256 signatures check clear...", type: "ok" },
    { text: "Checking Security credentials: core permissions ok...", type: "ok" },
    { text: "Initializing Services: systemd process stack loaded...", type: "" },
    { text: "Connecting Network gateway: 172.16.254.1 link active...", type: "ok" },
    { text: "Launching RJ⚠️ graphical environment...", type: "warn" },
    { text: "Authentication Successful: security handshake completed...", type: "ok" },
    { text: "Access Granted to root node cluster...", type: "ok" },
    { text: "System Ready. Initializing dashboard load.", type: "success" }
  ];

  const bootLogContainer = document.getElementById('boot-log-container');
  const bootConsole = document.getElementById('boot-console');
  const logoTransition = document.getElementById('logo-transition');
  const introScreen = document.getElementById('intro-screen');
  const desktopContainer = document.getElementById('desktop-container');
  const loadingBar = document.querySelector('.loading-bar');

  let logIndex = 0;

  function runBootLogs() {
    if (logIndex >= bootLogs.length) {
      setTimeout(transitionToLogo, 1000);
      return;
    }

    const log = bootLogs[logIndex];
    const logLine = document.createElement('div');
    logLine.className = `boot-line ${log.type === 'ok' ? 'ok' : log.type === 'warn' ? 'warn' : log.type === 'success' ? 'ok success-text' : ''}`;
    
    // Simulate typing prefix speed
    logLine.textContent = `> ${log.text}`;
    bootLogContainer.appendChild(logLine);
    bootLogContainer.scrollTop = bootLogContainer.scrollHeight;

    logIndex++;
    // Types next line with slightly randomized intervals
    setTimeout(runBootLogs, 150 + Math.random() * 200);
  }

  // Trigger boot sequence with initial pause
  setTimeout(runBootLogs, 800);

  function transitionToLogo() {
    // Fade out console, reveal scaling logo
    bootConsole.style.display = 'none';
    logoTransition.classList.remove('hidden');
    playBoot();

    // Trigger loading bar width progress
    let loadProgress = 0;
    const loadInterval = setInterval(() => {
      loadProgress += Math.floor(Math.random() * 10) + 2;
      if (loadProgress >= 100) {
        loadProgress = 100;
        clearInterval(loadInterval);
        setTimeout(revealDashboard, 800);
      }
      loadingBar.style.width = loadProgress + '%';
    }, 150);
  }

  function revealDashboard() {
    introScreen.style.opacity = 0;
    introScreen.style.visibility = 'hidden';
    desktopContainer.classList.add('active');
    
    // Launch terminal typewriter startup message
    initializeConsoleLogs();
  }

  /* --------------------------------------------------------------------------
     3. Clock Chronometer & Left Subclock
     -------------------------------------------------------------------------- */
  const timeDisplay = document.getElementById('time-display');
  const dateDisplay = document.getElementById('date-display');
  const panelClockTime = document.getElementById('panel-clock-time');
  const panelClockDate = document.getElementById('panel-clock-date');

  function updateChrono() {
    const now = new Date();

    // Formatting time (HH:MM:SS)
    const hours = String(now.getHours()).padStart(2, '0');
    const minutes = String(now.getMinutes()).padStart(2, '0');
    const seconds = String(now.getSeconds()).padStart(2, '0');
    timeDisplay.textContent = `${hours}:${seconds}:${seconds}`; // Visual design choice: seconds duplicated or visual layout indicator
    timeDisplay.textContent = `${hours}:${minutes}:${seconds}`;

    // Formatting date (YYYY.MM.DD)
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    dateDisplay.textContent = `${year}.${month}.${day}`;

    // Left Panel clock
    panelClockTime.textContent = `${hours}:${minutes}`;
    
    // Left panel date text
    const months = ["JANUARY", "FEBRUARY", "MARCH", "APRIL", "MAY", "JUNE", "JULY", "AUGUST", "SEPTEMBER", "OCTOBER", "NOVEMBER", "DECEMBER"];
    panelClockDate.textContent = `${months[now.getMonth()]} ${day}, ${year}`;
  }

  setInterval(updateChrono, 1000);
  updateChrono();

  /* --------------------------------------------------------------------------
     4. Dynamic Telemetry Randomizer
     -------------------------------------------------------------------------- */
  const telemetryStats = {
    cpu: 45,
    gpu: 52,
    ram: 60,
    storage: 72,
    temp: 42,
    battery: 100
  };

  function updateTelemetry() {
    // Generate minor fluctuations
    telemetryStats.cpu = Math.floor(Math.max(10, Math.min(99, telemetryStats.cpu + (Math.random() * 16 - 8))));
    telemetryStats.gpu = Math.floor(Math.max(20, Math.min(99, telemetryStats.gpu + (Math.random() * 12 - 6))));
    telemetryStats.ram = Math.floor(Math.max(40, Math.min(92, telemetryStats.ram + (Math.random() * 4 - 2))));
    telemetryStats.temp = Math.floor(Math.max(30, Math.min(85, telemetryStats.temp + (Math.random() * 8 - 4))));
    
    if (Math.random() > 0.95) {
      telemetryStats.battery = Math.max(10, telemetryStats.battery - 1);
    }
    if (Math.random() > 0.98) {
      telemetryStats.storage = Math.min(99, telemetryStats.storage + (Math.random() > 0.5 ? 1 : -1));
    }

    // Update UI elements
    updateProgress('tel-cpu', telemetryStats.cpu);
    updateProgress('tel-gpu', telemetryStats.gpu);
    updateProgress('tel-ram', telemetryStats.ram);
    updateProgress('tel-storage', telemetryStats.storage);
    updateProgress('tel-temp', telemetryStats.temp, '°C');
    updateProgress('tel-bat', telemetryStats.battery);
  }

  function updateProgress(id, value, suffix = "%") {
    const wrapper = document.getElementById(id);
    if (!wrapper) return;

    const valLabel = wrapper.querySelector('.item-value');
    const progressBar = wrapper.querySelector('.progress-bar');
    const progressGlow = wrapper.querySelector('.progress-bar-glow');

    valLabel.textContent = `${value}${suffix}`;
    progressBar.style.width = `${value}%`;
    progressGlow.style.width = `${value}%`;
  }

  setInterval(updateTelemetry, 2500);
  updateTelemetry();

  /* --------------------------------------------------------------------------
     5. System Micro Logs Stream (Left Panel)
     -------------------------------------------------------------------------- */
  const microLogsContainer = document.getElementById('micro-logs-container');
  const microLogsTemplates = [
    "[SEC] Shell credentials verified successfully.",
    "[NET] Established encrypted connection via gateway.",
    "[SYS] Cooling fan array running at optimal speed.",
    "[SEC] Port scanner scanning external vulnerabilities...",
    "[SYS] RAM cache blocks cleared to free space.",
    "[NET] Diagnostic ping returned 12ms latency.",
    "[SEC] Threat score: 0.00 (Zero vulnerabilities found)",
    "[SYS] Primary core temperature holding steady.",
    "[NET] Upload rates checked at 48.2 Mb/s.",
    "[SEC] Cryptographic signature check completed: OK."
  ];

  function addMicroLog() {
    const time = new Date();
    const ts = `${String(time.getHours()).padStart(2, '0')}:${String(time.getMinutes()).padStart(2, '0')}:${String(time.getSeconds()).padStart(2, '0')}`;
    const randLog = microLogsTemplates[Math.floor(Math.random() * microLogsTemplates.length)];
    
    const line = document.createElement('div');
    line.className = 'micro-log-line';
    line.textContent = `[${ts}] ${randLog}`;
    
    microLogsContainer.appendChild(line);
    microLogsContainer.scrollTop = microLogsContainer.scrollHeight;

    while (microLogsContainer.children.length > 20) {
      microLogsContainer.removeChild(microLogsContainer.firstChild);
    }
  }

  setInterval(addMicroLog, 4000);
  addMicroLog();

  /* --------------------------------------------------------------------------
     6. SVG Radar Sweep Orbiting Target Coordinator
     -------------------------------------------------------------------------- */
  const hudTgt1 = document.getElementById('hud-tgt-1');
  const hudTgt2 = document.getElementById('hud-tgt-2');
  const radBearing = document.getElementById('rad-bearing');
  const radStatus = document.getElementById('rad-status');

  function updateRadarTargetPositions() {
    // Generate minor drifting vectors
    const t1X = Math.floor(Math.max(-85, Math.min(85, 35 + (Math.random() * 8 - 4))));
    const t1Y = Math.floor(Math.max(-85, Math.min(85, -45 + (Math.random() * 8 - 4))));
    hudTgt1.setAttribute('transform', `translate(${t1X}, ${t1Y})`);

    const t2X = Math.floor(Math.max(-85, Math.min(85, -60 + (Math.random() * 10 - 5))));
    const t2Y = Math.floor(Math.max(-85, Math.min(85, 25 + (Math.random() * 10 - 5))));
    hudTgt2.setAttribute('transform', `translate(${t2X}, ${t2Y})`);

    // Bearing readout calculation
    const currentAngle = (Math.random() * 360).toFixed(1);
    radBearing.textContent = `BEARING: ${currentAngle}°`;
    
    const threatScore = Math.random();
    radStatus.textContent = threatScore > 0.85 ? "SECTOR: SCANNING" : "SECTOR: ACTIVE";
    radStatus.className = threatScore > 0.85 ? "success-text" : "";
  }

  setInterval(updateRadarTargetPositions, 2000);
  updateRadarTargetPositions();

  /* --------------------------------------------------------------------------
     7. Network Metrics Speed & Packet Graph Fluctuator
     -------------------------------------------------------------------------- */
  const speedUp = document.getElementById('speed-up');
  const speedDown = document.getElementById('speed-down');
  const pingVal = document.getElementById('ping-val');
  const pingIndicator = document.getElementById('ping-indicator');
  const packetChart = document.getElementById('packet-flow-chart');

  function updateNetTelemetry() {
    const up = (Math.random() * 15 + 40).toFixed(1);
    const down = (Math.random() * 80 + 240).toFixed(1);
    const ping = Math.floor(Math.random() * 8 + 6);

    speedUp.textContent = `${up} Mb/s`;
    speedDown.textContent = `${down} Mb/s`;
    pingVal.textContent = `${ping}ms`;
    pingIndicator.textContent = `PING: ${ping}ms`;

    // Fluctuating chart lines
    const bars = packetChart.querySelectorAll('.chart-bar');
    bars.forEach(bar => {
      const currentHeight = parseInt(bar.style.height);
      const newHeight = Math.max(10, Math.min(95, currentHeight + (Math.random() * 30 - 15)));
      bar.style.height = `${newHeight}%`;
    });
  }

  setInterval(updateNetTelemetry, 2000);
  updateNetTelemetry();

  /* --------------------------------------------------------------------------
     8. PowerShell shell commands writer & parser
     -------------------------------------------------------------------------- */
  const terminalScreen = document.getElementById('terminal-screen');
  const terminalHistory = document.getElementById('terminal-history');
  const terminalBuffer = document.getElementById('terminal-buffer');

  const shellStartupLogs = [
    { text: "Windows PowerShell", type: "" },
    { text: "Copyright (C) Microsoft Corporation. All rights reserved.", type: "" },
    { text: "Try the new cross-platform PowerShell https://aka.ms/pscore6", type: "" },
    { text: "Initializing Secure Connection Link via port 22...", type: "sys-warn" },
    { text: "Credentials approved. System session active.", type: "sys-info" }
  ];

  let startupLogIdx = 0;
  function initializeConsoleLogs() {
    if (startupLogIdx >= shellStartupLogs.length) return;
    
    const log = shellStartupLogs[startupLogIdx];
    printConsoleLine(log.text, log.type);
    startupLogIdx++;
    
    setTimeout(initializeConsoleLogs, 300 + Math.random() * 200);
  }

  function printConsoleLine(text, type = "") {
    const line = document.createElement('div');
    line.className = `terminal-line ${type}`;
    line.textContent = text;
    terminalHistory.appendChild(line);
    
    // Prune logs
    while (terminalHistory.children.length > 40) {
      terminalHistory.removeChild(terminalHistory.firstChild);
    }
    terminalScreen.scrollTop = terminalScreen.scrollHeight;
  }

  let inputBuffer = "";

  function keyPressInput(char) {
    playKeypress();
    inputBuffer += char;
    terminalBuffer.textContent = inputBuffer;
    terminalScreen.scrollTop = terminalScreen.scrollHeight;
  }

  function keyBackspaceInput() {
    playKeypress();
    inputBuffer = inputBuffer.slice(0, -1);
    terminalBuffer.textContent = inputBuffer;
  }

  function executeShellCommand() {
    const commandLine = inputBuffer.trim();
    if (commandLine.length === 0) {
      printConsoleLine("PS F:\\RJ⚜️\\CyberHUD>", "");
      return;
    }

    printConsoleLine(`PS F:\\RJ⚜️\\CyberHUD> ${commandLine}`, "cmd-echo");
    playClick();

    const tokens = commandLine.toLowerCase().split(/\s+/);
    const command = tokens[0];

    inputBuffer = "";
    terminalBuffer.textContent = "";

    switch (command) {
      case 'help':
        printConsoleLine("=== AUTHORIZED POWERSHELL COMMAND DIRECTORY ===", "sys-warn");
        printConsoleLine("help        : Display terminal command guide", "sys-info");
        printConsoleLine("system      : Print telemetry core specification readouts", "sys-info");
        printConsoleLine("scan        : Perform visual radar sweep diagnostics", "sys-info");
        printConsoleLine("ping        : Gateway network latency tests", "sys-info");
        printConsoleLine("files       : Directory listing for F:\\RJ⚜️\\CyberHUD", "sys-info");
        printConsoleLine("clear       : Flush terminal output memory", "sys-info");
        printConsoleLine("reboot      : Reboot the OS console workspace", "sys-info");
        break;

      case 'system':
        printConsoleLine("Checking telemetry metrics specs...", "sys-info");
        setTimeout(() => {
          printConsoleLine(`[CPU] AMD EPYC Core: ${telemetryStats.cpu}% Utilization`, "sys-info");
          printConsoleLine(`[GPU] Radeon Core  : ${telemetryStats.gpu}% Load - Temp: ${telemetryStats.temp}°C`, "sys-info");
          printConsoleLine(`[RAM] allocated ECC: ${telemetryStats.ram}% Consumption`, "sys-info");
          printConsoleLine(`[PWR] Reserve Cell : ${telemetryStats.battery}% Capacity`, "sys-info");
        }, 400);
        break;

      case 'scan':
        printConsoleLine("Calibrating target radar sweeps...", "sys-info");
        setTimeout(() => {
          printConsoleLine("Target 1: range 12KM - coordinates [35, -45]", "sys-warn");
          printConsoleLine("Target 2: range 28KM - coordinates [-60, 25]", "sys-warn");
          printConsoleLine("Sensor ping feedback finalized.", "sys-info");
        }, 600);
        break;

      case 'ping':
        printConsoleLine("Pinging diagnostic servers...", "sys-info");
        setTimeout(() => {
          printConsoleLine(`Reply from 172.16.254.1: bytes=32 time=${Math.floor(Math.random() * 4 + 4)}ms TTL=64`, "sys-info");
          printConsoleLine(`Reply from 172.16.254.1: bytes=32 time=${Math.floor(Math.random() * 4 + 4)}ms TTL=64`, "sys-info");
        }, 300);
        break;

      case 'files':
      case 'dir':
      case 'ls':
        printConsoleLine("Directory of F:\\RJ⚜️\\CyberHUD", "sys-warn");
        printConsoleLine("06/25/2026  05:43 PM    <DIR>          assets", "sys-info");
        printConsoleLine("06/25/2026  05:43 PM               843 index.html", "sys-info");
        printConsoleLine("06/25/2026  05:43 PM              1208 style.css", "sys-info");
        printConsoleLine("06/25/2026  05:43 PM               930 script.js", "sys-info");
        break;

      case 'clear':
      case 'cls':
        terminalHistory.innerHTML = "";
        break;

      case 'reboot':
        printConsoleLine("Initiating system reboot procedures...", "sys-err");
        setTimeout(() => {
          introScreen.style.opacity = 1;
          introScreen.style.visibility = 'visible';
          desktopContainer.classList.remove('active');
          bootLogContainer.innerHTML = "";
          logIndex = 0;
          bootConsole.style.display = 'flex';
          logoTransition.classList.add('hidden');
          loadingBar.style.width = '0%';
          startupLogIdx = 0;
          setTimeout(runBootLogs, 1000);
        }, 1200);
        break;

      default:
        printConsoleLine(`Command '${command}' is not recognized as a cmdlet, function, or operable program.`, "sys-err");
        printConsoleLine("Type 'help' to see listing of cmdlets.", "sys-info");
    }

    terminalScreen.scrollTop = terminalScreen.scrollHeight;
  }

  /* --------------------------------------------------------------------------
     9. Physical and Virtual Keyboard Event Bindings
     -------------------------------------------------------------------------- */
  window.addEventListener('keydown', (e) => {
    const key = e.key;

    // Highlight key on keyboard layout
    highlightKey(key, true);

    if (key === 'Tab' || key === 'Backspace' || key === ' ' || key === 'Enter') {
      e.preventDefault();
    }

    if (key === 'Enter') {
      executeShellCommand();
    } else if (key === 'Backspace') {
      keyBackspaceInput();
    } else if (key === 'Tab') {
      keyPressInput("    ");
    } else if (key === ' ') {
      keyPressInput(" ");
    } else if (key.length === 1) {
      keyPressInput(key);
    }
  });

  window.addEventListener('keyup', (e) => {
    highlightKey(e.key, false);
  });

  function highlightKey(keyName, active) {
    let targetId = "";
    if (keyName === ' ') targetId = 'key-Space';
    else if (keyName === 'Escape') targetId = 'key-Esc';
    else if (keyName === '\\') targetId = 'key-\\\\';
    else if (keyName.length === 1) {
      targetId = `key-${keyName.toUpperCase()}`;
    } else {
      targetId = `key-${keyName}`;
    }

    const element = document.getElementById(targetId);
    if (element) {
      if (active) element.classList.add('active');
      else element.classList.remove('active');
    }
  }

  // Bind Virtual Screen Keys
  const keys = document.querySelectorAll('.key');
  keys.forEach(keyEl => {
    keyEl.addEventListener('mousedown', () => {
      const dataKey = keyEl.getAttribute('data-key');
      keyEl.classList.add('active');
      playClick();

      if (dataKey === 'Enter') {
        executeShellCommand();
      } else if (dataKey === 'Backspace') {
        keyBackspaceInput();
      } else if (dataKey === 'Tab') {
        keyPressInput("    ");
      } else if (dataKey === ' ') {
        keyPressInput(" ");
      } else if (dataKey && dataKey.length === 1) {
        keyPressInput(dataKey);
      }
    });

    const releaseKey = () => keyEl.classList.remove('active');
    keyEl.addEventListener('mouseup', releaseKey);
    keyEl.addEventListener('mouseleave', releaseKey);
  });

  /* --------------------------------------------------------------------------
     10. Menu Navigation & App Dock Event Handlers
     -------------------------------------------------------------------------- */
  const navBtns = document.querySelectorAll('.nav-btn');
  navBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      navBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      playClick();

      const routeName = btn.getAttribute('data-tab').toUpperCase();
      printConsoleLine(`[NAV] Directing HUD terminal links to: /sys/routes/${routeName}`, "sys-info");
    });
  });

  const dockItems = document.querySelectorAll('.dock-item');
  dockItems.forEach(item => {
    item.addEventListener('click', () => {
      playClick();
      const action = item.getAttribute('data-action');

      if (action === 'power') {
        printConsoleLine("[SYS] Shutting down operating system workspace...", "sys-err");
        setTimeout(() => {
          introScreen.style.opacity = 1;
          introScreen.style.visibility = 'visible';
          desktopContainer.classList.remove('active');
          bootConsole.style.display = 'none';
          logoTransition.classList.add('hidden');
          bootLogContainer.innerHTML = "";
          
          // Print black shutdown message after delay
          setTimeout(() => {
            introScreen.style.filter = "brightness(0)";
          }, 1000);
        }, 1000);
      } else {
        printConsoleLine(`[DOCK] Mounting directories node: /sys/apps/${action}`, "sys-warn");
        setTimeout(() => {
          printConsoleLine(`Mounted /${action} folder. Status code 200 OK.`, "sys-info");
        }, 300);
      }
    });
  });
});
