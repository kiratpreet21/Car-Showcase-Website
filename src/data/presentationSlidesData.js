export const presentationSlidesData = [
  // SLIDE 1: TITLE & COVER
  {
    k: "FINAL EVALUATION — FRONTEND & JAVASCRIPT",
    h: "",
    n: "Good morning/afternoon, Professor. Today we present the JavaScript architecture and interactive behavior of our project, LuxeAuto. In our previous evaluation, we demonstrated the structural design in HTML5 and responsive glassmorphism in CSS3. Today, we demonstrate how pure modern JavaScript transforms that static structure into a fully reactive, 3D WebGL-powered supercar showroom.",
    b: `
      <div class="badge">EVALUATION 02 • SCRIPTING & INTERACTION</div>
      <div class="big">LUXE<span>AUTO</span></div>
      <div class="sub">Interactive JavaScript Engine & Web Architecture</div>
      <div class="pill">ES6 Promises • Three.js WebGL • IntersectionObserver • Reactive DOM • Web Storage</div>
      <div class="tag">From static markup to dynamic showroom: Explaining the JavaScript engine that drives our platform.</div>
    `
  },

  // SLIDE 2: FOUNDATION RECAP (HTML & CSS AS THE SKELETON)
  {
    k: "ARCHITECTURAL OVERVIEW",
    h: "System Foundation: How HTML, CSS & JS Connect",
    n: "We intentionally preserved our entire HTML and CSS foundation from the first evaluation. As shown here, HTML acts as the semantic skeleton providing data-attributes and target IDs. CSS handles the visual aesthetics, layout, and glassmorphism. JavaScript acts as the brain—listening to user triggers, executing business logic, and mutating the DOM dynamically.",
    b: `
      <div class="grid-3" style="margin-bottom:12px;">
        <div class="card" style="border-top:3px solid #e34c26;">
          <span style="color:#e34c26;font-size:11px;font-weight:700;letter-spacing:1px;">01 • HTML5 (THE SKELETON)</span>
          <h3>Semantic DOM Tree</h3>
          <p>Defines clean structural semantics, video wrappers, modal overlays, and car spec targets using <code>data-*</code> telemetry attributes.</p>
        </div>
        <div class="card" style="border-top:3px solid #264de4;">
          <span style="color:#60a5fa;font-size:11px;font-weight:700;letter-spacing:1px;">02 • CSS3 (THE PRESENTATION)</span>
          <h3>Cinematic UI & Styling</h3>
          <p>Delivers luxury glassmorphism, responsive grid/flexbox layouts, smooth cubic-bezier transitions, and light/dark theme variables.</p>
        </div>
        <div class="card" style="border-top:3px solid var(--red);">
          <span style="color:var(--red);font-size:11px;font-weight:700;letter-spacing:1px;">03 • JAVASCRIPT (THE BRAIN)</span>
          <h3>Reactive Behavior & 3D</h3>
          <p>Controls event listeners, executes ES6 Promises, manages state, renders 3D models via WebGL, and updates the DOM in real time.</p>
        </div>
      </div>

      <div class="card" style="background:#111;border:1px solid #292929;padding:16px;">
        <div style="font-size:12px;font-weight:600;color:var(--hd);margin-bottom:8px;display:flex;align-items:center;gap:8px;">
          <span style="color:var(--red);">●</span> THE INTERACTION LIFECYCLE (TRIGGER → CODE → DOM)
        </div>
        <div class="pipeline">
          <div class="step-pill trigger"><b>1. User Action</b> (Click / Scroll / Input)</div>
          <span class="arrow">→</span>
          <div class="step-pill js"><b>2. Event Handler</b> (addEventListener / Observer)</div>
          <span class="arrow">→</span>
          <div class="step-pill js"><b>3. JS Logic</b> (State / Math / Promise)</div>
          <span class="arrow">→</span>
          <div class="step-pill dom"><b>4. DOM / WebGL Mutation</b> (Visual Response)</div>
        </div>
        <p style="font-size:12px;color:var(--tx);margin-top:6px;">By cleanly separating concerns, our JavaScript dynamically consumes data embedded inside HTML tags without hardcoding content.</p>
      </div>
    `
  },

  // SLIDE 3: FEATURE 1 — 3D CONFIGURATOR & REAL-TIME PRICE CALCULATOR
  {
    k: "FEATURE 01 — THREE.JS WEBGL & STATE MANAGEMENT",
    h: "Interactive 3D Configurator & Live Price Calculator",
    n: "This is our flagship JavaScript feature located on detail.html. We utilize Three.js to render a 3D supercar model at 60 frames per second. When the user selects a paint or rim option, JavaScript traverses the 3D mesh using scene.traverse(), identifies the exterior panels, and changes their material color in real time. Simultaneously, our calculation engine updates the live price with Intl.NumberFormat.",
    b: `
      <div class="split-view">
        <!-- Left: Visual UI Mockup -->
        <div class="ui-mockup">
          <div class="mockup-bar">
            <span class="dot r"></span><span class="dot y"></span><span class="dot g"></span>
            <span>UI Screenshot: 3D Configurator with Real-Time Price Update</span>
          </div>
          <div style="display:flex;gap:10px;align-items:center;justify-content:center;background:#050505;border-radius:8px;padding:12px;">
            <div style="text-align:center;flex:1;">
              <div style="font-size:11px;color:#888;margin-bottom:4px;">DEFAULT (WHITE)</div>
              <img src="/BMW sticker 1.png" style="width:100%;max-height:100px;object-fit:contain;" alt="White Model">
              <div style="font-size:12px;color:#fff;font-weight:bold;">$335,000</div>
            </div>
            <div style="color:var(--red);font-size:20px;font-weight:bold;">➔</div>
            <div style="text-align:center;flex:1;">
              <div style="font-size:11px;color:#888;margin-bottom:4px;">CUSTOM (GUARDS RED)</div>
              <img src="/red ferrari.avif" style="width:100%;max-height:100px;object-fit:cover;border-radius:6px;" alt="Red Model">
              <div style="font-size:12px;color:var(--green);font-weight:bold;">$348,700 <span style="font-size:10px;color:#bbb;">(+Paint & Rims)</span></div>
            </div>
          </div>
          <div class="pipeline" style="justify-content:center;font-size:11px;">
            <div class="step-pill trigger">Click Color Swatch</div>
            <span class="arrow">→</span>
            <div class="step-pill js">Update Mesh & Price</div>
            <span class="arrow">→</span>
            <div class="step-pill dom">Canvas Repaints</div>
          </div>
          <p style="font-size:11.5px;color:var(--tx);">OrbitControls capture pointer drag events to deliver smooth 360° vehicle rotation without page reloads.</p>
        </div>

        <!-- Right: Code Implementation -->
        <div class="card" style="padding:0;background:transparent;border:none;">
          <div class="code-box">
            <div class="code-header">
              <span>Three.js Mesh Traversal & Price Engine</span>
              <span>detail.html</span>
            </div>
<span class="cm">// 1. Traverse 3D Scene & Re-color Body Panels</span>
<span class="kw">function</span> <span class="fn">update3DCarColor</span>(hexColor) {
  scene.<span class="fn">traverse</span>((child) =&gt; {
    <span class="kw">if</span> (child.isMesh &amp;&amp; <span class="fn">isBodyPart</span>(child.material, child)) {
      child.material.color.<span class="fn">setHex</span>(hexColor);
      child.material.needsUpdate = <span class="kw">true</span>;
    }
  });
}

<span class="cm">// 2. Dynamic Price Recalculation & DOM Formatting</span>
<span class="kw">function</span> <span class="fn">calculatePrice</span>() {
  <span class="kw">const</span> total = CONFIG.basePrice + CONFIG.paintCost + CONFIG.wheelCost;
  <span class="kw">const</span> formatted = <span class="kw">new</span> Intl.<span class="fn">NumberFormat</span>(<span class="str">'en-US'</span>, {
    style: <span class="str">'currency'</span>, currency: <span class="str">'USD'</span>
  }).<span class="fn">format</span>(total);
  document.<span class="fn">getElementById</span>(<span class="str">'totalPrice'</span>).textContent = formatted;
}
          </div>
          <div style="font-size:12px;color:var(--tx);margin-top:10px;">
            <b>Key Concepts:</b> Three.js <code>scene.traverse()</code>, WebGL Context, <code>Intl.NumberFormat</code>, and reactive click event propagation.
          </div>
        </div>
      </div>
    `
  },

  // SLIDE 4: FEATURE 2 — ASYNCHRONOUS PROMISES & TELEMETRY MODAL
  {
    k: "FEATURE 02 — ES6 PROMISES & DYNAMIC DOM",
    h: "Async Vehicle Telemetry & Quick-View Modal",
    n: "On index.html, clicking on any car triggers an asynchronous ES6 Promise called loadCarTelemetryAsync. A Promise represents the eventual completion of an asynchronous task. Here, it validates and parses the vehicle's technical specs from data-attributes. Upon resolution via .then(), JavaScript dynamically builds the modal tags, sets the text content, and synchronizes the vehicle to localStorage.",
    b: `
      <div class="split-view">
        <!-- Left: UI Screenshot Mockup -->
        <div class="ui-mockup">
          <div class="mockup-bar">
            <span class="dot r"></span><span class="dot y"></span><span class="dot g"></span>
            <span>UI Screenshot: Quick-View Telemetry Modal</span>
          </div>
          <div style="background:#161616;border:1px solid #333;border-radius:8px;padding:14px;">
            <div style="display:flex;justify-content:space-between;align-items:center;">
              <span style="font-weight:700;font-size:14px;color:#fff;">BMW M4 Competition</span>
              <span style="color:#aaa;font-size:11px;">[ESC to close]</span>
            </div>
            <div style="display:flex;gap:6px;margin:8px 0;flex-wrap:wrap;">
              <span style="background:#222;border:1px solid #444;font-size:10px;padding:2px 8px;border-radius:4px;color:#ddd;">2026</span>
              <span style="background:#222;border:1px solid #444;font-size:10px;padding:2px 8px;border-radius:4px;color:#ddd;">Gasoline</span>
              <span style="background:#222;border:1px solid #444;font-size:10px;padding:2px 8px;border-radius:4px;color:#ddd;">Rear-Wheel Drive</span>
            </div>
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;font-size:11px;color:#aaa;margin-top:6px;">
              <div>0-100 km/h: <b style="color:#fff;">3.2 s</b></div>
              <div>Top Speed: <b style="color:#fff;">315 km/h</b></div>
            </div>
          </div>
          <div class="pipeline" style="font-size:11px;">
            <div class="step-pill trigger">Click 'Explore'</div>
            <span class="arrow">→</span>
            <div class="step-pill js">Promise.resolve(data)</div>
            <span class="arrow">→</span>
            <div class="step-pill dom">Inject Specs into Modal</div>
          </div>
          <p style="font-size:11.5px;color:var(--tx);">Also binds a <code>keydown</code> listener to close the modal when pressing the <b>Escape</b> key.</p>
        </div>

        <!-- Right: Code Snippet -->
        <div class="card" style="padding:0;background:transparent;border:none;">
          <div class="code-box">
            <div class="code-header">
              <span>ES6 Promise Telemetry Loader</span>
              <span>index.html</span>
            </div>
<span class="cm">// 1. Promise Creator: Simulates Async Telemetry Retrieval</span>
<span class="kw">function</span> <span class="fn">loadCarTelemetryAsync</span>(el) {
  <span class="kw">return new</span> <span class="fn">Promise</span>((resolve, reject) =&gt; {
    <span class="kw">if</span> (!el || !el.dataset.carName) {
      reject(<span class="kw">new</span> Error(<span class="str">"Telemetry missing"</span>));
    }
    resolve({
      name: el.dataset.carName,
      accel: el.dataset.carAccel,
      speed: el.dataset.carSpeed
    });
  });
}

<span class="cm">// 2. Consuming the Promise with .then() &amp; .catch()</span>
<span class="fn">loadCarTelemetryAsync</span>(targetEl)
  .<span class="fn">then</span>(car =&gt; {
    localStorage.<span class="fn">setItem</span>(<span class="str">'selectedCar'</span>, JSON.<span class="fn">stringify</span>(car));
    document.<span class="fn">getElementById</span>(<span class="str">'modalCarName'</span>).textContent = car.name;
    modal.classList.<span class="fn">add</span>(<span class="str">'active'</span>);
  })
  .<span class="fn">catch</span>(err =&gt; console.<span class="fn">error</span>(err));
          </div>
          <div style="font-size:12px;color:var(--tx);margin-top:10px;">
            <b>Key Concepts:</b> ES6 <code>new Promise((resolve, reject))</code>, <code>localStorage</code> serialization, and dynamic DOM injection.
          </div>
        </div>
      </div>
    `
  },

  // SLIDE 5: FEATURE 3 — ANIMATED SPEC COUNTERS & INTERSECTION OBSERVER
  {
    k: "FEATURE 03 — INTERSECTION OBSERVER & ANIMATIONS",
    h: "Scroll-Triggered Animated Telemetry Counters",
    n: "Instead of binding heavy scroll event listeners that slow down the browser, we utilized the modern IntersectionObserver API. As the visitor scrolls into the technical specs section, the observer detects that 30% of the element is visible, triggering our animateValue() function. This function uses requestAnimationFrame to smoothly increment metrics from zero to the target horsepower and top speed.",
    b: `
      <div class="split-view">
        <!-- Left: UI Screenshot Mockup -->
        <div class="ui-mockup">
          <div class="mockup-bar">
            <span class="dot r"></span><span class="dot y"></span><span class="dot g"></span>
            <span>UI Screenshot: Animated Metric Counters on Scroll</span>
          </div>
          <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:10px;text-align:center;padding:14px 6px;background:#0d0d0d;border-radius:8px;">
            <div>
              <div style="font-size:24px;font-weight:800;color:var(--red);">3.2<span style="font-size:14px;">s</span></div>
              <div style="font-size:10px;color:#888;text-transform:uppercase;">0 – 100 km/h</div>
            </div>
            <div>
              <div style="font-size:24px;font-weight:800;color:#fff;">315</div>
              <div style="font-size:10px;color:#888;text-transform:uppercase;">Top Speed (km/h)</div>
            </div>
            <div>
              <div style="font-size:24px;font-weight:800;color:#fff;">585</div>
              <div style="font-size:10px;color:#888;text-transform:uppercase;">Power (HP)</div>
            </div>
          </div>
          <div class="pipeline" style="font-size:11px;">
            <div class="step-pill trigger">Scroll into View</div>
            <span class="arrow">→</span>
            <div class="step-pill js">Observer Fires Callback</div>
            <span class="arrow">→</span>
            <div class="step-pill dom">Numbers Tick from 0 → Target</div>
          </div>
          <p style="font-size:11.5px;color:var(--tx);">Resets when scrolling away, ensuring continuous visual engagement whenever the user inspects specs.</p>
        </div>

        <!-- Right: Code Implementation -->
        <div class="card" style="padding:0;background:transparent;border:none;">
          <div class="code-box">
            <div class="code-header">
              <span>IntersectionObserver &amp; Counter</span>
              <span>detail.html</span>
            </div>
<span class="cm">// 1. IntersectionObserver triggers when 30% visible</span>
<span class="kw">const</span> observer = <span class="kw">new</span> <span class="fn">IntersectionObserver</span>((entries) =&gt; {
  entries.<span class="fn">forEach</span>(entry =&gt; {
    <span class="kw">if</span> (entry.isIntersecting &amp;&amp; !animated) {
      animated = <span class="kw">true</span>;
      <span class="fn">animateValue</span>(accelEl, <span class="num">0</span>, <span class="fn">parseFloat</span>(accelEl.dataset.target), <span class="num">2000</span>);
      <span class="fn">animateValue</span>(speedEl, <span class="num">0</span>, <span class="fn">parseInt</span>(speedEl.dataset.target), <span class="num">2000</span>);
    }
  });
}, { threshold: <span class="num">0.3</span> });
observer.<span class="fn">observe</span>(document.<span class="fn">querySelector</span>(<span class="str">'.stats-section'</span>));

<span class="cm">// 2. requestAnimationFrame Easing Interpolator</span>
<span class="kw">function</span> <span class="fn">animateValue</span>(obj, start, end, duration) {
  <span class="kw">let</span> startTimestamp = <span class="kw">null</span>;
  <span class="kw">const</span> step = (timestamp) =&gt; {
    <span class="kw">if</span> (!startTimestamp) startTimestamp = timestamp;
    <span class="kw">const</span> progress = Math.<span class="fn">min</span>((timestamp - startTimestamp) / duration, <span class="num">1</span>);
    obj.textContent = (progress * (end - start) + start).<span class="fn">toFixed</span>(<span class="num">1</span>);
    <span class="kw">if</span> (progress &lt; <span class="num">1</span>) window.<span class="fn">requestAnimationFrame</span>(step);
  };
  window.<span class="fn">requestAnimationFrame</span>(step);
}
          </div>
          <div style="font-size:12px;color:var(--tx);margin-top:10px;">
            <b>Key Concepts:</b> <code>IntersectionObserver</code>, <code>requestAnimationFrame</code> 60fps pacing, and mathematical interpolation.
          </div>
        </div>
      </div>
    `
  },

  // SLIDE 6: FEATURE 4 — HERO CAROUSEL & INTERACTIVE SCROLL ANIMATION
  {
    k: "FEATURE 04 — SCROLL-DRIVEN ANIMATION & TIMERS",
    h: "Interactive Scroll Animation & Theme Morphing",
    n: "To transition between the white Discover section and black Featured Collection, we engineered a hardware-accelerated scroll animation using requestAnimationFrame. As the user scrolls, JavaScript dynamically calculates the scroll progress, interpolating the background color from white directly to black, while smoothly scaling down Discover cards and sliding up the supercar fleet with parallax depth.",
    b: `
      <div class="split-view">
        <!-- Left: UI Screenshot Mockup -->
        <div class="ui-mockup">
          <div class="mockup-bar">
            <span class="dot r"></span><span class="dot y"></span><span class="dot g"></span>
            <span>UI Screenshot: Scroll-Driven Background &amp; Parallax Transition</span>
          </div>
          <div style="background:#0a0a0a;border:1px solid #333;border-radius:8px;padding:12px;text-align:center;">
            <div style="display:flex;justify-content:space-between;align-items:center;padding:6px 12px;background:#fff;border-radius:6px;margin-bottom:8px;color:#000;">
              <span style="font-weight:700;font-size:11px;">DISCOVER SECTION</span>
              <span style="font-size:10px;color:#555;">Pure White Background (#FFF)</span>
            </div>
            <div style="font-size:12px;color:var(--yellow);margin:4px 0;font-family:ui-monospace,Menlo,monospace;">▼ 60fps Scroll Progress (t: 0.0 → 1.0)</div>
            <div style="display:flex;justify-content:space-between;align-items:center;padding:6px 12px;background:#000;border-radius:6px;margin-top:8px;border:1px solid #333;color:#fff;">
              <span style="font-weight:700;font-size:11px;">FEATURED COLLECTION</span>
              <span style="font-size:10px;color:#888;">Curtain Reveal &amp; Color Morph (#000)</span>
            </div>
          </div>
          <div class="pipeline" style="font-size:11px;">
            <div class="step-pill trigger">Scroll Gesture</div>
            <span class="arrow">→</span>
            <div class="step-pill js">requestAnimationFrame(t)</div>
            <span class="arrow">→</span>
            <div class="step-pill dom">Morph RGB(255→0) &amp; Parallax Slide</div>
          </div>
          <p style="font-size:11.5px;color:var(--tx);">60fps requestAnimationFrame loop eliminates scroll jank while keeping navbar state in perfect sync.</p>
        </div>

        <!-- Right: Code Implementation -->
        <div class="card" style="padding:0;background:transparent;border:none;">
          <div class="code-box">
            <div class="code-header">
              <span>Scroll-Driven Color Morph Engine</span>
              <span>index.html</span>
            </div>
<span class="cm">// 1. Calculate Real-Time Scroll Progress (0.0 → 1.0)</span>
<span class="kw">const</span> progress = Math.<span class="fn">max</span>(<span class="num">0</span>, Math.<span class="fn">min</span>(<span class="num">1</span>, (startY - fRect.top) / (startY - endY)));

<span class="cm">// 2. Dynamic RGB Background Color Morphing</span>
<span class="kw">const</span> colorVal = Math.<span class="fn">round</span>(<span class="num">255</span> * (<span class="num">1</span> - Math.<span class="fn">pow</span>(progress, <span class="num">1.25</span>)));
discoverSection.style.backgroundColor = <span class="str">\`rgb(\${colorVal},\${colorVal},\${colorVal})\`</span>;

<span class="cm">// 3. Parallax Exit for Discover / Entrance for Featured</span>
discoverContainer.style.transform = <span class="str">\`translateY(\${-progress * 45}px) scale(\${1 - progress * 0.04})\`</span>;
discoverContainer.style.opacity = (<span class="num">1</span> - progress * <span class="num">1.1</span>).<span class="fn">toFixed</span>(<span class="num">3</span>);

featuredHeader.style.transform = <span class="str">\`translateY(\${(1 - progress) * 45}px)\`</span>;
featuredHeader.style.opacity = (progress * <span class="num">1.5</span>).<span class="fn">toFixed</span>(<span class="num">3</span>);
          </div>
          <div style="font-size:12px;color:var(--tx);margin-top:10px;">
            <b>Key Concepts:</b> <code>requestAnimationFrame</code> pacing, mathematical color interpolation, and GPU-composited <code>transform</code> parallax.
          </div>
        </div>
      </div>
    `
  },

  // SLIDE 7: FEATURE 5 — CLIENT-SIDE FORM VALIDATION & SECURITY
  {
    k: "FEATURE 05 — FORM VALIDATION & REGEX",
    h: "Client-Side Form Validation & Real-Time Feedback",
    n: "On login.html and register.html, we engineered an asynchronous form validation system. When the user submits, JavaScript intercepts the event with e.preventDefault() to avoid unnecessary page reloads. It runs regular expression checks against email format and password strength, dynamically appending .field-error badges into the DOM and highlighting invalid fields in red.",
    b: `
      <div class="split-view">
        <!-- Left: UI Screenshot Mockup -->
        <div class="ui-mockup">
          <div class="mockup-bar">
            <span class="dot r"></span><span class="dot y"></span><span class="dot g"></span>
            <span>UI Screenshot: Interactive Form Validation</span>
          </div>
          <div style="background:#161616;border:1px solid #333;border-radius:8px;padding:14px;">
            <div style="margin-bottom:10px;">
              <label style="font-size:11px;color:#aaa;display:block;margin-bottom:4px;">Email Address</label>
              <div style="background:#222;border:1px solid var(--red);padding:6px 10px;border-radius:4px;font-size:12px;color:#fff;">
                user@invalid
              </div>
              <span style="color:var(--red);font-size:10px;display:block;margin-top:3px;">⚠ Please enter a valid email address</span>
            </div>
            <div>
              <label style="font-size:11px;color:#aaa;display:block;margin-bottom:4px;">Password</label>
              <div style="background:#222;border:1px solid #444;padding:6px 10px;border-radius:4px;font-size:12px;color:#fff;">
                ••••••••
              </div>
            </div>
          </div>
          <div class="pipeline" style="font-size:11px;">
            <div class="step-pill trigger">Submit Form</div>
            <span class="arrow">→</span>
            <div class="step-pill js">e.preventDefault() &amp; Regex Check</div>
            <span class="arrow">→</span>
            <div class="step-pill dom">Inject .field-error &amp; Shake</div>
          </div>
          <p style="font-size:11.5px;color:var(--tx);">Provides instantaneous feedback without waiting for round-trip server responses.</p>
        </div>

        <!-- Right: Code Implementation -->
        <div class="card" style="padding:0;background:transparent;border:none;">
          <div class="code-box">
            <div class="code-header">
              <span>Form Interception &amp; Error Injection</span>
              <span>login.html</span>
            </div>
<span class="cm">// 1. Intercept Submit Event</span>
loginForm.<span class="fn">addEventListener</span>(<span class="str">'submit'</span>, <span class="kw">function</span>(e) {
  e.<span class="fn">preventDefault</span>();
  <span class="fn">clearErrors</span>();

  <span class="kw">const</span> email = document.<span class="fn">getElementById</span>(<span class="str">'email'</span>).value.trim();
  <span class="kw">const</span> emailPattern = <span class="str">/^[^\s@]+@[^\s@]+\.[^\s@]+$/</span>;

  <span class="kw">if</span> (!emailPattern.<span class="fn">test</span>(email)) {
    <span class="fn">showFieldError</span>(<span class="str">'email'</span>, <span class="str">'Please enter a valid email address'</span>);
    <span class="kw">return</span>;
  }
  <span class="cm">// Proceed to mock authentication session</span>
});

<span class="cm">// 2. Dynamic Error DOM Injection</span>
<span class="kw">function</span> <span class="fn">showFieldError</span>(inputId, msg) {
  <span class="kw">const</span> input = document.<span class="fn">getElementById</span>(inputId);
  input.classList.<span class="fn">add</span>(<span class="str">'input-error'</span>);
  <span class="kw">const</span> span = document.<span class="fn">createElement</span>(<span class="str">'span'</span>);
  span.className = <span class="str">'field-error'</span>;
  span.textContent = msg;
  input.parentElement.<span class="fn">appendChild</span>(span);
}
          </div>
          <div style="font-size:12px;color:var(--tx);margin-top:10px;">
            <b>Key Concepts:</b> <code>e.preventDefault()</code>, Regular Expressions, dynamic DOM element creation, and form accessibility.
          </div>
        </div>
      </div>
    `
  },

  // SLIDE 8: COMPREHENSIVE TECHNICAL SUMMARY MATRIX
  {
    k: "EVALUATION SUMMARY",
    h: "Core JavaScript Concepts Demonstrated in LuxeAuto",
    n: "To summarize our JavaScript engineering for evaluation: every core syllabus concept has been implemented directly into LuxeAuto. This table provides a complete mapping between the theoretical concept, the Web API used, the DOM element targeted, and the user experience achieved.",
    b: `
      <div class="table-wrap">
        <table class="tech-table">
          <thead>
            <tr>
              <th>JS Concept</th>
              <th>Web API / Technique</th>
              <th>Target File &amp; Element</th>
              <th>User &amp; Performance Impact</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td><b style="color:var(--yellow);">Asynchronous JS</b></td>
              <td><code>new Promise(resolve, reject)</code></td>
              <td><code>index.html</code> (Telemetry)</td>
              <td>Non-blocking data loading and error handling with <code>.then()</code> and <code>.catch()</code>.</td>
            </tr>
            <tr>
              <td><b style="color:var(--blue);">3D WebGL Graphics</b></td>
              <td>Three.js <code>GLTFLoader</code> &amp; <code>traverse</code></td>
              <td><code>detail.html</code> (Canvas)</td>
              <td>Real-time 60fps 360° vehicle inspection and dynamic panel paint customizer.</td>
            </tr>
            <tr>
              <td><b style="color:var(--green);">Scroll Observers</b></td>
              <td><code>IntersectionObserver</code></td>
              <td><code>detail.html</code> (Stats Bar)</td>
              <td>Zero scroll jank; triggers animated telemetry number counters and video pauses.</td>
            </tr>
            <tr>
              <td><b style="color:var(--purple);">State &amp; Math Logic</b></td>
              <td><code>Intl.NumberFormat</code></td>
              <td><code>detail.html</code> (Configurator)</td>
              <td>Instant real-time invoice calculations as accessories and finishes are clicked.</td>
            </tr>
            <tr>
              <td><b style="color:#f87171;">Web Storage</b></td>
              <td><code>localStorage</code> &amp; <code>sessionStorage</code></td>
              <td>Global across pages</td>
              <td>Carries selected vehicle specs across pages and skips repeated splash loaders.</td>
            </tr>
            <tr>
              <td><b style="color:#38bdf8;">DOM Manipulation</b></td>
              <td><code>createElement</code>, <code>dataset</code>, <code>classList</code></td>
              <td>Modals &amp; Navigation</td>
              <td>Dynamically binds telemetry tags and closes modal on Escape key press.</td>
            </tr>
          </tbody>
        </table>
      </div>
      <div class="call" style="margin-top:12px;font-size:12.5px;">
        <b>Architectural Takeaway:</b> Zero framework bloat (no React/Vue overhead). Fast, native Vanilla JavaScript leveraging browser hardware acceleration.
      </div>
    `
  },

  // SLIDE 9: CONCLUSION & Q&A
  {
    k: "PROJECT DEMONSTRATION COMPLETE",
    h: "Conclusion & Technical Q&A",
    n: "Thank you, Professor. LuxeAuto demonstrates that when HTML provides clean structure, CSS delivers elegant presentation, and JavaScript supplies reactive logic, you can build production-grade, immersive web applications with zero framework overhead. We are now ready to answer any questions about our JavaScript implementation.",
    b: `
      <div class="badge">THANK YOU</div>
      <div class="big">Q &amp; <span>A</span></div>
      <div class="sub">Open for Questions &amp; Technical Discussion</div>
      <div class="pill">LuxeAuto Showcase • Pure Vanilla JavaScript • Three.js WebGL</div>
      <div class="tag">Press Left / Right arrows to review any specific code feature slide.</div>
    `
  }
];
