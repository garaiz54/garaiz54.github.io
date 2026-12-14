// Intro to Web Development — Ethan Garaizar
// Project 6: extend Lab 5 with a time-dynamic flight tracker.
async function init() {
  const $ = id => document.getElementById(id);
  const status = $('status');
  if (typeof Cesium === 'undefined') { status.textContent = 'Cesium CDN unavailable. Connect to the internet and reload.'; $('offline-fallback').hidden = false; return; }
  const viewer = new Cesium.Viewer('cesiumContainer', {
    baseLayer: false, baseLayerPicker: false, shouldAnimate: false,
    animation: true, timeline: true, geocoder: false, sceneModePicker: true
  });
  viewer.scene.globe.depthTestAgainstTerrain = false;
  // Preserve Lab 5 terrain and buildings. A layer failure does not stop playback.
  viewer.scene.globe.baseColor = Cesium.Color.fromCssColorString('#304c68');
  Cesium.TileMapServiceImageryProvider.fromUrl(Cesium.buildModuleUrl('Assets/Textures/NaturalEarthII')).then(provider => viewer.imageryLayers.addImageryProvider(provider)).catch(() => { $('warning').textContent = 'Base imagery unavailable; route playback is still available.'; });
  viewer.camera.setView({ destination: Cesium.Cartesian3.fromDegrees(-122.39, 37.62, 12000000) });
  let aircraft, samples = [], start, stop, duration, routeSphere;
  const sampleLayer = new Cesium.CustomDataSource('Radar samples');
  await viewer.dataSources.add(sampleLayer);
  const flightLayer = new Cesium.CustomDataSource('Flight path');
  await viewer.dataSources.add(flightLayer);
  function follow() { if (!aircraft) return; viewer.trackedEntity = aircraft; }
  function overview() {
    if (!routeSphere) return;
    viewer.trackedEntity = undefined;
    viewer.camera.flyToBoundingSphere(routeSphere, { duration: 1.5, offset: new Cesium.HeadingPitchRange(0, -Math.PI / 2, routeSphere.radius * 2.2) });
  }
  function install(data) {
    viewer.trackedEntity = undefined;
    viewer.clock.shouldAnimate = false;
    sampleLayer.entities.removeAll(); flightLayer.entities.removeAll();
    samples = data.points;
    // The tutorial assumes successive samples are 30 seconds apart.
    start = Cesium.JulianDate.fromIso8601('2020-03-09T23:10:00Z');
    duration = (samples.length - 1) * 30;
    stop = Cesium.JulianDate.addSeconds(start, duration, new Cesium.JulianDate());
    const positions = new Cesium.SampledPositionProperty();
    const route = [];
    sampleLayer.entities.suspendEvents();
    try {
      samples.forEach((point, i) => {
        const time = Cesium.JulianDate.addSeconds(start, i * 30, new Cesium.JulianDate());
        const position = Cesium.Cartesian3.fromDegrees(point.longitude, point.latitude, point.height);
        positions.addSample(time, position); route.push(position);
        sampleLayer.entities.add({
          name: `${data.recorded ? 'Radar' : 'Simulated'} sample ${i + 1}`, position,
          description: `Longitude: ${point.longitude.toFixed(5)}°<br>Latitude: ${point.latitude.toFixed(5)}°<br>Ellipsoid height: ${point.height.toFixed(2)} m<br>Playback time: ${Cesium.JulianDate.toIso8601(time, 0)}`,
          point: { pixelSize: 5, color: Cesium.Color.RED, disableDepthTestDistance: Number.POSITIVE_INFINITY }
        });
      });
    } finally { sampleLayer.entities.resumeEvents(); }
    sampleLayer.show = $('points').checked;
    // A permanent route shows the complete journey, including when playback is paused.
    flightLayer.entities.add({ name: 'Complete flight route', polyline: { positions: route, width: 2, material: Cesium.Color.WHITE, arcType: Cesium.ArcType.NONE } });
    aircraft = flightLayer.entities.add({
      name: data.recorded ? 'SK936 — recorded flight' : 'Simulated aircraft',
      availability: new Cesium.TimeIntervalCollection([new Cesium.TimeInterval({ start, stop })]),
      position: positions, orientation: new Cesium.VelocityOrientationProperty(positions),
      model: { uri: 'airplane.glb', minimumPixelSize: 48, maximumScale: 20000 },
      point: { pixelSize: 8, color: Cesium.Color.LIME, disableDepthTestDistance: Number.POSITIVE_INFINITY },
      path: { width: 3, material: Cesium.Color.CYAN, leadTime: 0, trailTime: duration, resolution: 30 },
      viewFrom: new Cesium.Cartesian3(-1800, 900, 900)
    });
    routeSphere = Cesium.BoundingSphere.fromPoints(route);
    viewer.clock.startTime = start.clone(); viewer.clock.stopTime = stop.clone(); viewer.clock.currentTime = start.clone();
    viewer.clock.clockRange = Cesium.ClockRange.CLAMPED; viewer.clock.multiplier = Number($('speed').value);
    viewer.timeline.zoomTo(start, stop);
    status.dataset.demo = String(!data.recorded);
    status.textContent = data.recorded ? `Recorded radar replay · ${samples.length.toLocaleString()} samples` : `Synthetic route · ${samples.length.toLocaleString()} simulated samples.`;
    for (const id of ['play', 'restart', 'follow', 'overview']) $(id).disabled = false;
    follow();
  }
  $('play').onclick = () => { if (!aircraft) return; if (Cesium.JulianDate.greaterThanOrEquals(viewer.clock.currentTime, stop)) viewer.clock.currentTime = start.clone(); viewer.clock.shouldAnimate = !viewer.clock.shouldAnimate; };
  $('restart').onclick = () => { viewer.clock.currentTime = start.clone(); viewer.clock.shouldAnimate = false; follow(); };
  $('follow').onclick = follow; $('overview').onclick = overview;
  $('speed').onchange = () => viewer.clock.multiplier = Number($('speed').value);
  $('points').onchange = () => sampleLayer.show = $('points').checked;
  $('import').onchange = async event => {
    const file = event.target.files[0]; if (!file) return;
    try { const points = FlightData.extract(await file.text()); install({ points, recorded: false }); status.textContent = `Imported route · ${points.length} samples (provenance not verified)`; $('warning').textContent = 'Imported samples are not independently verified.'; }
    catch (error) { $('warning').textContent = error.message; }
  };
  viewer.clock.onTick.addEventListener(clock => {
    if (!aircraft) return;
    const time = clock.currentTime;
    if (Cesium.JulianDate.greaterThanOrEquals(time, stop)) clock.shouldAnimate = false;
    const p = aircraft.position.getValue(time);
    if (p) { const h = Cesium.Cartographic.fromCartesian(p).height; $('altitude').textContent = `${Math.round(h).toLocaleString()} m`; }
    $('progress').textContent = `${Math.max(0, Math.min(100, 100 * Cesium.JulianDate.secondsDifference(time, start) / duration)).toFixed(1)}%`;
    $('timestamp').textContent = Cesium.JulianDate.toIso8601(time, 0);
    $('play').textContent = clock.shouldAnimate ? 'Pause' : 'Play';
  });
  install(await FlightData.load());
}
init().catch(error => { document.getElementById('status').textContent = `Unable to initialize: ${error.message}`; document.getElementById('offline-fallback').hidden = false; console.error(error); });
