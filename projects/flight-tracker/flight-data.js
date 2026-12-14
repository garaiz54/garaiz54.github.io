// Data handling is separate from rendering so recorded and simulated data never get confused.
const FlightData = (() => {
  const tutorial = 'https://cesium.com/learn/cesiumjs-learn/cesiumjs-flight-tracker/';
  function validate(points) {
    if (!Array.isArray(points) || points.length < 2 || !points.every(p => p &&
        Number.isFinite(p.longitude) && Math.abs(p.longitude) <= 180 &&
        Number.isFinite(p.latitude) && Math.abs(p.latitude) <= 90 &&
        Number.isFinite(p.height))) throw new Error('Invalid flight data. Expected longitude, latitude, height in meters.');
    return points;
  }
  function extract(text) {
    try { const obj = JSON.parse(text); return validate(Array.isArray(obj) ? obj : obj.points); } catch (_) {}
    // Decode HTML entities when an exported tutorial page is supplied.
    const doc = new DOMParser().parseFromString(text, 'text/html');
    const candidates = [text, doc.body.textContent, text.replace(/&quot;|&#34;|&#x22;/gi,'"').replace(/\\"/g,'"')];
    for (const candidate of candidates) {
      const arrays = candidate.match(/\[\s*\{\s*"longitude"\s*:[\s\S]*?\}\s*\]/g) || [];
      for (const array of arrays) { try { const p = validate(JSON.parse(array)); if(p.length > 100) return p; } catch (_) {} }
    }
    throw new Error('Could not find the tutorial flight samples. Paste the JSON array into a .json file or save the tutorial HTML.');
  }
  function demo() {
    // Explicitly synthetic great-circle route, not recorded radar.
    const radians = Math.PI / 180;
    const a = [-122.38985,37.61864], b = [12.65,55.618];
    const vector = ([lon,lat]) => [Math.cos(lat*radians)*Math.cos(lon*radians),Math.cos(lat*radians)*Math.sin(lon*radians),Math.sin(lat*radians)];
    const u=vector(a), v=vector(b), angle=Math.acos(u.reduce((s,x,i)=>s+x*v[i],0));
    return Array.from({length:1201},(_,i)=>{
      const t=i/1200, x=u.map((n,j)=>(Math.sin((1-t)*angle)*n+Math.sin(t*angle)*v[j])/Math.sin(angle));
      return {longitude:Math.atan2(x[1],x[0])/radians, latitude:Math.atan2(x[2],Math.hypot(x[0],x[1]))/radians, height:Math.max(15,Math.min(10500,10500*t/.06,10500*(1-t)/.09))};
    });
  }
  async function load() { return {points:demo(),recorded:false}; }
  return {validate,extract,load,demo,tutorial};
})();
