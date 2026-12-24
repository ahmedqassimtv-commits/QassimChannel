import{n as e,r as t}from"./rolldown-runtime-XKyaHtl9.js";import{a as n,i as r}from"./framer-motion-ByL-RvV_.js";var i=t(n(),1);function a(e,t,{omega:n,zeta:r},i){let a=e.x-t;if(r>.9995){let r=e.v+n*a,o=Math.exp(-n*i);e.x=t+(a+r*i)*o,e.v=(e.v-n*r*i)*o}else{let o=n*Math.sqrt(1-r*r),s=(e.v+r*n*a)/o,c=Math.exp(-r*n*i),l=Math.cos(o*i),u=Math.sin(o*i),d=(a*l+s*u)*c;e.x=t+d,e.v=c*o*(s*l-a*u)-r*n*d}let o=Math.max(1,Math.abs(t)),s=Math.abs(e.x-t)<5e-4*o&&Math.abs(e.v)<.005*o;return s&&(e.x=t,e.v=0),!s}var o={amount:3.55,stack:3,select:.45,selectReach:1.6,selectSpread:1.2,selectLeave:.5,reach:1.65,spread:3,hold:.2,riseSpeed:60,fadeSpeed:5.5,spreadSpeed:5,cover:.9,coverUntil:.1,coverFadeSpeed:10,halo:.35},s={line:1,band:.7,depth:.58,fall:1,soft:1,gain:1.8,dim:.65,under:.08,underFull:.24,reach:.55,reachMin:24,reachMax:96,near:.25,mid:.35,far:.4,bounce:.6,tint:1,fade:600},c={...o,reach:.7,spread:.7,riseSpeed:24,coverUntil:.5},l={hold:.05,riseSpeed:90,fadeSpeed:11,spreadSpeed:10},u={...o,stack:3.5,hold:.5},d={...c,stack:u.stack,hold:u.hold},f={on:!0,strength:.3,strengthDark:.16,press:1,size:.9,sizeMin:36,sizeMax:180,rise:.24,riseBounce:.2,fade:.42},p={press:{omega:16,zeta:.6},hoverX:{omega:17,zeta:.42},hoverY:{omega:12,zeta:.34},dropletOut:{omega:5,zeta:.72},dropletIn:{omega:13,zeta:.7},budBody:{omega:9,zeta:.6},budOut:{omega:10.8,zeta:.75},budIn:{omega:31.46,zeta:1},slide:{omega:14,zeta:.75},drag:{omega:40,zeta:.999}},m={on:!0,smallUntil:72,smallReach:4,smallReachPerPx:.15,reach:3,reachPerPx:.04,reachMax:10,resistance:.55,follow:.18,followPerPx:5e-4,release:.5,releaseBounce:.42,stretch:.5,stretchPerSpeed:7e-5,stretchPerDrift:5e-5,smallStretchMax:.2,stretchMax:.12,driftIn:12,driftOut:10},h={on:!0,reach:1.2,reachMin:2,reachMax:6,light:.07,lightFade:1};function g(e){return h.on?Math.min(Math.max(h.reach*e,h.reachMin),Math.max(h.reachMin,h.reachMax)):0}var _={wait:.117,lead:.05,stagger:.02,from:.5,seed:.35,grown:.55,grownStep:.05,overshoot:.06,softness:.26},v=new WeakSet,y={stretch:{open:2.12,close:1.12},morph:{open:3.4,close:2.08},menu:{open:.4,close:.27}},b=`default`,x=new Set;function S(e){return x.add(e),()=>void x.delete(e)}var C=e=>e??b,ee=`[data-glass-tempo=quick]{--glass-swap-time:.25s;--glass-swap-ease:cubic-bezier(0.23,1,0.32,1);--glass-letter-time:.25s;--glass-letter-ease:cubic-bezier(0.23,1,0.32,1)}
[data-glass-tempo=default]{--glass-swap-time:.38s;--glass-swap-ease:cubic-bezier(.2,.8,.2,1);--glass-letter-time:.4s;--glass-letter-ease:ease-out}`;function w(e,t,n=.55){return t>0?Math.sign(e)*t*(1-1/(Math.abs(e)*n/t+1)):0}var T={weight:6,openSpeed:11,openDamping:1,closeSpeed:26,detachAt:.1,snapSpeed:5.6,neckSoftness:50,neckPull:11,kick:6,recoilSpeed:4,recoilDamping:1,triggerJolt:0,panelJolt:0,triggerSag:6,itemsAt:.85,itemsGap:.06,itemsFade:.22,smallNeckSoftness:14,smallEdgeFade:1,smallEdgeReach:.5,smallNeck:.6,smallNeckWide:1.2},te={openSpeed:30,openDamping:1,crossSpeed:16,crossDamping:.58,pinch:0,calmSpeed:12,closePace:1.7,labelOut:.02,contentFade:.75,labelBlur:0,contentBlur:5.5,zoom:1,gooey:0,softness:40,seed:1,cornersFrom:.3,weight:8,kick:8,swingSpeed:17.5,swingDamping:.6,throw:80,openDelay:.1,drop:60,dropDelay:.2,dropSpeed:9,dropDamping:1,closeDelay:0,closeSoft:1,closeSpeed:14,closeFade:.12,closeGlowReach:1,closeKick:1,frostFrom:0,frostTo:.05},ne={open:.94,openBounce:.18,close:.56,closeBounce:.1,reach:.43,reachBounce:.47,size:.33,sizeBounce:0,reachAcross:.54,reachAcrossBounce:.28,sizeAcross:.58,sizeAcrossBounce:.2,round:.5,roundFrom:.55,roundUntil:.85,labelFrom:.01,labelTo:.12,labelBlur:3,contentFrom:.3,contentTo:.7,closeFade:.12,contentBlur:8,contentZoom:.22,contentZoomFrom:.45,frostFrom:0,frostTo:.3},E=(e,t,n)=>e+(t-e)*n,D=(e,t=0,n=1)=>Math.max(t,Math.min(n,e)),O=(e,t,n)=>{let r=D((n-e)/(t-e));return r*r*(3-2*r)},re=(e,t,n)=>[E(e[0],t[0],n),E(e[1],t[1],n),E(e[2],t[2],n)],ie=e=>`rgb(${Math.round(e[0]*255)} ${Math.round(e[1]*255)} ${Math.round(e[2]*255)})`,ae=e=>!!e&&e!==`transparent`&&!/rgba\(.*,\s*0\)$/.test(e)&&!/\/\s*0\)$/.test(e);function oe(e){for(let t=e;t;t=t.parentElement){let e=getComputedStyle(t).backgroundColor;if(ae(e))return e}return getComputedStyle(document.documentElement).colorScheme.includes(`dark`)?`black`:`white`}var se=[`uDrops[0]`,`uDrops[1]`,`uDrops[2]`,`uDrops[3]`],k=`#version 300 es
in vec2 a;
void main() { gl_Position = vec4(a, 0.0, 1.0); }
`,ce=`#version 300 es
precision highp float;
uniform sampler2D uWas, uNext;
uniform vec4 uMix;
out vec4 o;
void main() {
  vec2 st = gl_FragCoord.xy / vec2(textureSize(uNext, 0)) + uMix.xy;
  o = mix(textureLod(uWas, st, 0.0), texelFetch(uNext, ivec2(gl_FragCoord.xy), 0), uMix.z);
}
`,le=`#version 300 es
precision highp float;
uniform vec2 uSize, uCenter, uHalf, uLightDir, uRoom;
uniform float uUnit, uDevicePx, uRadius, uBevel, uBodyX, uBand, uFieldRadius;
// The body's four corners, where they differ (GlassLens.corners): top left, top right, bottom
// right, bottom left. uCorners is their radius, uFieldCorners the radius the bend follows at each
// (as uRadius and uFieldRadius, which all four equal on every other glass).
uniform vec4 uCorners, uFieldCorners;
uniform vec3 uDrop;
// More droplets (GlassLens.droplets), four at most: centre, radius, bridge softness.
uniform vec4 uDrops[4];
uniform float uDropCount;
uniform vec4 uBlob;
uniform vec2 uBlobShape, uBlobNeck, uBlobFade;
uniform float uRim, uCaustic, uInner, uTopRefl, uTopBase, uRimWidth, uFresnel;
uniform float uShadow, uShadowSoft, uShadowOffset, uShadowFlush;
uniform float uLightMix, uEdgeClear;
uniform vec3 uSurface, uColor, uBorder;
uniform float uBorderWidth, uBorderAlpha;
// An outline (GlassLens.outline): its colour and opacity, and its width.
uniform vec4 uOutline;
uniform float uOutlineWidth;
uniform sampler2D uBack, uFront;
uniform float uTextured, uRefract, uMag, uDisp, uBlurCenter, uBlurEdge, uBlurShift, uFrost, uFrostBlur, uFrostMix;
uniform float uFrostEdge, uSaturation, uBendCurve, uEdgeBand;
uniform vec2 uRadial;
uniform vec4 uBezel;
uniform float uBezelShine;
uniform vec4 uGlow;
uniform vec2 uGlowHalo;
uniform float uGlowBlob;
uniform vec4 uLight;
uniform vec4 uBlobMat;
uniform vec4 uBlobLine;
uniform vec4 uBlobLook;
// The frost of large glass, worked out beforehand at a fraction of the size (FROST_PASS in the
// engine). uFrostPass.x: 0 = no such picture, the frost is worked out here as ever; 1 = this draw
// is that picture; 2 = this draw reads it. Then how many pixels one of its texels covers each
// way, and 1 / (that x the picture's size), to find a pixel in it.
uniform sampler2D uFrostPic;
uniform vec4 uFrostPass;
// How many halvings smaller the picture of the page was painted (BACK_SKIP in the engine): its
// mip levels are read that many lower.
uniform float uBackSkip;
uniform float uCssPx;
uniform sampler2D uAround;
uniform vec4 uAroundBox;
uniform float uAroundScale, uReach;
uniform vec4 uMirror, uSeen;
uniform vec2 uBounce;
uniform float uFall, uSoft;
uniform vec2 uUnder;
// The glass this one melts into (COHESION), up to four, in this glass's design units. uNear: centre
// (from the lens centre) and half size. uNearShape: corner radius, the radius its bend follows (as
// uFieldRadius), the bridge's softness, bevel. What the two share across the bridge: uNearTint
// (tint colour and how much of it covers clear glass, or the colour of tinted glass), uNearLine
// (rim line colour and opacity), uNearLook (bend, 1 = clear, rim line width, cursor light angle),
// uNearShade (shadow, its softness and offset, its design unit in this glass's), uNearMirror (as
// uMirror.z, uReach and uSoft, and how much it mirrors, × this glass's) and the light of a press,
// uNearGlow and uNearLight (as uGlow and uLight).
// uNearPair: 1 = that glass's canvas lies over this one's; how joined the two are (0 = apart, 1 =
// the bridge between them has some body: the light of a press on either fills both).
uniform float uNearCount;
uniform vec4 uNear[4], uNearShape[4], uNearTint[4], uNearLine[4], uNearLook[4], uNearShade[4], uNearMirror[4], uNearGlow[4], uNearLight[4];
uniform vec2 uNearPair[4];
// How far the light of a press runs into the glass it reaches before it has faded (× its half height).
uniform float uNearFade;
out vec4 outColor;

// design units -> texture uv (textures are uploaded flipped: top row at v = 1)
vec2 toUv(vec2 d) {
  vec2 q = d * uUnit;
  return clamp(vec2(q.x / uSize.x, 1.0 - q.y / uSize.y), vec2(0.0005), vec2(0.9995));
}
vec3 backdrop(vec2 st, float lod) {
  vec4 c = textureLod(uBack, st, max(lod - uBackSkip, 0.0));
  return c.rgb + (1.0 - c.a) * uSurface;
}
// What surrounds the glass (GlassLens.reflection), at a point of the canvas in design units and
// blurred over spread. Where the picture is empty, or there is none, it is the surface colour.
vec3 around(vec2 d, float spread) {
  vec2 st = clamp((d - uAroundBox.xy) / uAroundBox.zw, vec2(0.002), vec2(0.998));
  vec4 c = textureLod(uAround, vec2(st.x, 1.0 - st.y), log2(max(spread * uAroundScale, 1.0)));
  return c.rgb + (1.0 - c.a) * uSurface;
}
// Frosted glass: the backdrop under a gaussian blur of deviation sigma (design units),
// gathered from 32 taps on a golden-angle spiral out to 2.5 deviations. Each tap reads a
// mip about as wide as the gap between taps, so the frost stays smooth while the backdrop moves.
vec3 frosted(vec2 p, float sigma) {
  float lod = max(log2(sigma * 0.8 * uUnit) - 0.5, 0.0);
  vec3 sum = vec3(0.0);
  float total = 0.0;
  for (int i = 0; i < 32; i++) {
    float f = float(i) + 0.5;
    float r = sqrt(f / 32.0) * 2.5 * sigma;
    float a = f * 2.39996323;
    float w = exp(-0.5 * r * r / (sigma * sigma));
    sum += backdrop(toUv(p + r * vec2(cos(a), sin(a))), lod) * w;
    total += w;
  }
  return sum / total;
}
// The sharp bend: the backdrop at p pushed by bend, its colours split slightly.
vec3 bent(vec2 p, vec2 bend, float split, float lod) {
  return vec3(
    backdrop(toUv(p + bend * (1.0 + split)), lod).r,
    backdrop(toUv(p + bend), lod).g,
    backdrop(toUv(p + bend * (1.0 - split)), lod).b);
}
float roundRect(vec2 p, vec2 b, float r) {
  vec2 q = abs(p) - b + r;
  return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
}
// The body: a rounded box with a radius of its own in each corner. (The four distances agree
// where the quadrants meet: away from a corner, a rounded box does not depend on its radius.)
float bodyRect(vec2 p, vec4 r) {
  return roundRect(p, uHalf, p.x < 0.0 ? (p.y < 0.0 ? r.x : r.w) : (p.y < 0.0 ? r.y : r.z));
}
float melt(float a, float b, float k) {
  float h = clamp(0.5 + 0.5 * (a - b) / k, 0.0, 1.0);
  return mix(a, b, h) - k * h * (1.0 - h);
}
// The glass shape: a pill body, smoothly unioned with a separating droplet.
float bodyShape(vec2 p) {
  float body = bodyRect(p - vec2(uBodyX, 0.0), uCorners);
  if (uDrop.y > 0.0) {
    float d = length(p - vec2(uDrop.x, 0.0)) - uDrop.y;
    float k = max(uDrop.z, 1e-3);
    float h = clamp(0.5 + 0.5 * (d - body) / k, 0.0, 1.0);
    body = mix(d, body, h) - k * h * (1.0 - h);
  }
  // A row of droplets: each melts into the body and the droplets before it, so they leave as a chain.
  for (int i = 0; i < 4; i++) {
    if (float(i) >= uDropCount) break;
    body = melt(length(p - uDrops[i].xy) - uDrops[i].z, body, max(uDrops[i].w, 1e-3));
  }
  return body;
}
// ...and with the optional second box (uBlobShape.y = its bridge softness, 0 = none).
float blobSoft(vec2 p) {
  float k = uBlobShape.y;
  if (uBlobNeck.y > 0.0) {
    float n = (p.x - uBlobNeck.x) / uBlobNeck.y;
    // A peaked falloff: as the softness drops, the bridge thins into a thread before it breaks.
    k *= exp(0.2 - sqrt(n * n + 0.04));
  }
  // On a small body the bridge belongs to the side that faces the second box: towards the far
  // edge the softness fades out (uBlobFade: how much, and how far in), or it raises a ridge there.
  if (uBlobFade.x > 0.0) {
    float back = smoothstep(-uHalf.y, -uHalf.y + 2.0 * uHalf.y * max(uBlobFade.y, 0.01), p.y * sign(uBlob.y));
    k *= mix(1.0, back, uBlobFade.x);
  }
  return max(k, 1e-3);
}
// The glass's own shape: the body, its droplet and its blob.
float selfShape(vec2 p) {
  float s = bodyShape(p);
  if (uBlobShape.y <= 0.0) return s;
  return melt(roundRect(p - uBlob.xy, uBlob.zw, uBlobShape.x), s, blobSoft(p));
}
// A glass this one melts into (COHESION): a rounded box.
float nearBox(int i, vec2 p) {
  return roundRect(p - uNear[i].xy, uNear[i].zw, uNearShape[i].x);
}
// The shape: its own, melted into every glass within reach.
float shape(vec2 p) {
  float s = selfShape(p);
  for (int i = 0; i < 4; i++) {
    if (float(i) >= uNearCount) break;
    s = melt(nearBox(i, p), s, max(uNearShape[i].z, 1e-3));
  }
  return s;
}
// What casts the drop shadow: the body alone once a blob has a glass of its own.
float caster(vec2 p) {
  return uBlobShape.y > 0.0 && uBlobLine.z > 0.5 ? bodyShape(p) : shape(p);
}
// The body with corners at least as round as the bend is deep (see uBand in main).
float field(vec2 p) {
  float f = bodyRect(p - vec2(uBodyX, 0.0), uFieldCorners);
  if (uBlobShape.y > 0.0) f = melt(roundRect(p - uBlob.xy, uBlob.zw, uBlobShape.x), f, blobSoft(p));
  for (int i = 0; i < 4; i++) {
    if (float(i) >= uNearCount) break;
    f = melt(roundRect(p - uNear[i].xy, uNear[i].zw, uNearShape[i].y), f, max(uNearShape[i].z, 1e-3));
  }
  return f;
}
// The reference darkens linear colour; on sRGB values the same factor is k^(1/2.2).
float dim(float k) { return pow(clamp(k, 0.0, 1.0), 1.0 / 2.2); }
vec3 dim(vec3 k) { return pow(clamp(k, 0.0, 1.0), vec3(1.0 / 2.2)); }
float height(vec2 p, float bevel) {
  float t = pow(clamp(-shape(p) / bevel, 0.0, 1.0), 1.0 / 1.4);
  return sqrt(1.0 - (1.0 - t) * (1.0 - t));
}
// Radial bend (the SVG card's): towards the centre, strongest at the rim, fading over the
// half size. uRadial is the full bend per axis (design units); uEdgeBand / 0.35 = bendDepth.
float radialRatio(float d) {
  return clamp(1.0 - abs(d) / (min(uHalf.x, uHalf.y) * uEdgeBand / 0.35), 0.0, 1.0);
}
// d = shape(q): the caller has it already.
vec2 radialBend(vec2 q, float d) {
  vec2 c = q - vec2(uBodyX, 0.0);
  float k = pow(radialRatio(d), uBendCurve) * smoothstep(1.5 * uCssPx, -0.5 * uCssPx, d);
  return -c / max(length(c), 1e-4) * k * uRadial;
}
// Frost after the bend: every tap is bent on its own, and taps outside the glass are left
// out (the SVG filter saw nothing beyond the card), so the rim keeps its colour.
vec3 frostedRadial(vec2 q, float dq, float sigma) {
  float lod = max(log2(sigma * 0.8 * uUnit) - 0.5, 0.0);
  vec3 sum = vec3(0.0);
  float total = 0.0;
  for (int i = 0; i < 32; i++) {
    float f = float(i) + 0.5;
    float r = sqrt(f / 32.0) * 2.5 * sigma;
    float a = f * 2.39996323;
    vec2 t = q + r * vec2(cos(a), sin(a));
    // One shape per tap: it masks the tap and bends it.
    float dt = shape(t);
    float w = exp(-0.5 * r * r / (sigma * sigma)) * step(dt, 0.0);
    sum += backdrop(toUv(uCenter + t + radialBend(t, dt)), lod) * w;
    total += w;
  }
  return total > 1e-4 ? sum / total : backdrop(toUv(uCenter + q + radialBend(q, dq)), lod);
}
// How much of the frost this deep in the glass is read from the picture (0 = worked out here).
// Within four of the picture's texels of the rim it is worked out in full: it changes too fast
// there for a smaller picture. The picture fades in over the inner half of that band.
float frostDeep(float d) {
  if (uFrostPass.x < 1.5) return 0.0;
  float band = 4.0 * uFrostPass.y * uDevicePx;
  return 1.0 - smoothstep(-band, -0.5 * band, d);
}
vec3 frostPicture() {
  return texture(uFrostPic, gl_FragCoord.xy * uFrostPass.zw).rgb;
}

void main() {
  // The frost's own pass draws one texel for every uFrostPass.y pixels each way, and a little
  // past the rim, so that a pixel on the rim finds its neighbours in the picture.
  bool pre = uFrostPass.x > 0.5 && uFrostPass.x < 1.5;
  vec2 fc = pre ? gl_FragCoord.xy * uFrostPass.y : gl_FragCoord.xy;
  float frostReach = pre ? 1.0 + 2.0 * uFrostPass.y * uDevicePx : 1.0;
  vec2 px = vec2(fc.x, uSize.y - fc.y);
  vec2 local = px / uUnit - uCenter;
  float dist = shape(local);

  // Melted into other glass (COHESION), both canvases draw one body: each its own side of the line
  // where the two glasses are as near (side: how much nearer the nearest neighbour is here). What
  // the look depends on is shared across the bridge: a neighbour takes r / (1 + Σ r) of it, none
  // deep in this glass, half on that line, all of it deep in its own glass. Both canvases work out
  // the same values on the line, so it does not show. Without neighbours, each is this glass's own.
  float side = -1.0;
  float share = 1.0;
  float mine = dist;
  float nearTotal = 1.0;
  float nearT[4] = float[4](0.0, 0.0, 0.0, 0.0);
  float nearD[4] = float[4](0.0, 0.0, 0.0, 0.0);
  float scale = 1.0;
  float bevel = uBevel;
  float refract = uRefract;
  float blurShift = uBlurShift;
  float shadowAmount = uShadow;
  float shadowSoft = uShadowSoft;
  float shadowOffset = uShadowOffset;
  float ny = local.y / uHalf.y;
  float nx = (local.x - uBodyX) / uHalf.x;
  float ly = local.y;
  vec2 lightDir = uLightDir;
  vec3 lineColor = uBorder;
  float lineAlpha = step(1e-4, uBorderWidth) * uBorderAlpha;
  float lineWidth = uBorderWidth;
  vec3 mirrorShape = vec3(uMirror.z, uReach, uSoft);
  float glowNear = 0.0;
  float lightNear = 0.0;
  float ownLight = 1.0;
  if (uNearCount > 0.0) {
    mine = selfShape(local);
    float nearest = 1e9;
    float sumScale = 1.0;
    float sumBevel = uBevel;
    float sumRefract = uRefract;
    vec3 sumShadow = vec3(uShadow, uShadowSoft, uShadowOffset);
    vec3 sumPlace = vec3(ny, nx, ly);
    vec2 sumDir = uLightDir;
    vec3 sumLine = uBorder * lineAlpha;
    float sumAlpha = lineAlpha;
    float sumWidth = uBorderWidth * lineAlpha;
    vec3 sumMirror = mirrorShape;
    float apartAll = 0.0;
    float glowJoined = 0.0;
    float lightJoined = 0.0;
    for (int i = 0; i < 4; i++) {
      if (float(i) >= uNearCount) break;
      float d = nearBox(i, local);
      nearD[i] = d;
      nearest = min(nearest, d);
      // How far this point has gone over to the neighbour: 0 to 1 across the bridge's softness.
      float t = clamp(0.5 + (mine - d) / max(uNearShape[i].z, 1e-3), 0.0, 1.0);
      nearT[i] = t;
      float r = t / max(1.0 - t, 1e-4);
      nearTotal += r;
      vec4 n = uNear[i];
      sumScale += r * uNearShade[i].w;
      sumBevel += r * uNearShape[i].w;
      sumRefract += r * uNearLook[i].x;
      sumShadow += r * uNearShade[i].xyz;
      sumPlace += r * vec3((local.y - n.y) / n.w, (local.x - n.x) / n.z, local.y - n.y);
      sumDir += r * vec2(cos(uNearLook[i].w), sin(uNearLook[i].w));
      float a = uNearLine[i].w;
      sumLine += r * a * uNearLine[i].rgb;
      sumAlpha += r * a;
      sumWidth += r * a * uNearLook[i].z;
      sumMirror += r * uNearMirror[i].xyz;
      // The light of a press on either glass: shared like the rest while they are apart, and all of
      // it everywhere once they are joined, so it runs on through the whole body.
      // ...fading as it goes deeper into this glass from the line between them, as a reflection would.
      float join = uNearPair[i].y * exp(-max(d - mine, 0.0) / max(uHalf.y * uNearFade, 0.5));
      float apart = r * (1.0 - join);
      apartAll += apart;
      vec2 gd = (local - uNearGlow[i].xy) / max(uNearGlow[i].z, 1.0);
      float glow = uNearGlow[i].w * exp(-dot(gd, gd));
      float light = uNearLight[i].w * max(1.0 - length(local - uNearLight[i].xy) / max(uNearLight[i].z, 1e-3), 0.0);
      glowNear += apart * glow;
      lightNear += apart * light;
      glowJoined += join * glow;
      lightJoined += join * light;
    }
    side = mine - nearest;
    share = clamp(0.5 - side / (4.0 * uDevicePx), 0.0, 1.0);
    // Lengths built into the look (in design units) follow the shared design unit.
    scale = sumScale / nearTotal;
    bevel = sumBevel / nearTotal;
    refract = sumRefract / nearTotal;
    blurShift = uBlurShift + log2(max(scale, 1e-3));
    shadowAmount = sumShadow.x / nearTotal;
    shadowSoft = sumShadow.y / nearTotal;
    shadowOffset = sumShadow.z / nearTotal;
    ny = sumPlace.x / nearTotal;
    nx = sumPlace.y / nearTotal;
    ly = sumPlace.z / nearTotal;
    if (dot(sumDir, sumDir) > 1e-6) lightDir = normalize(sumDir);
    lineAlpha = sumAlpha / nearTotal;
    if (sumAlpha > 1e-4) {
      lineColor = sumLine / sumAlpha;
      lineWidth = sumWidth / sumAlpha;
    }
    mirrorShape = sumMirror / nearTotal;
    glowNear = glowNear / nearTotal + glowJoined;
    lightNear = lightNear / nearTotal + lightJoined;
    ownLight = 1.0 - apartAll / nearTotal;
  }

  // Drop shadow: tight + ambient, kept near the glass, faded before the canvas edge.
  float vFade = smoothstep(-0.1, 0.9, ny) * 0.92 + 0.08;
  // (uShadowFlush: the shadow is whole from the edge on, with no lighter band between it and the glass.)
  float outside = mix(smoothstep(-4.0 * scale, 14.0 * scale, dist), 1.0, uShadowFlush);
  float near = 1.0 - smoothstep(-6.0 * scale, shadowSoft, caster(local - vec2(0.0, shadowOffset)));
  float far = 1.0 - smoothstep(-10.0 * scale, shadowSoft * 1.5, caster(local - vec2(0.0, shadowOffset * 1.6)));
  // (uRoom: what the canvas keeps at its sides and top for the glass alone. The shadow ends before it.)
  float border = min(min(px.x - uRoom.x, px.y - uRoom.y), min(uSize.x - px.x - uRoom.x, uSize.y - px.y));
  float sh = clamp((near + far) * shadowAmount * vFade * outside, 0.0, 0.85) * smoothstep(0.0, 14.0, border);
  // One glass over the other, the upper one's shadow falls across the line between the two, onto
  // the lower one's side, and the shared place (ny) there says "above my middle: no shadow": the
  // shadow would stop at the line. So stacked glasses each cast their own shadow whole, on both
  // sides of the line, as two that have not melted do (see share below). stacked: 0 for glasses
  // side by side, where nothing of this is done, to 1 for one right over the other.
  float stacked = 0.0;
  if (uNearCount > 0.0) {
    for (int i = 0; i < 4; i++) {
      if (float(i) >= uNearCount) break;
      vec4 n = uNear[i];
      float gapX = abs(n.x - uBodyX) - uHalf.x - n.z;
      float gapY = abs(n.y) - uHalf.y - n.w;
      stacked = max(stacked, smoothstep(0.0, 1.0, (gapY - gapX) / max(min(uHalf.y, n.w), 1e-3)));
    }
    if (stacked > 0.0) {
      bool alone = uBlobShape.y > 0.0 && uBlobLine.z > 0.5;
      vec2 nearAt = local - vec2(0.0, uShadowOffset);
      vec2 farAt = local - vec2(0.0, uShadowOffset * 1.6);
      float ownNear = 1.0 - smoothstep(-6.0, uShadowSoft, alone ? bodyShape(nearAt) : selfShape(nearAt));
      float ownFar = 1.0 - smoothstep(-10.0, uShadowSoft * 1.5, alone ? bodyShape(farAt) : selfShape(farAt));
      float ownFade = smoothstep(-0.1, 0.9, local.y / uHalf.y) * 0.92 + 0.08;
      float ownOutside = mix(smoothstep(-4.0, 14.0, mine), 1.0, uShadowFlush);
      float own = clamp((ownNear + ownFar) * uShadow * ownFade * ownOutside, 0.0, 0.85) * smoothstep(0.0, 14.0, border);
      sh = mix(sh, own, stacked);
    }
  }
  vec4 outsideCol = vec4(0.0, 0.0, 0.0, 1.0 - dim(1.0 - sh));

  // Glow (see below): its strength here. It stays inside the glass unless a halo is asked for
  // (uGlowHalo: 1 = around the body, 2 = around the blob; and how much).
  float glowAt = 0.0;
  if (uGlow.w > 0.0) {
    vec2 gd = (local - uGlow.xy) / max(uGlow.z, 1.0);
    glowAt = uGlow.w * exp(-dot(gd, gd));
    if (uGlowHalo.x > 0.5) {
      // Past that edge it brightens the page the same way: the page's own colour at its
      // brightest, laid over just thick enough to lift the surface colour to L^(1 / (1 + halo)).
      float edgeDist = uGlowHalo.x > 1.5 ? roundRect(local - uBlob.xy, uBlob.zw, uBlobShape.x) : bodyRect(local - vec2(uBodyX, 0.0), uCorners);
      float halo = glowAt * uGlowHalo.y * exp(-max(edgeDist, 0.0) / 28.0) * smoothstep(0.0, 14.0, border);
      float pageL = max(dot(uSurface, vec3(0.2126, 0.7152, 0.0722)), 1e-4);
      float pageMax = max(max(uSurface.r, uSurface.g), uSurface.b);
      float cover = clamp((pow(pageL, 1.0 / (1.0 + halo)) / pageL - 1.0) * pageMax / max(1.0 - pageMax, 1e-3), 0.0, 1.0);
      outsideCol = vec4(uSurface / max(pageMax, 1e-3) * cover, cover + outsideCol.a * (1.0 - cover));
    }
  }

  // Outside the glass the shadow (and the halo) is the whole pixel: about half of every canvas
  // stops here, before the bevel, the bend and the light are worked out.
  float aa = max(fwidth(dist), 1e-4);
  float mask = 1.0 - smoothstep(-aa, aa, dist);
  // Past the line, the neighbour's own canvas draws the body: here only this glass's share of the
  // shadow the two cast together. Along the line the two canvases cross-fade over a few px: the
  // one beneath draws its glass a little past the line, and the one above fades in over it, so
  // what little the two pictures differ by (each blurs its own picture of the page) does not show
  // as a line. cover: how much of the glass this canvas draws here.
  float cover = 1.0;
  if (uNearCount > 0.0) {
    // (Stacked, each casts its own shadow on both sides: see stacked above.)
    outsideCol *= stacked > 0.0 ? mix(share, 1.0, stacked) : share;
    float fade = 4.0 * uCssPx;
    for (int i = 0; i < 4; i++) {
      if (float(i) >= uNearCount) break;
      float s = mine - nearD[i];
      if (uNearPair[i].x > 0.5) cover *= step(s, fade + 2.0 * uDevicePx);
      else cover *= smoothstep(fade, -fade, s);
    }
    if (cover <= 0.0 && !pre) {
      outColor = outsideCol * (1.0 - mask);
      return;
    }
  }
  if (mask <= 0.0 && !pre) {
    outColor = outsideCol;
    return;
  }

  // The lighting belongs to the body. A melted blob takes none of it (no reflection, inner
  // shading, rim light or caustic): its face stays flat, and the light fades out where it begins.
  float lit = 1.0;
  if (uBlobShape.y > 0.0) lit = 1.0 - smoothstep(-2.0, 8.0, bodyRect(local - vec2(uBodyX, 0.0), uCorners));
  // A blob with a glass of its own: its tint, frost and bend take over where the light leaves.
  float own = (1.0 - lit) * uBlobLine.z;
  float frostCover = mix(uFrost, uBlobMat.x, own);
  float frostBlur = mix(uFrostBlur, uBlobMat.y, own);
  float bendCurve = mix(uBendCurve, uBlobMat.z, own);
  float edgeBand = mix(uEdgeBand, uBlobMat.w, own);

  // Surface normal from the bevel height field.
  float e = 1.25 * scale;
  float h = height(local, bevel);
  vec2 grad = vec2(height(local + vec2(e, 0.0), bevel) - h, height(local + vec2(0.0, e), bevel) - h) / e;
  vec3 normal = normalize(vec3(-grad * 42.0 * scale, 1.0));
  float depth = clamp(1.0 - h, 0.0, 1.0);
  float edge = 1.0 - smoothstep(0.0, bevel * edgeBand, -dist);
  vec2 dir = normalize(vec2(shape(local + vec2(e, 0.0)) - dist, shape(local + vec2(0.0, e)) - dist) + 1e-6);

  vec3 glass;
  if (uTextured > 0.5 && uBezel.x > 0.0) {
    // Bezel bend (Glisse's optics, MIT). uBezel: the bevel's width, the pull at the very edge
    // (design units), the zoom, and how far apart the colours are read along the pull.
    // The way in from the rim turns smoothly round each corner: that of a shape whose corners
    // are at least as round as the bevel is wide (the field; see uFieldRadius).
    float fd = field(local);
    vec2 way = normalize(vec2(field(local + vec2(e, 0.0)) - fd, field(local + vec2(0.0, e)) - fd) + 1e-6);
    float x = clamp(-dist / uBezel.x, 0.0, 1.0);
    float pull = uBezel.y * (1.0 - sqrt((2.0 - x) * x));
    vec2 middle = uCenter + vec2(uBodyX, 0.0);
    vec2 base = middle + (local - vec2(uBodyX, 0.0)) / uBezel.z - way * pull;
    vec2 spread = way * pull * uBezel.w;
    // (Read apart by under a fifth of a device px, the colours are one reading.)
    bool split = dot(spread, spread) * uUnit * uUnit >= 0.04;
    if (frostBlur > 0.0 && dist < frostReach) {
      // Frosted: each colour gathers its own patch, where the weight of its readings lies.
      // (Deep in large glass it is read from the frost's own picture, as on every other bend.)
      float deep = frostDeep(dist);
      vec3 frost = deep > 0.0 ? frostPicture() : vec3(0.0);
      if (deep < 1.0) {
        vec3 here = split
          ? vec3(frosted(base + spread * 0.7778, frostBlur).r, frosted(base, frostBlur).g, frosted(base - spread * 0.7778, frostBlur).b)
          : frosted(base, frostBlur);
        frost = mix(here, frost, deep);
      }
      if (pre) {
        outColor = vec4(frost, 1.0);
        return;
      }
      glass = frost;
    } else if (split) {
      // Seven readings along the bend: red weighted to the far end, blue to the near, green
      // between, each as soft as the readings are apart, so the colours run into each other.
      float wide = max(log2(max(length(spread) * uUnit / 3.0, 1.0)), 0.0);
      vec3 a = backdrop(toUv(base + spread), wide);
      vec3 b = backdrop(toUv(base + spread * 0.6667), wide);
      vec3 c = backdrop(toUv(base + spread * 0.3333), wide);
      vec3 d = backdrop(toUv(base), wide);
      vec3 f = backdrop(toUv(base - spread * 0.3333), wide);
      vec3 g = backdrop(toUv(base - spread * 0.6667), wide);
      vec3 k = backdrop(toUv(base - spread), wide);
      glass = vec3(
        (a.r + b.r * 0.6667 + c.r * 0.3333) * 0.5,
        (b.g * 0.3333 + c.g * 0.6667 + d.g + f.g * 0.6667 + g.g * 0.3333) / 3.0,
        (f.b * 0.3333 + g.b * 0.6667 + k.b) * 0.5);
    } else {
      glass = backdrop(toUv(base), 0.0);
    }
    if (uSaturation != 1.0) glass = max(mix(vec3(dot(glass, vec3(0.2126, 0.7152, 0.0722))), glass, uSaturation), 0.0);
  } else if (uTextured > 0.5 && (uRadial.x > 0.0 || uRadial.y > 0.0)) {
    // Radial bend, then frost: the old SVG card's rim.
    float ratio = radialRatio(dist);
    float sharpLod = max(uBlurShift, 0.0);
    if (uFrostBlur > 0.0 && dist < frostReach) {
      float deep = frostDeep(dist);
      vec3 frost = deep > 0.0 ? frostPicture() : vec3(0.0);
      if (deep < 1.0) frost = mix(frostedRadial(local, dist, uFrostBlur * mix(1.0, uFrostEdge, pow(ratio, 1.3))), frost, deep);
      if (pre) {
        outColor = vec4(frost, 1.0);
        return;
      }
      glass = uFrostMix < 1.0 ? mix(bent(uCenter + local, radialBend(local, dist), uDisp * 0.35, sharpLod), frost, uFrostMix) : frost;
    } else {
      glass = bent(uCenter + local, radialBend(local, dist), uDisp * 0.35, sharpLod);
    }
    if (uSaturation != 1.0) glass = max(mix(vec3(dot(glass, vec3(0.2126, 0.7152, 0.0722))), glass, uSaturation), 0.0);
  } else if (uTextured > 0.5) {
    // Refraction: magnify the middle, bend inwards at the rim, split colours slightly.
    // A lens with square corners (uBand > 0) bends deeper than its corner radius. The
    // bend then follows a shape whose corners are at least that round: on the real
    // shape its direction would break along the diagonals. Mask and light keep the real shape.
    float bendEdge = edge;
    vec2 bendDir = dir;
    if (uBand > 0.0) {
      float fd = field(local);
      bendDir = normalize(vec2(field(local + vec2(e, 0.0)) - fd, field(local + vec2(0.0, e)) - fd) + 1e-6);
      bendEdge = 1.0 - smoothstep(0.0, uBand, -fd);
    }
    vec2 magnified = local / (uMag * h + 1.0);
    vec2 bend = -bendDir * refract * pow(bendEdge, bendCurve);
    float split = uDisp * 0.35 * (1.0 - own);
    float lod = max(mix(uBlurCenter, uBlurEdge, pow(bendEdge, 1.3)) + blurShift, 0.0);
    vec2 at = uCenter + magnified;
    if (frostBlur > 0.0 && dist < frostReach) {
      // Frosted (inside the glass only: outside, nothing of it shows). The frost hides the
      // colour split, so one bent point is enough; uFrostMix lets the sharp bend show through.
      float deep = frostDeep(dist);
      vec3 frost = deep > 0.0 ? frostPicture() : vec3(0.0);
      if (deep < 1.0) frost = mix(frosted(at + bend, frostBlur * mix(1.0, uFrostEdge, pow(bendEdge, 1.3))), frost, deep);
      if (pre) {
        outColor = vec4(frost, 1.0);
        return;
      }
      glass = uFrostMix < 1.0 ? mix(bent(at, bend, split, lod), frost, uFrostMix) : frost;
    } else {
      glass = bent(at, bend, split, lod);
    }
    // Vibrancy: what shows through, more (or less) saturated; a blob's own glass has its own.
    float vivid = mix(uSaturation, uBlobLook.w, own);
    if (vivid != 1.0) glass = max(mix(vec3(dot(glass, vec3(0.2126, 0.7152, 0.0722))), glass, vivid), 0.0);
  } else {
    // Tinted glass: its own colour in the middle, thinning towards the rim.
    glass = mix(uSurface, uColor, 1.0 - edge * uEdgeClear);
  }

  // (The frost's own pass ends here: where there is no frost, its picture is empty.)
  if (pre) {
    outColor = vec4(0.0);
    return;
  }

  // Top reflection.
  float top = ((1.0 - smoothstep(-0.05, 0.75, ny)) * (1.0 - nx * 0.12) * uTopRefl * 0.6 + uTopBase) * lit;
  vec3 topDim = dim(1.0 - vec3(1.0, 1.0, 0.72) * top);
  glass *= topDim;
  vec3 seenThrough = glass;

  // Frosted resting state: a still lens is the flat highlight colour.
  glass = mix(glass, mix(uColor, uBlobLook.rgb, own), frostCover * step(0.5, uTextured));
  // Melted into a neighbour (COHESION), the glass turns into that one's tint or colour across the
  // bridge. Clear glass beside tinted turns all the way by the line, for the tinted side cannot
  // draw what lies behind: that one keeps its own look, and the clear side meets it there.
  float mirrorShare = 1.0;
  if (uNearCount > 0.0) {
    vec3 sumLook = glass;
    float sumW = 1.0;
    float sumMirrors = 1.0;
    for (int i = 0; i < 4; i++) {
      if (float(i) >= uNearCount) break;
      bool clearNear = uNearLook[i].y > 0.5;
      float t = clearNear == (uTextured > 0.5) ? nearT[i] : (clearNear ? 0.0 : min(1.0, 2.0 * nearT[i]));
      float w = t / max(1.0 - t, 1e-4);
      vec3 look = clearNear ? mix(seenThrough, uNearTint[i].rgb, uNearTint[i].a) : mix(uSurface, uNearTint[i].rgb, 1.0 - edge * uEdgeClear) * topDim;
      sumLook += w * look;
      sumW += w;
      sumMirrors += w * uNearMirror[i].w;
    }
    glass = sumLook / sumW;
    // What it mirrors is shared the same way: towards tinted glass, which mirrors nothing, it fades
    // out. Each canvas mirrors its own picture of the surroundings, so the mirror fades out across
    // the bridge too, to nothing on the line: the middle of one body mirrors nothing anyway.
    mirrorShare = sumMirrors / sumW;
    for (int i = 0; i < 4; i++) {
      if (float(i) >= uNearCount) break;
      mirrorShare *= 1.0 - 4.0 * nearT[i] * (1.0 - nearT[i]);
    }
  }

  // Inner shading: just inside the rim, a wide band on the left, a deep ring.
  float up = clamp(-dir.y, 0.0, 1.0);
  float right = clamp(dir.x, 0.0, 1.0);
  float left = clamp(-dir.x, 0.0, 1.0);
  float down = clamp(dir.y, 0.0, 1.0);
  float inner = uInner * lit;
  float innerBand = smoothstep(bevel * -0.19, bevel * -0.024, dist);
  glass *= dim(1.0 - innerBand * (up + left * 0.6 + right * 0.3 + down * 0.15) * inner * 2.2);
  float deepBand = smoothstep(bevel * -0.73, bevel * -0.13, dist);
  glass *= dim(1.0 - deepBand * left * inner * 2.0);
  float hx = (dist + bevel * 0.45) / (bevel * 0.26);
  float ring = exp(-hx * hx);
  glass *= dim(1.0 - ring * (right * 0.9 + up * 0.5 + left * 0.4 + down * 0.3) * inner * 1.5);

  // Rim light + fresnel; leans a little towards the cursor when there is one.
  float fresnel = pow(clamp(1.0 - normal.z, 0.0, 1.0), 6.0);
  float rimW = max(uDevicePx * 1.1, scale) * uRimWidth;
  float rimLine = 1.0 - smoothstep(0.0, rimW * 1.6, abs(dist + rimW * 1.8));
  float fall = exp(-(ly / (30.0 * scale)) * (ly / (30.0 * scale)));
  float studio = right * right * fall * 0.9 + down * down * 0.2 + left * left * 0.55;
  float lightCos = dot(dir, lightDir);
  float facing = clamp(lightCos, 0.0, 1.0);
  float away = clamp(-lightCos, 0.0, 1.0);
  float aimed = facing * facing * 0.9 + away * away * 0.55;
  float lean = uLightMix * 0.4;
  float rimDir = mix(studio, aimed, lean);
  float front = mix(right, facing, lean);
  float back = mix(left, away, lean);
  // What this point of the glass mirrors. The bevel is a curved mirror: its very edge looks far
  // out, the way the rim faces there, and the look shortens with depth, down to nothing at the
  // band's inner end (uMirror.z). So a neighbour's picture is squeezed into the rim, deepest
  // where it is nearest and thinner as the rim turns away from it: a crescent on a round glass,
  // on a pill a band that tapers round the ends. Each point gathers a soft patch of the
  // surroundings (uSoft wide) at three places along its look, so the picture has no hard edge.
  // What the glass lies on is gathered the same way on the rim's inner side, as far in as the
  // look goes out (no further than the glass's shorter half): the mirror shows what differs from
  // that, so a picture the glass lies on is not taken for a neighbour. It counts once it differs
  // from the page's surface by more than a neighbour's colour can reach in through those soft
  // patches (uUnder: from where, and where in full): on a plain page it is the surface itself.
  float into = clamp(-dist / mirrorShape.x, 0.0, 1.0);
  float look = mirrorShape.y * (1.0 - into);
  vec2 rimAt = uCenter + local - dir * dist;
  vec2 across = vec2(-dir.y, dir.x) * mirrorShape.z * 0.7;
  bool mirrors = uMirror.x + uMirror.y > 0.0 && into < 1.0;
  float inside = min(uHalf.x, uHalf.y);
  vec3 seen = vec3(0.0);
  vec3 under = mirrors ? vec3(0.0) : uSurface;
  for (int i = 0; i < 3; i++) {
    float ahead = look * (0.4 + 0.3 * float(i));
    vec2 at = rimAt + dir * ahead;
    seen += (around(at, mirrorShape.z) * 0.4 + around(at + across, mirrorShape.z) * 0.3 + around(at - across, mirrorShape.z) * 0.3) * uSeen[i];
    if (mirrors) {
      vec2 below = rimAt - dir * min(ahead, inside);
      under += (around(below, mirrorShape.z) * 0.4 + around(below + across, mirrorShape.z) * 0.3 + around(below - across, mirrorShape.z) * 0.3) * uSeen[i];
    }
  }
  vec3 lies = abs(under - uSurface);
  under = mix(uSurface, under, smoothstep(uUnder.x, uUnder.y, max(max(lies.r, lies.g), lies.b)));
  // The light is white where it lands; the far side and the bottom are lit by what bounces back
  // from the surroundings, and take their colour (white from anything dark or grey).
  float seenMax = max(max(seen.r, seen.g), seen.b);
  vec3 bounce = mix(vec3(1.0), seen / max(seenMax, 1e-3), smoothstep(0.08, 0.5, seenMax) * uBounce.y);
  vec3 rimCol = mix(vec3(1.0), bounce, down * 0.6);
  rimCol = mix(rimCol, bounce * uBounce.x, back * 0.85);
  glass += rimCol * (rimLine * rimDir * uRim + fresnel * front * uFresnel * step(0.001, uRim)) * lit;

  // Reflection: the rim mirrors what differs from what the glass lies on (the page's surface, or
  // the picture under it). A neighbour of another colour shows on the rim that faces it; a darker
  // one dims it a little. What lies under the glass itself shows through it and is mirrored
  // nowhere: the tint covers the glass to its edge.
  // (uMirror: on the line, in the band inside it, that band's depth, the dimming. uSeen.w: the gain.)
  // much: how far what is seen differs from what is under; hue: that difference at full strength.
  vec3 differs = (seen - under) * uSeen.w;
  float much = max(max(abs(differs.r), abs(differs.g)), abs(differs.b));
  vec3 hue = differs / max(much, 1e-4);
  much = min(much, 1.0);
  // On the rim it is the rim light's own line, no thicker; the band begins inside that line.
  float band = pow(1.0 - into, uFall) * uMirror.y * smoothstep(0.0, rimW * 1.8, -dist);
  float mirror = min(lit * max(rimLine * uMirror.x, band), 1.0) * much * mirrorShare;
  // What it lacks of the colour under the glass is taken out of the glass; then the glass is
  // lifted towards the neighbour's colour: dark glass mirrors it on any page.
  glass *= 1.0 - max(-hue, 0.0) * mirror * uMirror.w;
  glass += max(clamp(under + hue, 0.0, 1.0) - glass, 0.0) * mirror;

  // Glow: light let in at one point, fading smoothly with distance. It brightens whatever glass
  // is near, evenly from the middle to the rim, a melted blob included (the halo is above),
  // unless the light is kept to the body (uGlowBlob: how much of it the blob takes).
  // Melted, the light of a press on a neighbour runs on into this side of the bridge.
  float glassL = max(dot(glass, vec3(0.2126, 0.7152, 0.0722)), 1e-4);
  float glowHere = glowAt * mix(uGlowBlob, 1.0, lit);
  if (uNearCount > 0.0) glowHere = glowHere * ownLight + glowNear;
  glass *= pow(glassL, 1.0 / (1.0 + glowHere)) / glassL;

  // Pointer light (LIGHT): white laid over the glass, strongest where the press landed and falling
  // off evenly to nothing at its radius. (uLight: its centre, its radius, how white.)
  float white = uLight.w > 0.0 ? uLight.w * max(1.0 - length(local - uLight.xy) / max(uLight.z, 1e-3), 0.0) : 0.0;
  if (uNearCount > 0.0) white = white * ownLight + lightNear;
  if (white > 0.0) glass = mix(glass, vec3(1.0), min(white, 1.0));

  // Caustic: warm light gathering inside the bottom edge.
  glass += vec3(1.0, 0.92, 0.86) * smoothstep(0.72, 0.98, depth) * down * uCaustic * lit;

  // Bordered body (outline buttons): a flat line just inside the edge.
  glass = mix(glass, lineColor, smoothstep(-lineWidth - aa, -lineWidth + aa, dist) * lineAlpha);
  // An outline on the very edge, over that line: what is left of the line shows just inside it.
  if (uOutlineWidth > 0.0) glass = mix(glass, uOutline.rgb, smoothstep(-uOutlineWidth - aa, -uOutlineWidth + aa, dist) * uOutline.a);
  // The light on a bezel's rim (Glisse's, as iOS draws it): a line brightest at the very edge
  // and gone 1.22px in, slightly bowed. A light from the upper left lights the left side and the
  // top, its echo the right side and the bottom; it fades out over the corners between and is a
  // little wider on the two it faces.
  if (uBezelShine > 0.0) {
    float toLight = abs(dir.x + dir.y);
    float along = max(-dist, 0.0) / (1.22 * uCssPx * sqrt(max(1.0, toLight)));
    if (along < 1.0) glass = mix(glass, vec3(1.0), uBezelShine * pow(min(1.0, toLight), 1.5) * (1.0 - pow(along, 1.5)));
  }
  // ...and the line of a blob with its own glass, in its own shade.
  glass = mix(glass, vec3(uBlobLine.w), smoothstep(-uBlobLine.x - aa, -uBlobLine.x + aa, dist) * uBlobLine.y * own);
  vec4 col = mix(outsideCol, vec4(clamp(glass, 0.0, 1.0), 1.0), mask * cover);
  // Front layer (selected labels) sits on the frosted pill and fades as the lens clears.
  vec4 fg = texture(uFront, gl_FragCoord.xy / uSize) * mask * cover * uFrost * step(0.5, uTextured);
  outColor = fg + col * (1.0 - fg.a);
}
`;function A(){let e=document.createElement(`canvas`),t=e.getContext(`webgl2`,{alpha:!0,premultipliedAlpha:!0,antialias:!1,depth:!1,stencil:!1});if(!t)return null;let n=(e,n)=>{let r=t.createShader(e);return r?(t.shaderSource(r,n),t.compileShader(r),r):null},r=n(t.VERTEX_SHADER,k),i=n(t.FRAGMENT_SHADER,le),u=t.createProgram();if(!r||!i||!u)return null;if(t.attachShader(u,r),t.attachShader(u,i),t.linkProgram(u),!t.getProgramParameter(u,t.LINK_STATUS)){for(let e of[r,i])t.getShaderParameter(e,t.COMPILE_STATUS);return null}t.useProgram(u),t.bindBuffer(t.ARRAY_BUFFER,t.createBuffer()),t.bufferData(t.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),t.STATIC_DRAW);let d=t.getAttribLocation(u,`a`);t.enableVertexAttribArray(d),t.vertexAttribPointer(d,2,t.FLOAT,!1,0,0);let p=()=>{let e=document.createElement(`canvas`);return{canvas:e,ctx:e.getContext(`2d`)}},_=e=>{t.texParameteri(t.TEXTURE_2D,t.TEXTURE_WRAP_S,t.CLAMP_TO_EDGE),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_WRAP_T,t.CLAMP_TO_EDGE),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MAG_FILTER,t.LINEAR),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MIN_FILTER,e?t.LINEAR_MIPMAP_LINEAR:t.LINEAR)},y=e=>{let n=t.createTexture();return t.bindTexture(t.TEXTURE_2D,n),t.texImage2D(t.TEXTURE_2D,0,t.RGBA,1,1,0,t.RGBA,t.UNSIGNED_BYTE,new Uint8Array(4)),_(e),e&&t.generateMipmap(t.TEXTURE_2D),n},b=p(),x=(e,n,r,i)=>e.tex&&e.w===n&&e.h===r?(t.bindTexture(t.TEXTURE_2D,e.tex),!1):(e.tex&&t.deleteTexture(e.tex),e.tex=t.createTexture(),t.bindTexture(t.TEXTURE_2D,e.tex),_(i),t.texStorage2D(t.TEXTURE_2D,i?Math.floor(Math.log2(Math.max(n,r)))+1:1,t.RGBA8,n,r),e.w=n,e.h=r,!0),S=(e,n,r,i)=>{let a=n.width,o=n.height;if(x(e,a,o,r)&&(i=null),i&&b.ctx){let e=Math.min(a,Math.max(b.canvas.width,i.w)),r=Math.min(o,Math.max(b.canvas.height,i.h));(b.canvas.width!==e||b.canvas.height!==r)&&(b.canvas.width=e,b.canvas.height=r),i={x:Math.min(i.x,a-e),y:Math.min(i.y,o-r),w:e,h:r};let s=b.ctx;s.globalCompositeOperation=`copy`,s.imageSmoothingEnabled=!1,s.drawImage(n,i.x,i.y,i.w,i.h,0,0,i.w,i.h),t.texSubImage2D(t.TEXTURE_2D,0,i.x,o-i.y-i.h,t.RGBA,t.UNSIGNED_BYTE,b.canvas)}else i=null,t.texSubImage2D(t.TEXTURE_2D,0,0,0,t.RGBA,t.UNSIGNED_BYTE,n);return r&&t.generateMipmap(t.TEXTURE_2D),i??null},C=p(),ee=p();if(!C.ctx||!ee.ctx)return null;let T=new Map,te=0,ne=(e,t)=>{let n=p();return n.canvas.width=e,n.canvas.height=t,n},re=(e,t,n,r)=>{let i=`${e}x${t}|${n}x${r}`,a=T.get(i);if(!a){if(T.size>=12){let e=``,t=1/0;for(let[n,r]of T)r.used<t&&([e,t]=[n,r.used]);let n=T.get(e);for(let e of n?[n.back,n.front]:[])e&&(e.canvas.width=e.canvas.height=0);T.delete(e)}T.set(i,a={back:ne(e,t),front:null,used:0})}return n&&!a.front&&(a.front=ne(n,r)),a.used=++te,a},ie={most:2},ae=(e,t)=>{let n=e.refraction;if(!n||e.blob?.material||D(n.blurMix??1)<1)return 0;let r=Math.max(0,n.blur??0)*Math.min(1,Math.max(.05,e.tune?.frostEdge??1))*t;return r>0?D(Math.floor(Math.log2(r*.8)-.5),0,ie.most):0},oe=new Map,A=p();if(!A.ctx)return null;let ue=[],de=new Map,fe=.5,pe=new Set,M=.25,me=document.createElement(`canvas`),N=me.getContext(`2d`,{willReadFrequently:!0}),he=e=>{if(!N)return null;let t=Math.max(1,Math.round(e.width*M)),n=Math.max(1,Math.round(e.height*M));return(me.width<t||me.height<n)&&(me.width=Math.max(me.width,t),me.height=Math.max(me.height,n)),N.globalCompositeOperation=`copy`,N.imageSmoothingQuality=`high`,N.drawImage(e,0,0,e.width,e.height,0,0,t,n),N.getImageData(0,0,t,n).data},ge=(e,t)=>{if(e.length!==t.length)return!0;for(let n=0;n<e.length;n++)if(Math.abs(e[n]-t[n])>2)return!0;return!1},P,F=()=>{if(P!==void 0)return P;P=null;let e=n(t.FRAGMENT_SHADER,ce),i=t.createProgram(),a=t.createFramebuffer();return!e||!i||!a||(t.attachShader(i,r),t.attachShader(i,e),t.bindAttribLocation(i,d,`a`),t.linkProgram(i),!t.getProgramParameter(i,t.LINK_STATUS))?null:(t.useProgram(i),t.uniform1i(t.getUniformLocation(i,`uWas`),4),t.uniform1i(t.getUniformLocation(i,`uNext`),5),t.useProgram(u),P={program:i,at:t.getUniformLocation(i,`uMix`),fbo:a,sure:!1})},_e=e=>{[e.pic,e.next]=[e.next,e.pic],e.since=0},ve=(e,n,r,i)=>{let a=F();if(!a)return _e(e);if(t.activeTexture(t.TEXTURE4),t.bindTexture(t.TEXTURE_2D,e.was.tex),t.activeTexture(t.TEXTURE5),t.bindTexture(t.TEXTURE_2D,e.next.tex),t.activeTexture(t.TEXTURE2),x(e.pic,e.w,e.h,!0),t.bindFramebuffer(t.FRAMEBUFFER,a.fbo),t.framebufferTexture2D(t.FRAMEBUFFER,t.COLOR_ATTACHMENT0,t.TEXTURE_2D,e.pic.tex,0),!a.sure&&(a.sure=!0,t.checkFramebufferStatus(t.FRAMEBUFFER)!==t.FRAMEBUFFER_COMPLETE))return t.bindFramebuffer(t.FRAMEBUFFER,null),P=null,_e(e);t.viewport(0,0,e.w,e.h),t.useProgram(a.program),t.uniform4f(a.at,e.dx,e.dy,n,0),t.drawArrays(t.TRIANGLES,0,3),t.bindFramebuffer(t.FRAMEBUFFER,null),t.useProgram(u),t.viewport(0,0,r,i),t.generateMipmap(t.TEXTURE_2D)},ye=!1,be=!1,xe={back:y(!0),front:y(!1)};t.activeTexture(t.TEXTURE3),t.bindTexture(t.TEXTURE_2D,xe.front),t.activeTexture(t.TEXTURE0);let I={reach:48,after:600};t.pixelStorei(t.UNPACK_FLIP_Y_WEBGL,!0),t.pixelStorei(t.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!0),t.uniform1i(t.getUniformLocation(u,`uBack`),0),t.uniform1i(t.getUniformLocation(u,`uFront`),1),t.uniform1i(t.getUniformLocation(u,`uAround`),2);let Se={area:15e4,sigma:5,texel:2.5,most:3};t.uniform1i(t.getUniformLocation(u,`uFrostPic`),3);let Ce=t.getUniformLocation(u,`uFrostPass`),we=0,L={tex:null,fbo:null,w:0,h:0,broken:!1},Te=(e,n)=>{if(L.broken)return!1;if(L.tex&&L.w>=e&&L.h>=n)return!0;let r=Math.max(L.w,e),i=Math.max(L.h,n);return L.tex&&t.deleteTexture(L.tex),L.tex=t.createTexture(),t.activeTexture(t.TEXTURE3),t.bindTexture(t.TEXTURE_2D,L.tex),_(!1),t.texStorage2D(t.TEXTURE_2D,1,t.RGBA8,r,i),L.fbo??=t.createFramebuffer(),t.bindFramebuffer(t.FRAMEBUFFER,L.fbo),t.framebufferTexture2D(t.FRAMEBUFFER,t.COLOR_ATTACHMENT0,t.TEXTURE_2D,L.tex,0),L.broken=t.checkFramebufferStatus(t.FRAMEBUFFER)!==t.FRAMEBUFFER_COMPLETE,t.bindFramebuffer(t.FRAMEBUFFER,null),L.w=r,L.h=i,!L.broken},Ee=new Map,De=e=>(Ee.has(e)||Ee.set(e,t.getUniformLocation(u,e)),Ee.get(e)??null),Oe=[],R=[],z=[],B=(e,t,n,r,i)=>{R.push(e),z.push(n===void 0?1:r===void 0?2:i===void 0?3:4),Oe.push(t,n??0,r??0,i??0)},ke=new Map,V=()=>{for(let e=0;e<R.length;e++){let n=e*4,r=Oe[n],i=Oe[n+1],a=Oe[n+2],o=Oe[n+3],s=ke.get(R[e]);if(s&&s[0]===r&&s[1]===i&&s[2]===a&&s[3]===o)continue;s?[s[0],s[1],s[2],s[3]]=[r,i,a,o]:ke.set(R[e],s=[r,i,a,o]);let c=De(R[e]);z[e]===1?t.uniform1f(c,r):z[e]===2?t.uniform2f(c,r,i):z[e]===3?t.uniform3f(c,r,i,a):t.uniform4f(c,r,i,a,o)}},Ae=new WeakMap,je=new Set,H=window.matchMedia(`(prefers-reduced-motion: reduce)`),Me=!1,Ne=document.createElement(`canvas`);Ne.width=Ne.height=1;let Pe=Ne.getContext(`2d`,{willReadFrequently:!0}),U=/^(?:#[0-9a-f]{3,8}|(?:rgba?|hsla?|hwb|lab|lch|oklab|oklch|color)\([^()]*\)|black|white|transparent)$/i,Fe=new Map,Ie=e=>{if(!Pe)return[1,1,1,1];let t=U.test(e)&&!/currentcolor/i.test(e),n=t?Fe.get(e):void 0;if(n)return[n[0],n[1],n[2],n[3]];let r=document.createElement(`span`);r.style.color=e,document.body.appendChild(r);let i=getComputedStyle(r).color;r.remove(),Pe.clearRect(0,0,1,1),Pe.fillStyle=i,Pe.fillRect(0,0,1,1);let[a,o,s,c]=Pe.getImageData(0,0,1,1).data;return t&&(Fe.size>400&&Fe.clear(),Fe.set(e,[a/255,o/255,s/255,c/255])),[a/255,o/255,s/255,c/255]},W={x:0,y:0,active:!1,moved:!1,mix:0},G={x:0,y:0,over:null,id:-1},Le=new Map,Re=!1,ze=e=>e.canvas.parentElement,Be=e=>!!e.blob&&Math.abs(G.x-(e.sx-e.bodyX+e.blob.x))<=e.blob.hx&&Math.abs(G.y-(e.sy+e.blob.y))<=e.blob.hy,K=(e,t)=>{if((Math.abs(G.x-t.sx)>t.hx||Math.abs(G.y-t.sy)>t.hy)&&!Be(t))return!1;if(t.free)return!0;let n=ze(e);return!!n&&G.over instanceof Node&&n.contains(G.over)&&!n.matches(`:disabled, [data-disabled], [aria-disabled="true"]`)},Ve=e=>{let t=ze(e);for(let[n,r]of Le){let i=ze(n);if(n!==e&&!r.free&&n.visible&&t&&i&&i!==t&&t.contains(i)&&K(n,r))return!1}return!0},q=(e,t,n)=>{let r=Le.get(e);if(!r)return!1;let i=r.press||r.key,o=f.on&&i?f.press:0;if(n){let e=r.glow.x!==o;return r.glow.x=o,r.glow.v=0,e}return a(r.glow,o,i?{omega:2*Math.PI/Math.max(f.rise,.01),zeta:D(1-f.riseBounce,.05,1)}:{omega:2*Math.PI/Math.max(f.fade,.01),zeta:1},t)},He=`:is([role=option],[role=menuitem],[data-glass-item],[data-glass-pick])`,Ue=new Map,J=(e,t=!1)=>{if(t)return{...J(e),...l};if(e<=0)return o;if(e>=1)return c;let n={...o};for(let t of Object.keys(n))n[t]=E(o[t],c[t],e);return n},Y=(e,t,n,r,i,a=!1,o=!1)=>{let s=ze(e);if(!s)return null;let c=Ue.get(e);c||Ue.set(e,c={glow:{x:0,v:0},spread:{x:0,v:0},x:0,y:0,hold:0,level:0,small:0,height:0,by:-1,key:!1,choice:!1,halo:!1,brief:!1});let l=s.getBoundingClientRect();c.glow.x<.08&&(c.spread.x=c.spread.v=0),c.x=t===void 0?0:D(t-(l.left+l.width/2),-l.width/2,l.width/2),c.y=n===void 0?0:D(n-(l.top+l.height/2),-l.height/2,l.height/2),c.choice=!!r,c.halo=a,c.brief=o,c.height=(r??i??s).offsetHeight,c.small=r?0:1-O(2,2.4,(i??s).offsetWidth/Math.max(c.height,1));let u=J(c.small,c.brief);return c.level=Math.min(Math.max(c.glow.x,0)+(r?u.select:1),u.stack),c.hold=u.hold,$(),c},We=(e,t,n)=>{let r=Ue.get(e);if(!r)return!1;if(n){let e=r.glow.x!==0;return r.glow.x=r.glow.v=r.spread.x=r.spread.v=r.hold=0,e}let i=r.by!==-1||r.key||r.hold>0,o=r.hold>0;r.hold=Math.max(0,r.hold-t);let s=J(r.small,r.brief),c=a(r.glow,i?r.level:0,{omega:i?s.riseSpeed:s.fadeSpeed,zeta:1},t),l=a(r.spread,i||r.glow.x>.004?1:0,{omega:s.spreadSpeed,zeta:1},t);return o||c||l&&r.glow.x>.004},Ge=e=>{let t=Ue.get(e);if(!t||t.glow.x<=.004)return;let n=J(t.small,t.brief),r=Math.max(.5,e.grow??1),i=D(t.spread.x),a=t.choice?n.selectReach+n.selectSpread*i:n.reach+n.spread*i;return{x:t.x/r,y:t.y/r,r:t.height*a,amount:Math.max(0,t.glow.x)*n.amount,blob:1,halo:t.halo?{around:`body`,amount:n.halo}:void 0}},Ke=new Map,X=e=>{let t=Ke.get(e);return t||Ke.set(e,t={x:{x:0,v:0},y:{x:0,v:0},by:null,driftX:0,driftY:0,own:null,moved:``,scaled:``}),t},qe=(e,t)=>{let n=e.getBoundingClientRect();return{x:n.left+n.width/2-t.x.x,y:n.top+n.height/2-t.y.x}},Je=(e,t)=>{t.by=null,e.held=!1},Ye=(e,t,n)=>{let r=Ke.get(e);if(!r&&e.grow===void 0)return!1;let i=ze(e);if(!i)return!1;let o=r??X(e);o.by&&(e.pull!==!0||!m.on)&&Je(e,o);let s=1,c=1,l=!1;if(n)o.x.x=o.x.v=o.y.x=o.y.v=o.driftX=o.driftY=0;else if(o.by||o.x.x!==0||o.y.x!==0||o.x.v!==0||o.y.v!==0||o.driftX!==0||o.driftY!==0){let e=Math.max(i.offsetWidth,1),n=Math.max(i.offsetHeight,1),r=Math.max(e,n),u=r<=m.smallUntil,d=0,f=0,p=o.by;if(p){let a=qe(i,o),s=u?p.nowX-p.x-(a.x-p.cx):p.nowX-D(p.nowX,a.x-e/2,a.x+e/2),c=u?p.nowY-p.y-(a.y-p.cy):p.nowY-D(p.nowY,a.y-n/2,a.y+n/2),l=u?m.smallReach+m.smallReachPerPx*r:Math.min(m.reachMax,m.reach+m.reachPerPx*r);d=w(s,l,m.resistance),f=w(c,l,m.resistance),t>0&&(o.driftX+=((a.x-p.lastX)/t-o.driftX)*Math.min(1,t*m.driftIn),o.driftY+=((a.y-p.lastY)/t-o.driftY)*Math.min(1,t*m.driftIn)),p.lastX=a.x,p.lastY=a.y}else o.driftX=Math.abs(o.driftX)<1?0:o.driftX*Math.exp(-t*m.driftOut),o.driftY=Math.abs(o.driftY)<1?0:o.driftY*Math.exp(-t*m.driftOut);let h=p?{omega:2*Math.PI/(m.follow+m.followPerPx*p.size),zeta:1}:{omega:2*Math.PI/m.release,zeta:1-m.releaseBounce},g=a(o.x,d,h,t),_=a(o.y,f,h,t),v=u?m.smallStretchMax:m.stretchMax,y=(e,t,n)=>Math.min(v,m.stretch*Math.abs(e.x)/t+m.stretchPerSpeed*Math.abs(e.v)+m.stretchPerDrift*Math.abs(n)),b=y(o.x,e,o.driftX),x=y(o.y,n,o.driftY);s=(1+b)/Math.sqrt(1+x),c=(1+x)/Math.sqrt(1+b),l=!!p||g||_||o.driftX!==0||o.driftY!==0}let u=Math.abs(o.x.x)>.01||Math.abs(o.y.x)>.01,d=`${o.x.x.toFixed(3)}px`,f=`${o.y.x.toFixed(3)}px`,p=u?o.own?`calc(${o.own[0]} + ${d}) calc(${o.own[1]??`0px`} + ${f})`:`${d} ${f}`:``,h=e.grow??1,g=Math.abs(s-1)<1e-4&&Math.abs(c-1)<1e-4,_=g?h===1?``:h.toFixed(4):`${(h*s).toFixed(5)} ${(h*c).toFixed(5)}`;(p!==o.moved||_!==o.scaled)&&(l=!0),p!==o.moved&&(i.style.translate=o.moved=p),_!==o.scaled&&(i.style.scale=o.scaled=_);let v=e.pulled??={x:0,y:0,sx:1,sy:1};return v.x=u?o.x.x:0,v.y=u?o.y.x:0,v.sx=g?1:s,v.sy=g?1:c,l},Xe=e=>{let t=W.x-e.screenX,n=W.y-e.screenY,r=Math.hypot(t,n),i=e.cursorLight?W.mix:0;return{aim:i>0&&r>.5?Math.round(360/Math.PI*Math.atan2(n,t))*Math.PI/360:-Math.PI/2,mix:i}},Ze=(e,t)=>{let n=f.on&&t.pointerLight!==!1?D(e.glow.x):0;if(n<=0)return null;let r=.2126*t.surface[0]+.7152*t.surface[1]+.0722*t.surface[2],i=e.onBlob&&e.blob?Math.max(e.blob.hx,e.blob.hy):Math.max(t.hx,t.hy),a=D(f.size*2*i,f.sizeMin,Math.max(f.sizeMin,f.sizeMax));return[e.x,e.y,a,n*D(E(f.strengthDark,f.strength,O(.25,.6,r)))]},Qe=Array.from({length:4},(e,t)=>[`uNear`,`uNearShape`,`uNearTint`,`uNearLine`,`uNearLook`,`uNearShade`,`uNearMirror`,`uNearGlow`,`uNearLight`].map(e=>`${e}[${t}]`)),$e=Array.from({length:4},(e,t)=>`uNearPair[${t}]`),et=Qe[0].length*4+2,tt=e=>e.refraction?e.strength*Math.max(0,e.tune?.mirror??1)*D((1-e.refraction.frost)/.4):0,nt=e=>{let t=e.reflection?D(e.reflection.height*s.reach,s.reachMin,Math.max(s.reachMin,s.reachMax)):0;return{deep:Math.max(.01,s.depth)*Math.max(1,Math.min(e.hx,e.hy,t||1/0)),reach:tt(e)>0&&e.reflection?t:0,soft:Math.max(0,s.soft)*t}},rt=new Map,Z=new Set,it=!1,Q=(e,t)=>{let n=ze(e);if(!n||!t||t.width<2||t.height<2)return null;let r=t.scale&&t.scale>0?t.scale:1,i=Math.max(0,Math.min(t.radius,t.hx-.5,t.hy-.5)),a=t.refraction?(t.band??0)*t.unit:0;return{v:e,m:t,host:n,g:r,sx:t.screenX,sy:t.screenY,x:t.screenX+t.bodyX*r,y:t.screenY,hx:Math.max(t.hx,.5*t.unit)*r,hy:Math.max(t.hy,.5*t.unit)*r,r:i*r,fr:Math.min(Math.max(i,a),Math.max(0,Math.min(t.hx,t.hy)-.5))*r,rest:120*t.unit*r,du:t.unit*r}},at=e=>Number.parseInt(getComputedStyle(e).zIndex)||0,ot=(e,t,n,r,i)=>{let a=1/e.du,o=t.m,s=o.refraction,c=o.border?Math.max(0,o.borderWidth??1):0,l=o.border??o.color;i.push((t.x-e.sx)*a,(t.y-e.sy)*a,t.hx*a,t.hy*a),i.push(t.r*a,t.fr*a,Math.max(n*a,.001),Math.max(o.bevel,2)*t.du*a),i.push(o.color[0],o.color[1],o.color[2],s?D(s.frost):0),i.push(l[0],l[1],l[2],c>0?D(o.borderAlpha??1):0),i.push((s?.refract??0)*t.du*a,+!!s,c*t.g*a,Xe(o).aim),i.push(o.shadow*o.strength,o.shadowSoftness*t.du*a,o.shadowOffset*t.du*a,t.du*a);let u=nt(o),d=tt(e.m);i.push(u.deep*t.g*a,u.reach*t.g*a,u.soft*t.g*a,d>0?tt(o)/d:0);let f=o.glow??Ge(t.v);f?i.push((t.sx+f.x*t.g-e.sx)*a,(t.sy+f.y*t.g-e.sy)*a,f.r*t.g*a,Math.max(0,f.amount)):i.push(0,0,1,0);let p=Le.get(t.v),m=p?Ze(p,o):null;m?i.push((t.sx+m[0]*t.g-e.sx)*a,(t.sy+m[1]*t.g-e.sy)*a,m[2]*t.g*a,m[3]):i.push(0,0,1,0);let[h,g]=[at(e.host),at(t.host)];i.push((h===g?e.host.compareDocumentPosition(t.host)&Node.DOCUMENT_POSITION_FOLLOWING:g>h)?1:0,r)},st=e=>{let t=[],n=new Set;for(let r of je){if(r.button!==!0||!r.visible)continue;n.add(r);let i=e.get(r);i===void 0&&e.set(r,i=r.lens(!1));let a=Q(r,i);a&&t.push(a)}Z=n;let r=new Set,i=new Set,a=new Set;for(let e of t){let n=[];for(let r of t){if(r===e||e.host.contains(r.host)||r.host.contains(e.host))continue;let t=g(Math.min(e.rest,r.rest));if(t<=0)continue;let i=Math.max(Math.abs(r.x-e.x)-e.hx-r.hx,Math.abs(r.y-e.y)-e.hy-r.hy),a=t*(1-O(.5,1,i/t));a>.05&&n.push({b:r,gap:i,k:a,join:(1-O(t/4,t/2,i))*D(h.light)})}n.sort((e,t)=>e.gap-t.gap);let o=[],s=[];for(let{b:t,k:r,join:i}of n.slice(0,4))ot(e,t,r,i,o),s.push(t.host);let c=rt.get(e.v);((c?.length??0)!==o.length||o.some((e,t)=>e!==c[t]))&&r.add(e.v),o.length?(rt.set(e.v,o),a.add(e.v)):rt.delete(e.v);let l=e.v.near??[];(l.length!==s.length||s.some(e=>!l.includes(e)))&&(e.v.near=s.length?s:void 0,i.add(e.v))}for(let e of[...rt.keys()])a.has(e)||(rt.delete(e),r.add(e));return{changed:r,regrouped:i}},ct={grain:32,most:.85},lt=(e,t,n,r,i,a)=>{let o=t.refraction;if(!o?.part||a||(o.blur??0)>0||(o.radial??0)>0||o.bezel&&o.bezel.depth>0||o.magnify<=-1||t.blob||t.droplet&&t.droplet.r>0||t.droplets?.length||e.button===!0&&h.on&&rt.get(e)?.length)return null;let s=t.unit,c=o.magnify>=0?1:1/(1+o.magnify),l=Math.max(t.hx,s/2)+2,u=Math.max(t.hy,s/2)+2,d=Math.abs(o.refract)*(1+.35*Math.abs(o.dispersion))*s,f=Math.max(o.blurCenter,o.blurEdge)+Math.log2(Math.max(s*n/2.27,.001)),p=2**(Math.ceil(Math.max(f,0))+2)+4,m=(e,t,r)=>{let i=Math.max(0,Math.floor(D(e*n,0,r)-p)),a=Math.min(r,Math.ceil(D(t*n,0,r)+p)),o=Math.min(r,Math.ceil((a-i)/ct.grain)*ct.grain);return[Math.max(0,Math.min(i,r-o)),o]},[g,_]=m(t.cx+Math.min(0,c*(t.bodyX-l))-d,t.cx+Math.max(0,c*(t.bodyX+l))+d,r),[v,y]=m(t.cy-c*u-d,t.cy+c*u+d,i);return _*y<ct.most*r*i?{x:g,y:v,w:_,h:y}:null},ut=(e,t)=>!e||!!t&&e.x<=t.x&&e.y<=t.y&&e.x+e.w>=t.x+t.w&&e.y+e.h>=t.y+t.h,dt={pad:3,most:.85},ft=(e,t,n,r,i,a)=>{if(i||a||e.blob||e.droplet&&e.droplet.r>0||e.droplets?.length)return null;let o=e.unit,s=Math.max(e.hx/o,.5),c=Math.max(e.hy/o,.5),l=s,u=c,d=c;if(e.shadow*e.strength>0){let t=e.shadowSoftness,n=e.shadowOffset;if(!(t>0)||!Number.isFinite(n))return null;l=s+1.5*t,u=c+Math.max(0,t-n,1.5*t-1.6*n),d=c+Math.max(0,t+n,1.5*t+1.6*n)}let f=o*t,p=(e.cx+e.bodyX)/o,m=e.cy/o,h=Math.max(0,Math.floor((p-l)*f)-dt.pad),g=Math.min(n,Math.ceil((p+l)*f)+dt.pad),_=Math.max(0,Math.floor((m-u)*f)-dt.pad),v=Math.min(r,Math.ceil((m+d)*f)+dt.pad);return g>h&&v>_&&(g-h)*(v-_)<dt.most*n*r?{x:h,y:_,w:g-h,h:v-_}:null},pt=(n,r,i,a,o=!1,c=!1)=>{let l=a===void 0?n.lens(r):a,u=Ae.get(n);if(u||Ae.set(n,u={sent:[],box:``}),!l||l.width<2||l.height<2){n.ctx.clearRect(0,0,n.canvas.width,n.canvas.height),u.sent.length=0;return}let d=`${l.left}|${l.top}|${l.width}|${l.height}`;if(d!==u.box){u.box=d;let e=n.canvas.style;e.left=`${l.left}px`,e.top=`${l.top}px`,e.width=`${l.width}px`,e.height=`${l.height}px`}let p=Math.min(window.devicePixelRatio||1,2),m=Math.max(2,Math.round(l.width*p)),g=Math.max(2,Math.round(l.height*p));(n.canvas.width!==m||n.canvas.height!==g)&&(n.canvas.width=m,n.canvas.height=g,u.sent.length=0);let _=l.unit,v=l.refraction,y=!0,b,x,C=!!v&&v.paint.length>1,w=ae(l,p),T=v?.part?lt(n,l,p,m,g,w):null;if(v){b=oe.get(n),b||oe.set(n,b={back:{tex:null,w:0,h:0},front:{tex:null,w:0,h:0},w:0,h:0,skip:0,at:0,held:null,near:-1/0});let e=performance.now(),t=b.w===m&&b.h===g&&b.skip===w,r=ut(b.held,T);W.active&&Math.abs(W.x-l.screenX)<=l.width/2+I.reach&&Math.abs(W.y-l.screenY)<=l.height/2+I.reach&&(b.near=e);let a=c&&e-b.near>I.after;if(y=!i&&t&&r&&(o||a||e-b.at<120),!y){let n=w?Math.max(2,Math.ceil(m/2**w)):m,i=w?Math.max(2,Math.ceil(g/2**w)):g,a=re(n,i,C?m:0,C?g:0);a.back.ctx.setTransform(1,0,0,1,0,0),a.back.ctx.clearRect(0,0,n,i),w?a.back.ctx.setTransform(n/l.width,0,0,i/l.height,0,0):a.back.ctx.setTransform(p,0,0,p,0,0),C&&a.front&&(a.front.ctx.setTransform(1,0,0,1,0,0),a.front.ctx.clearRect(0,0,m,g),a.front.ctx.setTransform(p,0,0,p,0,0)),y=v.paint(a.back.ctx,(a.front??ee).ctx)===!1&&t&&r,y||(x=a,b.w=m,b.h=g,b.skip=w,b.at=e)}}Oe.length=R.length=z.length=0;let te=v?D((1-v.frost)/.4):0,ne=l.strength*Math.max(0,l.tune?.mirror??1)*te,E=ne>.001?l.reflection:void 0;if(r&&l.reflection&&!E){let e=de.get(n);e&&(e.due=!0)}let O,ie=!1,k,ce=-1;if(E){let e=de.get(n);e||(s.fade>0&&F(),de.set(n,e={pic:{tex:null,w:0,h:0},was:{tex:null,w:0,h:0},next:{tex:null,w:0,h:0},since:0,over:0,even:!1,dx:0,dy:0,glance:null,w:0,h:0,at:0,left:0,top:0,reach:0,due:!0,timer:0,busy:!1})),k=e;let t=e,a=D(E.height*s.reach,s.reachMin,Math.max(s.reachMin,s.reachMax)),o=Math.max(2,Math.ceil((l.width+2*a)*fe)),c=Math.max(2,Math.ceil((l.height+2*a)*fe)),u=performance.now();if((r||E.live&&i||e.w!==o||e.h!==c||e.reach!==a)&&(e.due=!0),!(e.due&&e.w&&n.around===`moving`&&!E.live)){if(e.due&&e.w&&ye&&!E.live&&u-e.at<2e3)e.busy=!0;else if(e.due&&e.w&&u-e.at<400)e.timer||(e.timer=window.setTimeout(()=>{t.timer=0,de.get(n)===t&&(n.repaint=!0,$())},400-(u-e.at)));else if(e.due){e.due=!1,(A.canvas.width!==o||A.canvas.height!==c)&&(A.canvas.width=o,A.canvas.height=c);let t=A.ctx;t.setTransform(1,0,0,1,0,0),t.clearRect(0,0,o,c),t.setTransform(fe,0,0,fe,a*fe,a*fe),E.paint(t,a),O=e,e.since&&u-e.since>=e.over&&_e(e);let n=Math.max(0,E.live?Math.min(s.fade,400):s.fade),r=e.pic.tex!==null&&e.w===o&&e.h===c&&e.reach===a,i=n>0?he(A.canvas):null;r&&i&&e.glance&&ge(i,e.glance)&&F()?(ie=!0,e.since=u,e.over=n,e.even=!!E.live,e.dx=(l.left-e.left)*fe/o,e.dy=-(l.top-e.top)*fe/c):r||(e.since=0),e.glance=i,e.w=o,e.h=c,e.at=u,e.left=l.left,e.top=l.top,e.reach=a,ue.push(e),y=!1}}if(e.since){y=!1;let t=(u-e.since)/e.over;ce=t>=1?1:e.even?t:.5-.5*Math.cos(Math.PI*t),t<1&&pe.add(n)}B(`uAroundBox`,(e.left-l.left-e.reach)/_,(e.top-l.top-e.reach)/_,e.w/fe/_,e.h/fe/_),B(`uAroundScale`,fe*_),B(`uReach`,a/_)}else B(`uAroundBox`,0,0,1,1),B(`uAroundScale`,1),B(`uReach`,0);B(`uTextured`,+!!v),B(`uRefract`,v?.refract??0),B(`uMag`,v?.magnify??0),B(`uDisp`,v?.dispersion??0),B(`uBlurCenter`,v?.blurCenter??0),B(`uBlurEdge`,v?.blurEdge??0),B(`uBlurShift`,Math.log2(Math.max(_*p/2.27,.001))),B(`uFrost`,v?.frost??0),B(`uBackSkip`,w),B(`uFrostBlur`,Math.max(0,v?.blur??0)/_),B(`uFrostMix`,D(v?.blurMix??1));let le=Math.max(0,v?.radial??0);B(`uRadial`,le*window.innerWidth/_,le*window.innerHeight/_);let j=v?.bezel&&v.bezel.depth>0?v.bezel:void 0;B(`uBezel`,j?j.depth/_:0,j?j.bend/_:0,j?D(j.zoom??1,.25,8):1,j?Math.max(0,j.split??0):0),B(`uBezelShine`,j?D(j.shine??0):0),B(`uCssPx`,1/_),B(`uSize`,m,g),B(`uRoom`,Math.max(0,l.room?.x??0)*p,Math.max(0,l.room?.top??0)*p),B(`uUnit`,_*p),B(`uDevicePx`,1/(_*p)),B(`uCenter`,l.cx/_,l.cy/_),B(`uHalf`,Math.max(l.hx/_,.5),Math.max(l.hy/_,.5));let M=Math.max(0,Math.min(l.radius,l.hx-.5,l.hy-.5)/_);B(`uRadius`,M);let me=v?j?j.depth/_:l.band??0:0;B(`uBand`,me);let N=e=>Math.min(Math.max(e,me),Math.max(0,(Math.min(l.hx,l.hy)-.5)/_));B(`uFieldRadius`,N(M));let[P,be,Ee,De]=l.corners?l.corners.map(e=>Math.max(0,Math.min(e,l.hx-.5,l.hy-.5)/_)):[M,M,M,M];B(`uCorners`,P,be,Ee,De),B(`uFieldCorners`,N(P),N(be),N(Ee),N(De)),B(`uBodyX`,l.bodyX/_),B(`uDrop`,(l.droplet?.x??0)/_,(l.droplet?.r??0)/_,(l.droplet?.k??0)/_);let ke=l.droplets,je=ke?Math.min(se.length,ke.length):0;B(`uDropCount`,je);for(let e=0;e<je;e++)B(se[e],ke[e].x/_,ke[e].y/_,ke[e].r/_,ke[e].k/_);let H=l.blob;B(`uBlob`,(H?.x??0)/_,(H?.y??0)/_,(H?.hx??0)/_,(H?.hy??0)/_),B(`uBlobShape`,(H?.r??0)/_,(H?.k??0)/_),B(`uBlobNeck`,(H?.neck?.x??0)/_,(H?.neck?.w??0)/_),B(`uBlobFade`,H?.fade?.amount??0,H?.fade?.reach??.5);let Me=H?.material;B(`uBlobMat`,D(Me?.frost??0),Math.max(0,Me?.blur??0)/_,Math.max(.05,Me?.bendCurve??1.6),.35*Math.max(.05,Me?.bendDepth??1)),B(`uBlobLine`,Math.max(0,Me?.borderWidth??0)/_,D(Me?.borderAlpha??0),+!!Me,D(Me?.borderShade??1));let Ne=Me?.color??l.color;B(`uBlobLook`,Ne[0],Ne[1],Ne[2],Math.max(0,Me?.saturation??l.tune?.saturation??1)),B(`uBevel`,Math.max(l.bevel,2));let Pe=l.tune??{};B(`uRim`,.55*l.strength*(Pe.rim??1)),B(`uCaustic`,.08*l.strength*(Pe.caustic??1)),B(`uInner`,.1*l.strength*(Pe.inner??1)),B(`uTopRefl`,.3*l.strength*(Pe.reflection??1)),B(`uTopBase`,.02*l.strength*(Pe.reflection??1)),B(`uRimWidth`,Math.max(.05,Pe.rimWidth??1)),B(`uFresnel`,.02*(Pe.fresnel??1));let U=l.reflection?D(l.reflection.height*s.reach,s.reachMin,Math.max(s.reachMin,s.reachMax)):0,Fe=Math.max(.01,s.depth)*Math.max(1,Math.min(l.hx,l.hy,U||1/0))/_;B(`uMirror`,D(s.line)*ne,s.band*ne,Fe,D(s.dim)),B(`uSoft`,Math.max(0,s.soft)*U/_);let Ie=Math.max(s.near+s.mid+s.far,.001);B(`uSeen`,s.near/Ie,s.mid/Ie,s.far/Ie,Math.max(0,s.gain)),B(`uBounce`,Math.max(0,s.bounce),D(s.tint)*te),B(`uFall`,Math.max(.05,s.fall)),B(`uUnder`,Math.max(0,s.under),Math.max(s.under+.001,s.underFull)),B(`uBendCurve`,Math.max(.05,Pe.bendCurve??1.6)),B(`uEdgeBand`,.35*Math.max(.05,Pe.bendDepth??1)),B(`uSaturation`,Math.max(0,Pe.saturation??1)),B(`uFrostEdge`,Math.max(.05,Pe.frostEdge??1)),B(`uShadow`,l.shadow*l.strength),B(`uShadowSoft`,l.shadowSoftness),B(`uShadowOffset`,l.shadowOffset),B(`uShadowFlush`,+!!l.shadowFlush),B(`uSurface`,...l.surface),B(`uColor`,...l.color),B(`uEdgeClear`,l.edgeClear),B(`uBorder`,...l.border??l.color);let q=l.outline&&l.outline.alpha>0?Math.max(0,l.outline.width):0;B(`uBorderWidth`,l.border?(Math.max(0,l.borderWidth??1)+q)/_:0),B(`uOutline`,...l.outline?.color??l.color,q?D(l.outline.alpha):0),B(`uOutlineWidth`,q/_),B(`uBorderAlpha`,D(l.borderAlpha??1));let{aim:He,mix:Ue}=Xe(l);B(`uLightDir`,Math.cos(He),Math.sin(He)),B(`uLightMix`,Ue);let J=l.glow??Ge(n);B(`uGlow`,(J?.x??0)/_,(J?.y??0)/_,(J?.r??0)/_,Math.max(0,J?.amount??0)),B(`uGlowHalo`,J?.halo?J.halo.around===`blob`&&H?2:1:0,D(J?.halo?.amount??0)),B(`uGlowBlob`,D(J?.blob??1));let Y=Le.get(n),We=l.lightOf&&l.lightOf!==n?Le.get(l.lightOf):void 0;if(We)Y={...We,x:We.x+We.sx-We.bodyX-l.screenX,y:We.y+We.sy-l.screenY};else if(f.on&&l.pointerLight!==!1){if(!Y){let e=ze(n);Y={glow:{x:0,v:0},x:0,y:0,press:!1,key:!1,free:!!e&&getComputedStyle(e).pointerEvents===`none`,sx:0,sy:0,hx:0,hy:0,bodyX:0,blob:null,onBlob:!1},Le.set(n,Y)}Y.sx=l.screenX+l.bodyX,Y.sy=l.screenY,Y.hx=l.hx,Y.hy=l.hy,Y.bodyX=l.bodyX,Y.blob=H?{x:H.x,y:H.y,hx:H.hx,hy:H.hy}:null;let e=Y.press||G.id!==-1&&K(n,Y)&&Ve(n);e!==Y.press&&(Re=!0,e&&(Y.x=G.x-l.screenX,Y.y=G.y-l.screenY,Y.onBlob=Be(Y)&&(Math.abs(G.x-Y.sx)>Y.hx||Math.abs(G.y-Y.sy)>Y.hy))),Y.press=e}let Ke=Y?Ze(Y,l):null;Ke?B(`uLight`,Ke[0]/_,Ke[1]/_,Ke[2]/_,Ke[3]):B(`uLight`,0,0,1,0);let X=n.button===!0&&h.on?rt.get(n):void 0,qe=X?Math.min(4,X.length/et):0;B(`uNearCount`,qe),qe&&B(`uNearFade`,Math.max(.01,h.lightFade));for(let e=0;e<qe;e++){let t=Qe[e];for(let n=0;n<t.length;n++){let r=e*et+n*4;B(t[n],X[r],X[r+1],X[r+2],X[r+3])}B($e[e],X[e*et+et-2],X[e*et+et-1])}if(y&&u.sent.length===Oe.length&&Oe.every((e,t)=>e===u.sent[t]))return;u.sent=Oe.slice(),(e.width<m||e.height<g)&&(e.width=Math.max(e.width,m),e.height=Math.max(e.height,g)),t.viewport(0,0,m,g),t.activeTexture(t.TEXTURE0),b&&x?b.held=S(b.back,x.back.canvas,!0,T):t.bindTexture(t.TEXTURE_2D,b?.back.tex??xe.back),t.activeTexture(t.TEXTURE1),b&&x?.front&&C?S(b.front,x.front.canvas,!1):t.bindTexture(t.TEXTURE_2D,C&&b?.front.tex||xe.front),O&&ie?([O.pic,O.was]=[O.was,O.pic],t.activeTexture(t.TEXTURE5),S(O.next,A.canvas,!0)):O&&(t.activeTexture(O.since?t.TEXTURE5:t.TEXTURE2),S(O.since?O.next:O.pic,A.canvas,!0)),k?.since&&(ce>=1?_e(k):ve(k,ce,m,g)),t.activeTexture(t.TEXTURE2),t.bindTexture(t.TEXTURE_2D,k?.pic.tex||xe.back),V();let Je=v&&!H?.material?Math.max(0,v.blur??0)*Math.min(1,Math.max(.05,Pe.frostEdge??1))*p:0,Ye=Je>=Se.sigma&&4*l.hx*l.hy*p*p>=Se.area?Math.min(Se.most,Math.floor(Je/Se.texel)):0,tt=Ye>=2?Math.ceil(m/Ye)+1:0,nt=Ye>=2?Math.ceil(g/Ye)+1:0;if(Ye>=2&&Te(tt,nt)){let e=1/(Ye*L.w),n=1/(Ye*L.h);t.activeTexture(t.TEXTURE3),t.bindTexture(t.TEXTURE_2D,xe.front),t.bindFramebuffer(t.FRAMEBUFFER,L.fbo),t.invalidateFramebuffer(t.FRAMEBUFFER,[t.COLOR_ATTACHMENT0]),t.viewport(0,0,tt,nt),t.uniform4f(Ce,1,Ye,e,n),t.drawArrays(t.TRIANGLES,0,3),t.bindFramebuffer(t.FRAMEBUFFER,null),t.viewport(0,0,m,g),t.bindTexture(t.TEXTURE_2D,L.tex),t.uniform4f(Ce,2,Ye,e,n),we=2}else we&&=(t.uniform4f(Ce,0,1,0,0),0);let Z=ft(l,p,m,g,qe,!!J?.halo);Z&&(t.enable(t.SCISSOR_TEST),t.scissor(Z.x,g-Z.y-Z.h,Z.w,Z.h)),t.drawArrays(t.TRIANGLES,0,3),n.ctx.clearRect(0,0,m,g),Z?(t.disable(t.SCISSOR_TEST),n.ctx.drawImage(e,Z.x,e.height-g+Z.y,Z.w,Z.h,Z.x,Z.y,Z.w,Z.h)):n.ctx.drawImage(e,0,e.height-g,m,g,0,0,m,g),n.drawn?.()},mt=new Set,ht=e=>{let t=!1;for(let n of[...mt])n(e)?t=!0:mt.delete(n);return t},gt=!1,_t=0,vt=e=>{let t=_t?Math.min((e-_t)/1e3,1/30):1/60;_t=e,gt=ht(t),gt?requestAnimationFrame(vt):_t=0},yt=()=>{!gt&&mt.size&&(gt=!0,requestAnimationFrame(vt))},bt=0,xt=0,St=e=>{if(bt=0,Me)return;let t=xt?Math.min((e-xt)/1e3,1/30):1/60;xt=e;let n=H.matches,r=W.active&&!n?1:0,i=W.mix;W.mix+=(r-W.mix)*Math.min(1,t*6),Math.abs(W.mix-r)<.002&&(W.mix=r);let a=W.moved||W.mix!==i;W.moved=!1;let o=W.mix!==r;ye=be||o,ht(t)&&(o=ye=!0);let s=h.on;if(!s&&rt.size){for(let e of rt.keys())e.near=void 0,e.dirty=!0;rt.clear()}let c=[],l=!1,u=!1,d=it;it=!1;for(let e of je){let r=e.step(t,n),i=Ye(e,t,n),f=r||i,p=q(e,t,n),m=We(e,t,n),h=p||m;(f||h)&&(o=ye=!0);let g=s&&e.button===!0;g&&e.visible!==Z.has(e)&&(d=!0);let _=pe.delete(e);if(!e.visible)continue;let v=e.repaint===!0;if(e.around===`changed`){let t=de.get(e);t&&l?u=!0:(e.around=void 0,t&&(l=_=t.due=!0))}if(f||h||e.dirty||v||a||_){let t=!(f||h||e.dirty||v||a),n=e.dirty;e.dirty=!1,e.repaint=!1;let r=!(f||h||n||v);g?c.push({v:e,refresh:n,repaint:f||n||v,kept:t,lightOnly:r}):pt(e,n,f||n||v,void 0,t,r)}}if(s&&(c.length||d)){let e=new Map;for(let t of c)e.set(t.v,t.v.lens(t.refresh));let{changed:t,regrouped:n}=st(e);for(let r of c)pt(r.v,r.refresh,r.repaint||n.has(r.v),e.get(r.v),r.kept,r.lightOnly&&!t.has(r.v)&&!n.has(r.v));for(let r of t)r.visible&&!c.some(e=>e.v===r)&&pt(r,!1,n.has(r),e.get(r))}if(Re&&(o=!0),Re=!1,o)for(let e of ue)e.busy=!0;if(ue.length=0,be=o,o)$();else{bt||(xt=0);let e=!1;for(let[t,n]of de)n.busy&&(n.busy=!1,n.due=!0,n.at=0,t.repaint=!0,e=!0);e&&$()}(pe.size||u)&&$()},$=()=>{!bt&&!Me&&(bt=requestAnimationFrame(St))},Ct=()=>{for(let e of je)e.dirty=!0;$()},wt={at:0,timer:0,boxes:new Set,beside:new Set},Tt=()=>{let e=120-(performance.now()-wt.at);if(e>1){wt.timer=window.setTimeout(Tt,e);return}wt.timer=0,wt.boxes.clear();let t=!1;for(let e of wt.beside)je.has(e)&&(e.around=`changed`,t=!0);wt.beside.clear(),t&&$()};window.addEventListener(`scroll`,e=>{let t=e.target instanceof Element?e.target:null;if(t&&de.size){if(!wt.boxes.has(t)){wt.boxes.add(t);let e;for(let[n,r]of de){if(!n.visible||!r.w||wt.beside.has(n)||t.contains(n.canvas))continue;e??=t.getBoundingClientRect();let i=n.canvas.getBoundingClientRect();e.right>i.left-r.reach&&e.left<i.right+r.reach&&e.bottom>i.top-r.reach&&e.top<i.bottom+r.reach&&(wt.beside.add(n),n.around=`moving`)}}wt.at=e.timeStamp,wt.timer||=window.setTimeout(Tt,120)}},{passive:!0,capture:!0}),window.addEventListener(`pointermove`,e=>{e.pointerType===`mouse`&&(W.x=e.clientX,W.y=e.clientY,W.active=!0,W.moved=!0,$())},{passive:!0}),document.documentElement.addEventListener(`pointerleave`,()=>{W.active=!1,W.moved=!0,$()}),window.addEventListener(`pointerdown`,e=>{if(!m.on||e.button!==0||H.matches||!(e.target instanceof Node)||v.has(e))return;let t=null,n=null;for(let r of je){let i=ze(r);if(r.pull===!0&&i&&i.contains(e.target)&&!i.matches(`:disabled, [data-disabled], [aria-disabled="true"]`)){if(Ke.get(r)?.by)return;(!n||n.contains(i))&&(t=r,n=i)}}if(!t||!n)return;let r=X(t);if(!r.moved){let e=getComputedStyle(n).translate;r.own=!e||e===`none`?null:e.split(` `)}let i=qe(n,r);r.by={id:e.pointerId,x:e.clientX,y:e.clientY,nowX:e.clientX,nowY:e.clientY,cx:i.x,cy:i.y,lastX:i.x,lastY:i.y,size:Math.max(n.offsetWidth,n.offsetHeight)},r.driftX=r.driftY=0,t.held=!0,$()},{passive:!0,capture:!0}),window.addEventListener(`pointermove`,e=>{for(let t of Ke.values())t.by?.id===e.pointerId&&(t.by.nowX=e.clientX,t.by.nowY=e.clientY,$())},{passive:!0,capture:!0});let Et=e=>{for(let[t,n]of Ke)n.by?.id===e.pointerId&&(Je(t,n),$())};window.addEventListener(`pointerup`,Et,{passive:!0,capture:!0}),window.addEventListener(`pointercancel`,Et,{passive:!0,capture:!0});let Dt=()=>{W.moved=!0,$()};window.addEventListener(`pointermove`,e=>{f.on&&e.pointerId===G.id&&(G.x=e.clientX,G.y=e.clientY,G.over=e.target,Dt())},{passive:!0,capture:!0}),window.addEventListener(`pointerdown`,e=>{f.on&&e.button===0&&!v.has(e)&&(G.x=e.clientX,G.y=e.clientY,G.over=e.target,G.id=e.pointerId,Dt())},{passive:!0,capture:!0});let Ot=e=>{if(e.pointerId===G.id){G.id=-1;for(let e of Le.values())e.press=!1;Dt()}};window.addEventListener(`pointerup`,Ot,{passive:!0,capture:!0}),window.addEventListener(`pointercancel`,Ot,{passive:!0,capture:!0}),window.addEventListener(`pointerdown`,e=>{if(e.button!==0||v.has(e)||!(e.target instanceof Node))return;let t=e.target instanceof Element?e.target.closest(He):null,n=t&&!t.matches(`[data-disabled], [aria-disabled="true"]`)?t:null,r=null,i=null;for(let t of je){let a=ze(t);a&&!a.matches(`:disabled, [data-disabled], [aria-disabled="true"]`)&&((t.button===!0?!(t.pressArea??a).contains(e.target):!n||t.choices===!1||!t.visible||!a.contains(n))||(!i||i.contains(a))&&(r=t,i=a))}let a=r&&Y(r,e.clientX,e.clientY,r.button===!0?void 0:n??void 0);a&&(a.by=e.pointerId)},{passive:!0,capture:!0});let kt=e=>{for(let t of Ue.values())t.by===e.pointerId&&(t.by=-1,$())};window.addEventListener(`pointerup`,kt,{passive:!0,capture:!0}),window.addEventListener(`pointercancel`,kt,{passive:!0,capture:!0});let At=e=>{if(e.key!==` `&&e.key!==`Enter`)return;let t=e.type===`keydown`;if(t&&e.repeat)return;if(!t){for(let e of Ue.values())e.key=!1;return $()}let n=document.activeElement;if(!n)return;let r=n.closest(He),i=r&&!r.matches(`[data-disabled], [aria-disabled="true"]`)?r:null,a=null,o=null;for(let e of je){let t=ze(e);if(t&&!t.matches(`:disabled, [data-disabled], [aria-disabled="true"]`)){if(e.button===!0){if(!n.contains(e.canvas))continue;let t=Y(e);t&&(t.key=!0)}else i&&e.choices!==!1&&e.visible&&t.contains(i)&&(!o||o.contains(t))&&(a=e,o=t)}}if(a&&i){let e=i.getBoundingClientRect(),t=Y(a,e.left+e.width/2,e.top+e.height/2,i);t&&(t.key=!0)}$()};window.addEventListener(`keydown`,At,!0),window.addEventListener(`keyup`,At,!0),window.addEventListener(`focusout`,()=>{for(let e of Ue.values())e.key=!1;$()},!0);let jt=e=>{if(e.key!==` `&&e.key!==`Enter`)return;let t=e.type===`keydown`;if(t&&(!f.on||e.repeat))return;let n=document.activeElement;for(let[e,r]of Le){let i=t&&!r.free&&!!n&&n.contains(e.canvas);i&&!r.key&&!r.press&&(r.x=r.bodyX,r.y=0),r.key=i}$()};return window.addEventListener(`keydown`,jt,!0),window.addEventListener(`keyup`,jt,!0),window.addEventListener(`focusout`,()=>{for(let e of Le.values())e.key=!1;$()},!0),new MutationObserver(Ct).observe(document.documentElement,{attributes:!0,attributeFilter:[`class`,`data-theme`,`style`]}),new MutationObserver(Ct).observe(document.body,{attributes:!0,attributeFilter:[`data-theme`],subtree:!0}),window.matchMedia(`(prefers-color-scheme: dark)`).addEventListener(`change`,Ct),window.addEventListener(`resize`,Ct,{passive:!0}),e.addEventListener(`webglcontextlost`,()=>{Me=!0;for(let e of je)e.lost(),e.ctx.clearRect(0,0,e.canvas.width,e.canvas.height);for(let[e,t]of Ke){let n=ze(e);e.held=!1,n&&t.moved&&(n.style.translate=``),n&&t.scaled&&(n.style.scale=``)}Ke.clear(),yt(),j=void 0}),{add:e=>{je.add(e),it=!0,$()},remove:e=>{je.delete(e),Le.delete(e),Ue.delete(e),e.button===!0&&(it=!0,$()),rt.delete(e),Z.delete(e),e.near=void 0;let n=Ke.get(e);if(n){Ke.delete(e),e.held=!1;let t=ze(e);t&&n.moved&&(t.style.translate=``),t&&n.scaled&&(t.style.scale=``)}let r=de.get(e);r&&(de.delete(e),pe.delete(e),clearTimeout(r.timer),t.deleteTexture(r.pic.tex),t.deleteTexture(r.was.tex),t.deleteTexture(r.next.tex));let i=oe.get(e);i&&(oe.delete(e),t.deleteTexture(i.back.tex),t.deleteTexture(i.front.tex))},wake:$,light:(e,t)=>{e.button===!0||t?.press?Y(e,void 0,void 0,void 0,t?.on,t?.press===!0&&e.button!==!0,t?.brief):Y(e,void 0,void 0,t?.on??ze(e)??void 0,void 0,!1,t?.brief)},lit:e=>(Ue.get(e)?.glow.x??0)>.004||(Le.get(e)?.glow.x??0)>.004,drive:e=>(mt.add(e),Me?yt():$(),()=>void mt.delete(e)),resolveColor:Ie}}var j;function ue(){return typeof window>`u`?null:(j===void 0&&(j=A()),j)}var de=[`TopLeft`,`TopRight`,`BottomRight`,`BottomLeft`];function fe(e,t,n){let r=e.borderRadius;if(r&&!r.includes(`%`)&&!r.includes(` `)&&!r.includes(`/`))return Math.min(parseFloat(r)||0,t/2,n/2);let i=e.borderTopLeftRadius;return!i.includes(`%`)&&!i.includes(` `)&&i===e.borderTopRightRadius&&i===e.borderBottomRightRadius&&i===e.borderBottomLeftRadius?Math.min(parseFloat(i)||0,t/2,n/2):de.map(r=>{let[i=`0`,a=i]=e[`border${r}Radius`].split(` `);return{x:Math.max(0,he(i,t)),y:Math.max(0,he(a,n))}})}var pe=e=>typeof e==`number`?e>0:e.some(e=>e.x>0&&e.y>0),M=(e,t)=>typeof e==`number`?Math.max(0,e-t):e.map(e=>({x:Math.max(0,e.x-t),y:Math.max(0,e.y-t)})),me=e=>!!e&&e!==`transparent`&&!/rgba\(.*,\s*0\)$/.test(e)&&!/\/\s*0\)$/.test(e);function N(e,t){let n=[],r=0,i=0;for(let a=0;a<e.length;a++){let o=e[a];o===`(`?r++:o===`)`?r--:o===t&&r===0&&(n.push(e.slice(i,a)),i=a+1)}return n.push(e.slice(i)),n.map(e=>e.trim()).filter(Boolean)}var he=(e,t)=>e.endsWith(`%`)?t*parseFloat(e)/100:parseFloat(e)||0;function ge(e,t){if(!e)return t/2;let n=/^calc\(([-\d.]+)% ([+-]) ([\d.]+)px\)$/.exec(e);return n?t*Number(n[1])/100+(n[2]===`-`?-1:1)*Number(n[3]):/^-?[\d.]/.test(e)?he(e,t):e===`left`||e===`top`?0:e===`right`||e===`bottom`?t:t/2}function P(e,t,n){let[r,i,a,o]=N(e,` `);return o?[r===`right`?t-ge(i,t):ge(i,t),a===`bottom`?n-ge(o,n):ge(o,n)]:((r===`top`||r===`bottom`||i===`left`||i===`right`)&&([r,i]=[i,r]),[ge(r,t),ge(i,n)])}var F=new WeakMap;function _e(e,t=``){let n=F.get(e);if(n&&n.key===t)return n.ok;let r=!1;try{let t=document.createElement(`canvas`);t.width=t.height=1;let n=t.getContext(`2d`,{willReadFrequently:!0});n&&(n.drawImage(e,0,0,1,1),n.getImageData(0,0,1,1),r=!0)}catch{}return F.set(e,{key:t,ok:r}),r}var ve=new WeakMap;function ye(e,t){if(e.complete)return e.naturalWidth>0;if(!t)return!1;let n=ve.get(e);if(!n){let t=n=new Set;ve.set(e,t),e.addEventListener(`load`,()=>{ve.delete(e),t.forEach(e=>e())},{once:!0})}return n.add(t),!1}var be=e=>{try{let t=new URL(e,location.href);return t.protocol===`data:`||t.protocol===`blob:`||t.origin===location.origin}catch{return!1}},xe=new Map;function I(e){let t=xe.get(e);return t||(xe.size>200&&xe.clear(),t=new Image,be(e)||(t.crossOrigin=`anonymous`),t.decoding=`async`,t.src=e,xe.set(e,t)),t}function Se(e,t,n,r,i,a,o){let s=o.objectFit,c=i.w,l=i.h;if(s!==`fill`){let e=Math.min(i.w/n,i.h/r),t=s===`cover`?Math.max(i.w/n,i.h/r):s===`none`?1:s===`scale-down`?Math.min(1,e):e;c=n*t,l=r*t}let[u,d]=P(o.objectPosition,i.w-c,i.h-l),f=pe(a)||c>i.w+.5||l>i.h+.5;f&&(e.save(),e.beginPath(),e.roundRect(i.x,i.y,i.w,i.h,a),e.clip()),e.drawImage(t,i.x+u,i.y+d,c,l),f&&e.restore()}var Ce=new WeakMap,we=!1;function L(e,t,n,r,i,a){if(we)return;let o=`${n}|${a}|${Math.round(r.w)}x${Math.round(r.h)}`,s=Ce.get(t);if(!s||s.key!==o){let e=t.cloneNode(!0),i=[t,...t.querySelectorAll(`*`)],a=[e,...e.querySelectorAll(`*`)];i.forEach((e,t)=>{let n=getComputedStyle(e),r=a[t];r.removeAttribute(`class`),r.style.fill=n.fill,r.style.stroke=n.stroke,r.style.animation=`none`}),e.setAttribute(`xmlns`,`http://www.w3.org/2000/svg`),e.setAttribute(`width`,String(r.w)),e.setAttribute(`height`,String(r.h)),e.style.color=n;let c=new Image;c.src=`data:image/svg+xml;charset=utf-8,${encodeURIComponent(new XMLSerializer().serializeToString(e))}`,s={key:o,image:c},Ce.set(t,s)}ye(s.image,i)&&(_e(s.image)?e.drawImage(s.image,r.x,r.y,r.w,r.h):we=!0)}function Te(e,t){let n=[];for(let r of e){let e=N(r,` `),i=[];for(;e.length&&/^-?[\d.]+(%|px)$/.test(e[e.length-1]);)i.unshift(e.pop());if(!e.length)continue;let a=e.join(` `).replace(/currentcolor/gi,t);i.length||n.push({color:a,at:null,px:!1});for(let e of i)n.push({color:a,at:parseFloat(e),px:e.endsWith(`px`)})}return n.length>1?n:null}function Ee(e,t){let n=/^url\((['"]?)(.*)\1\)$/.exec(e);if(n)return{kind:`url`,src:n[2]};let r=/^(repeating-)?(linear|radial)-gradient\(([\s\S]*)\)$/.exec(e);if(!r)return null;let i=!!r[1],a=N(r[3],`,`),o=a[0]??``,s=o.replace(/\bin\s+[\w-]+(\s+\w+\s+hue)?/i,``).trim(),c=s===``&&o!==``;if(r[2]===`linear`){let e=Math.PI,n=``,r=c;if(/^to\s/.test(s)){let t=/top/.test(s)?`t`:/bottom/.test(s)?`b`:``,i=/left/.test(s)?`l`:/right/.test(s)?`r`:``;t&&i?n=t+i:e={t:0,r:Math.PI/2,b:Math.PI,l:Math.PI*1.5}[t||i]??Math.PI,r=!0}else if(/^-?[\d.]+(deg|grad|rad|turn)$/.test(s)){let t=parseFloat(s);e=s.endsWith(`turn`)?t*Math.PI*2:s.endsWith(`grad`)?t*Math.PI/200:s.endsWith(`rad`)?t:t*Math.PI/180,r=!0}let o=Te(r?a.slice(1):a,t);return o&&{kind:`linear`,repeating:i,stops:o,angle:e,corner:n}}let l=c||/^(circle|ellipse|closest-|farthest-|at\s|-?[\d.]+(px|%))/.test(s),[u=``,d=`center`]=l?s.split(/\s*\bat\s+/):[],f=u.match(/-?[\d.]+(px|%)/g)??[],p=Te(l?a.slice(1):a,t);return p&&{kind:`radial`,repeating:i,stops:p,circle:/circle/.test(u)||f.length===1,extent:/(closest|farthest)-(side|corner)/.exec(u)?.[0]??`farthest-corner`,size:f,at:d}}var De=new Map;function Oe(e){let t=e.backgroundImage,n=/currentcolor/i.test(t)?`${t}|${e.color}`:t,r=De.get(n);return r||(De.size>300&&De.clear(),r=N(t,`,`).map(t=>Ee(t,e.color)),De.set(n,r)),r}function R(e){let t=/^rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)/.exec(e);if(t)return`rgba(${t[1]}, ${t[2]}, ${t[3]}, 0)`;let n=/^([a-z-]+\([^/)]+?)\s*(\/[^)]*)?\)$/.exec(e);return n?`${n[1]} / 0)`:e}function z(e,t,n,r=1){let i=e.map(e=>e.at===null?null:e.px?e.at/Math.max(t,1e-6):e.at/100);i[0]===null&&(i[0]=0),i[i.length-1]===null&&(i[i.length-1]=1);for(let e=1;e<i.length;e++){if(i[e]===null){let t=e;for(;i[t]===null;)t++;let n=i[e-1],r=Math.max(i[t],n);for(let a=e;a<t;a++)i[a]=n+(r-n)*(a-e+1)/(t-e+1)}i[e]=Math.max(i[e],i[e-1])}let a=[];e.forEach((t,n)=>{let r=i[n],o=e[n-1],s=e[n+1],c=!me(t.color),l=c&&!!o&&me(o.color),u=c&&!!s&&me(s.color);l&&a.push([r,R(o.color)]),u&&a.push([r,R(s.color)]),!l&&!u&&a.push([r,t.color])});let o=a[0][0],s=a[a.length-1][0],c=s-o;if(n&&c>1e-4){let e=Math.floor(-o/c),t=Math.ceil((r-o)/c)-e;if(t>200)return null;let n=a;a=[];for(let r=e;r<e+t;r++)for(let[e,t]of n)a.push([e+r*c,t]);o+=e*c,s=o+t*c}let l=Math.max(s-o,.02/Math.max(t,1e-6));return{from:o,to:o+l,stops:a.map(([e,t])=>[Math.min(1,Math.max(0,(e-o)/l)),t])}}function B(e,t,n,r){if(t.kind===`linear`){let i=t.angle;if(t.corner){let e=Math.atan2(r,n);i={tr:e,br:Math.PI-e,bl:Math.PI+e,tl:-e}[t.corner]??e}let a=Math.sin(i),o=Math.cos(i),s=Math.abs(n*a)+Math.abs(r*o),c=z(t.stops,s,t.repeating);if(!c)return;let l=e=>n/2+a*s*(e-.5),u=e=>r/2-o*s*(e-.5),d=e.createLinearGradient(l(c.from),u(c.from),l(c.to),u(c.to));for(let[e,t]of c.stops)d.addColorStop(e,t);e.fillStyle=d,e.fillRect(0,0,n,r);return}let[i,a]=P(t.at,n,r),o=[Math.abs(i),Math.abs(n-i)],s=[Math.abs(a),Math.abs(r-a)],c=t.extent.startsWith(`closest`)?Math.min:Math.max,l=c(...o),u=c(...s);if(t.size.length?(l=he(t.size[0],n),u=t.size[1]?he(t.size[1],r):l):t.circle?l=u=t.extent.endsWith(`corner`)?Math.hypot(l,u):c(l,u):t.extent.endsWith(`corner`)&&(l*=Math.SQRT2,u*=Math.SQRT2),l<.01||u<.01)return;let d=z(t.stops,l,t.repeating,Math.hypot(Math.max(...o)/l,Math.max(...s)/u));if(!d)return;let f=Math.max(0,l*d.from),p=e.createRadialGradient(0,0,f,0,0,Math.max(l*d.to,f+.001));for(let[e,t]of d.stops)p.addColorStop(e,t);e.save(),e.translate(i,a),e.scale(1,u/l),e.fillStyle=p,e.fillRect(-i,-a*l/u,n,r*l/u),e.restore()}function ke(e,t,n,r,i){let a=Oe(t),o=N(t.backgroundSize,`,`),s=N(t.backgroundPosition,`,`),c=N(t.backgroundRepeat,`,`);for(let t=a.length-1;t>=0;t--){let l=a[t];if(!l)continue;let u=null,d=n.w,f=n.h;if(l.kind===`url`){if(u=I(l.src),!ye(u,i)||!_e(u))continue;d=u.naturalWidth,f=u.naturalHeight}let p=o[t%o.length]??`auto`;if(p===`cover`||p===`contain`){let e=(p===`cover`?Math.max:Math.min)(n.w/d,n.h/f);d*=e,f*=e}else{let[e=`auto`,t=`auto`]=N(p,` `),r=d/f;e!==`auto`&&(d=he(e,n.w)),t!==`auto`&&(f=he(t,n.h)),u&&e!==`auto`&&t===`auto`&&(f=d/r),u&&e===`auto`&&t!==`auto`&&(d=f*r)}if(!(d>=.5&&f>=.5))continue;let[m,h]=P(s[t%s.length]??`0% 0%`,n.w-d,n.h-f),g=c[t%c.length]??`repeat`,[_,v=_]=g.split(` `),y=g!==`repeat-y`&&_!==`no-repeat`,b=g!==`repeat-x`&&v!==`no-repeat`,x=n.x+m,S=n.y+h,C=y?Math.floor((r.x-x)/d):0,ee=y?Math.floor((r.x+r.w-x-.01)/d):0,w=b?Math.floor((r.y-S)/f):0,T=b?Math.floor((r.y+r.h-S-.01)/f):0;if(!((ee-C+1)*(T-w+1)>400))try{for(let t=w;t<=T;t++)for(let n=C;n<=ee;n++)e.save(),e.translate(x+n*d,S+t*f),u?e.drawImage(u,0,0,d,f):B(e,l,d,f),e.restore()}catch{e.restore()}}}function V(e,t,n,r,i,a,o,s){let c=t.textContent??``,l=c.replace(/\s+/g,` `).trim();if(!l)return;s.selectNodeContents(t);let u=[...s.getClientRects()].filter(e=>e.width>.5);if(!u.some(o))return;let d=n.textTransform;d===`uppercase`?l=l.toLocaleUpperCase(a):d===`lowercase`?l=l.toLocaleLowerCase(a):d===`capitalize`&&(l=l.replace(/(^|\s)(\S)/g,(e,t,n)=>t+n.toUpperCase()));let f=n.direction===`rtl`;e.font=`${n.fontStyle} ${n.fontWeight} ${n.fontSize} ${n.fontFamily}`,`letterSpacing`in e&&(e.letterSpacing=n.letterSpacing===`normal`?`0px`:n.letterSpacing),e.direction=f?`rtl`:`ltr`,e.textAlign=`left`,e.fillStyle=n.color,e.textBaseline=`alphabetic`;let p=e.measureText(`Hgİş`),m=p.fontBoundingBoxAscent,h=p.fontBoundingBoxDescent,g=e.measureText(` `).width,_=l.split(` `),v=0;u.forEach((t,n)=>{let a=``;if(n===u.length-1)a=_.slice(v).join(` `);else for(;v<_.length;){let n=a?`${a} ${_[v]}`:_[v];if(a&&e.measureText(n).width>t.width+1)break;a=n,v++}if(!a||!o(t))return;let s=n===0&&!f&&/^\s/.test(c)&&t.width-e.measureText(a).width>g*.5?g:0,l=t.top-i+(t.height-(m+h))/2+m;e.fillText(a,t.left-r+s,l)})}var Ae;function je(e,t,n,r){let i=e.getTransform(),a=i.a,o=i.d,s=Math.max(0,Math.floor(t.x*a+i.e)),c=Math.max(0,Math.floor(t.y*o+i.f)),l=Math.min(e.canvas.width,Math.ceil((t.x+t.w)*a+i.e))-s,u=Math.min(e.canvas.height,Math.ceil((t.y+t.h)*o+i.f))-c;if(l<1||u<1)return;let d=Math.ceil(r*a*3);Ae??=document.createElement(`canvas`),Ae.width=l+2*d,Ae.height=u+2*d;let f=Ae.getContext(`2d`);f&&(f.imageSmoothingEnabled=!1,f.drawImage(e.canvas,s,c,l,u,d,d,l,u),f.drawImage(Ae,d,d,1,u,0,d,d,u),f.drawImage(Ae,d+l-1,d,1,u,d+l,d,d,u),f.drawImage(Ae,0,d,l+2*d,1,0,0,l+2*d,d),f.drawImage(Ae,0,d+u-1,l+2*d,1,0,d+u,l+2*d,d),e.save(),e.beginPath(),e.roundRect(t.x,t.y,t.w,t.h,n),e.clip(),e.setTransform(1,0,0,1,0,0),e.globalAlpha=1,e.clearRect(s,c,l,u),e.filter=`blur(${r*a}px)`,e.drawImage(Ae,s-d,c-d),e.restore())}function H(e,t){let n=e.maskImage||e.webkitMaskImage;if(!n||n===`none`||!n.includes(`gradient(`)||N(n,`,`).length!==1)return null;let r=e.maskSize||`auto`,i=e.maskPosition||`0% 0%`;if(r!==`auto`&&r!==`auto auto`||!/^(0%|0px) (0%|0px)$/.test(i))return null;let a=/gradient\(\s*(to\s+(left|right)\s*,|(90|270|-90)deg)/.test(n)?t.w:t.h,o=n.replace(/calc\(\s*(-?[\d.]+)%\s*([+-])\s*([\d.]+)px\s*\)/g,(e,t,n,r)=>`${a*Number(t)/100+(n===`-`?-1:1)*Number(r)}px`);if(o.includes(`calc(`))return null;let s=Ee(o,e.color);return s&&s.kind!==`url`?s:null}var Me=[],Ne=0;function Pe(e,t,n,r){let i=e.getTransform(),a=Math.max(0,Math.floor(t.x*i.a+i.e)),o=Math.max(0,Math.floor(t.y*i.d+i.f)),s=Math.min(e.canvas.width,Math.ceil((t.x+t.w)*i.a+i.e))-a,c=Math.min(e.canvas.height,Math.ceil((t.y+t.h)*i.d+i.f))-o;if(s<1||c<1)return;let l=Me[Ne]??=[document.createElement(`canvas`),document.createElement(`canvas`)],[u,d]=l.map(e=>(e.width=s,e.height=c,e.getContext(`2d`)));if(!u||!d)return void r();u.drawImage(e.canvas,a,o,s,c,0,0,s,c),e.save(),e.beginPath(),e.rect(t.x,t.y,t.w,t.h),e.clip(),Ne++;try{r()}finally{Ne--,e.restore()}d.drawImage(e.canvas,a,o,s,c,0,0,s,c);try{for(let[e,r]of[[u,`destination-out`],[d,`destination-in`]])e.globalCompositeOperation=r,e.setTransform(i.a,0,0,i.d,i.e-a+t.x*i.a,i.f-o+t.y*i.d),B(e,n,t.w,t.h),e.setTransform(1,0,0,1,0,0),e.globalCompositeOperation=`source-over`}catch{return}e.save(),e.setTransform(1,0,0,1,0,0),e.globalAlpha=1,e.filter=`none`,e.clearRect(a,o,s,c),e.drawImage(l[0],a,o),e.globalCompositeOperation=`lighter`,e.drawImage(l[1],a,o),e.restore()}function U(e,t){let n=e.position!==`static`,r=(n||t)&&e.zIndex!==`auto`&&parseInt(e.zIndex,10)||0;return r?[r<0?0:3,r]:[n||e.opacity!==`1`||e.transform!==`none`||e.filter!==`none`||e.isolation===`isolate`||(e.backdropFilter||`none`)!==`none`?2:1,0]}function Fe(e,t){if(!e||e===`none`)return null;let n=/^path\((?:[a-z-]+\s*,\s*)?["'](.*)["']\)$/s.exec(e);if(n){let e=new Path2D;return e.addPath(new Path2D(n[1]),new DOMMatrix().translate(t.x,t.y)),e}let r=/^inset\((.*)\)$/s.exec(e);if(!r)return null;let[i,a=``]=r[1].split(/\s+round\s+/),o=(e,t)=>e.endsWith(`%`)?parseFloat(e)/100*t:parseFloat(e)||0,s=i.trim().split(/\s+/),c=o(s[0],t.h),l=o(s[1]??s[0],t.w),u=o(s[2]??s[0],t.h),d=o(s[3]??s[1]??s[0],t.w),f=Math.max(0,t.w-d-l),p=Math.max(0,t.h-c-u),m=new Path2D;return m.roundRect(t.x+d,t.y+c,f,p,Math.min(a?o(a.trim().split(/\s+/)[0],Math.min(f,p)):0,f/2,p/2)),m}var Ie=[`Top`,`Right`,`Bottom`,`Left`],W=(e,t)=>[2*e[0]-t[0],2*e[1]-t[1]],G=e=>e.width<=0||e.height<=0||e.width<=1&&e.height<=1,Le;function Re(e){if(Le?.of===e)return Le.is;let t;try{t=Intl.getCanonicalLocales(e)[0]}catch{}return Le={of:e,is:t},t}function ze(e,t,n){let{origin:r,region:i,pinnedIn:a,skip:o,onStale:s,cacheKey:c=document.documentElement.className,found:l}=n,u=r.left,d=r.top,f=[],p=e=>!i||e.right>i.left&&e.left<i.right&&e.bottom>i.top&&e.top<i.bottom,m=Re(document.documentElement.lang),h=document.createRange(),g=(n,r,i=!1,a=getComputedStyle(n),s)=>{if(o?.(n))return;let c=a.display;if(c===`none`||a.visibility===`hidden`)return;let _=r*Number(a.opacity);if(_<.01)return;let y=i||n===t?``:a.position;if(y===`fixed`||y===`sticky`){f.push({element:n,opacity:r}),l?.pinned.push(n);return}let b=()=>{let t=/flex|grid/.test(c),r=[];if(a.contentVisibility===`hidden`)return;let i=n instanceof HTMLDetailsElement&&!n.open?n.querySelector(`:scope > summary`):void 0;for(let e of n.childNodes){if(i!==void 0&&e!==i)continue;if(!(e instanceof Element)){r.push({node:e,childStyle:null,layer:1,z:0});continue}let n=getComputedStyle(e),a,o=n.position;if(o!==`fixed`&&o!==`sticky`&&n.display!==`contents`&&(a=e.getBoundingClientRect(),G(a)||!p(a)))continue;let[s,c]=U(n,t);r.push({node:e,childStyle:n,layer:s,z:c,rect:a})}r.sort((e,t)=>e.layer-t.layer||e.z-t.z);for(let{node:t,childStyle:n,rect:i}of r)n?g(t,_,!1,n,i):t.nodeType===Node.TEXT_NODE&&(e.globalAlpha=_,V(e,t,a,u,d,m,p,h))};if(c===`contents`){b();return}let x=s??n.getBoundingClientRect();if(G(x)||!p(x))return;if(l){if(i)l.touched=!0;else if(!l.loose){let e=n.style;l.loose=a.animationName!==`none`||a.backgroundImage!==`none`&&a.backgroundAttachment.includes(`fixed`)||!!e&&!!(e.transform||e.translate||e.rotate||e.scale)}}let S={x:x.left-u,y:x.top-d,w:x.width,h:x.height},C=Fe(a.clipPath,S);C&&(e.save(),e.clip(C));try{let t=H(a,S);t?Pe(e,S,t,()=>v(n,a,x,S,_,b,c===`inline`)):v(n,a,x,S,_,b,c===`inline`)}finally{C&&e.restore()}},_=(t,n,r)=>{let a=t.backgroundClip!==`text`,o=a?t.backgroundColor:``;if(a&&me(o)&&(e.beginPath(),e.roundRect(n.x,n.y,n.w,n.h,r()),e.fillStyle=o,e.fill()),a&&t.backgroundImage!==`none`){let a={...n};i&&(a.x=Math.max(n.x,i.left-u),a.y=Math.max(n.y,i.top-d),a.w=Math.min(n.x+n.w,i.right-u)-a.x,a.h=Math.min(n.y+n.h,i.bottom-d)-a.y);let o=t.backgroundAttachment.includes(`fixed`)?{x:-u,y:-d,w:innerWidth,h:innerHeight}:n;e.save(),e.beginPath(),e.roundRect(n.x,n.y,n.w,n.h,r()),e.clip(),ke(e,t,o,a,s),e.restore()}if(t.borderWidth!==`0px`){let i=Ie.map(e=>({width:parseFloat(t[`border${e}Width`])||0,line:t[`border${e}Style`],color:t[`border${e}Color`]})),[a,o,s,c]=i.map(e=>e.width),l=i.every(e=>e.width===a&&e.line===i[0].line&&e.color===i[0].color),u=[[n.x,n.y],[n.x+n.w,n.y],[n.x+n.w,n.y+n.h],[n.x,n.y+n.h]],d=[[n.x+c,n.y+a],[n.x+n.w-o,n.y+a],[n.x+n.w-o,n.y+n.h-s],[n.x+c,n.y+n.h-s]];i.forEach(({width:t,line:i,color:a},o)=>{if(!(!(t>0)||i===`none`||!me(a)||l&&o>0)){if(e.save(),e.beginPath(),l)e.roundRect(n.x+t/2,n.y+t/2,n.w-t,n.h-t,M(r(),t/2));else{let[t,i,a,s]=[u[o],u[(o+1)%4],d[(o+1)%4],d[o]];pe(r())&&(e.roundRect(n.x,n.y,n.w,n.h,r()),e.clip(),e.beginPath());for(let[n,r]of[W(t,s),W(i,a),W(a,i),W(s,t)])e.lineTo(n,r);e.clip(),e.beginPath();let c=[(t[0]+s[0])/2,(t[1]+s[1])/2],l=[(i[0]+a[0])/2,(i[1]+a[1])/2];e.moveTo(...W(c,l)),e.lineTo(...W(l,c))}e.lineWidth=t,e.strokeStyle=a,e.setLineDash(i===`dashed`?[4,3]:[]),e.stroke(),e.restore()}})}},v=(n,r,i,a,o,l,f)=>{let p,m=()=>p??=fe(r,i.width,i.height),h=/blur\(([\d.]+)px\)/.exec(r.backdropFilter);h&&je(e,a,m(),Number(h[1])),e.globalAlpha=o;let g=f?n.getClientRects():void 0;if(g&&g.length>1){let t=(r.boxDecorationBreak||r.getPropertyValue(`-webkit-box-decoration-break`))===`clone`,n=r.direction===`rtl`,i=0;for(let e of g)i+=e.width;let a=0;for(let o of g){let s={x:o.left-u,y:o.top-d,w:o.width,h:o.height};e.save(),e.beginPath(),e.rect(s.x,s.y,s.w,s.h),e.clip(),t||(s.x-=n?i-a-o.width:a,s.w=i),a+=o.width;let c;_(r,s,()=>c??=fe(r,s.w,s.h)),e.restore()}}else _(r,a,m);if(n instanceof SVGSVGElement){L(e,n,r.color,a,s,c);return}if(n instanceof HTMLCanvasElement){n.width&&n.height&&_e(n)&&e.drawImage(n,a.x,a.y,a.w,a.h);return}if(n instanceof HTMLImageElement){let t=n.currentSrc||n.src;if(!t)return;let i=n.complete&&n.naturalWidth&&_e(n,t)?n:I(t);ye(i,s)&&_e(i,t)&&Se(e,i,i.naturalWidth,i.naturalHeight,a,m(),r);return}if(n instanceof HTMLVideoElement){n.readyState>=2&&n.videoWidth&&_e(n,n.currentSrc)&&Se(e,n,n.videoWidth,n.videoHeight,a,m(),r);return}let v=n!==t&&r.overflow!==`visible`&&n!==document.body&&n!==document.documentElement;v&&(e.save(),e.beginPath(),e.roundRect(a.x,a.y,a.w,a.h,m()),e.clip()),l(),v&&e.restore()};g(t,1);for(let e=0;e<f.length;e++){if(a){let t=f[e].element.getBoundingClientRect();if(!(t.right>a.left&&t.left<a.right&&t.bottom>a.top&&t.top<a.bottom))continue}g(f[e].element,f[e].opacity,!0)}e.globalAlpha=1}function Be(e,t,n,r,i){ze(e,t,{...i,origin:n,region:{left:n.left-r,top:n.top-r,right:n.left+n.width+r,bottom:n.top+n.height+r}})}var K=r(),Ve=1.08,q=1.04,He=.08,Ue=new WeakMap,J=.16,Y=.15,We={x:24,y:20},Ge={amount:.5,in:30,out:5,even:4,back:12},Ke={after:120,apart:50},X=0,qe=0;function Je(e,t){let n=()=>{let r=Math.max(X,qe+Ke.after)-performance.now();if(r>0)return e(window.setTimeout(n,r));X=performance.now()+Ke.apart,e(0),t()};e(window.setTimeout(n,Ke.after))}var Ye=24,Xe=128,Ze=`
${ee}
/* Layered, so a utility class on the host (absolute, fixed) still wins over relative. */
@layer components{:where([data-glass-host]){position:relative;isolation:isolate}}
/* Unlayered on purpose: once the glass draws, it must beat the host's own fill utilities. */
/* No grey flash on a tap: the glass answers the press itself. */
[data-glass-host],[data-glass-anchor]{-webkit-tap-highlight-color:transparent}
[data-glass-host][data-glass-ready]{background:transparent!important;border-color:transparent!important;box-shadow:none!important;-webkit-backdrop-filter:none!important;backdrop-filter:none!important}
@keyframes glass-marquee{to{transform:translateX(-50%)}}
[data-glass-marquee]{animation:glass-marquee var(--glass-marquee-duration,5s) linear infinite}
/* Swapped labels and icons rise from a soft blur; a check draws itself in. */
@keyframes glass-in{from{opacity:0;filter:blur(3px);transform:translateY(4px)}}
[data-glass-in]{animation:glass-in var(--glass-swap-time,.38s) var(--glass-swap-ease,cubic-bezier(.2,.8,.2,1)) both}
/* What a button says changes letter by letter, each letter out of a blur and the dark (GlassSwap). */
@keyframes glass-letter{from{opacity:0;filter:blur(10px) brightness(0)}}
[data-glass-letter]{animation:glass-letter var(--glass-letter-time,.4s) var(--glass-letter-ease,ease-out) both;animation-delay:calc(var(--glass-c,0) * .01s)}
@keyframes glass-draw{from{stroke-dashoffset:25}}
[data-glass-draw]{stroke-dasharray:25;animation:glass-draw .42s cubic-bezier(.65,0,.35,1) .12s both}
@keyframes glass-spin{to{transform:rotate(1turn)}}
[data-glass-spin]{animation:glass-spin .8s linear infinite}
[data-glass-ready] [data-glass-fallback]{visibility:hidden}
/* A hidden fallback stops moving too. Its marquee ran on unseen, on the main thread, and made the browser work out the page's layers again on every frame of anything else on the page. */
[data-glass-ready] [data-glass-fallback] [data-glass-marquee]{animation:none}
/* Reduced motion keeps what is not movement: a swap fades, a spinner breathes instead of turning. */
@keyframes glass-fade{from{opacity:0}}
@keyframes glass-breathe{50%{opacity:.35}}
@media (prefers-reduced-motion:reduce){[data-glass-marquee],[data-glass-draw]{animation:none}[data-glass-in],[data-glass-letter]{animation:glass-fade .15s ease-out both}[data-glass-spin]{animation:glass-breathe 1.6s ease-in-out infinite}}
`;function Qe(e,t){if(Object.is(e,t))return!0;if(Array.isArray(e)&&Array.isArray(t))return e.length===t.length&&e.every((e,n)=>Qe(e,t[n]));if(!(0,i.isValidElement)(e)||!(0,i.isValidElement)(t)||e.type!==t.type||e.key!==t.key)return!1;let n=e.props,r=t.props;for(let e of new Set([...Object.keys(n),...Object.keys(r)])){let t=n[e],i=r[e];if(e===`children`){if(!Qe(t,i))return!1}else if((e===`icon`||(typeof t!=`object`||!t)&&typeof t!=`function`||(typeof i!=`object`||!i)&&typeof i!=`function`)&&!Object.is(t,i)&&(typeof t!=`function`||typeof i!=`function`))return!1}return!0}function $e(e){return(0,i.useSyncExternalStore)(S,()=>C(e),()=>e??`default`)}function et({children:e}){let[t,n]=(0,i.useState)({look:e,turn:0}),r=Array.isArray(e);if(!r&&!Qe(t.look,e)&&n({look:e,turn:t.turn+1}),r)return(0,K.jsx)(K.Fragment,{children:e.map((e,t)=>(0,K.jsx)(et,{children:e},t))});if(t.turn===0||e==null||typeof e==`boolean`)return(0,K.jsx)(K.Fragment,{children:e});if(typeof e==`string`||typeof e==`number`){let n=String(e);return(0,K.jsxs)(K.Fragment,{children:[(0,K.jsx)(`span`,{"aria-hidden":!0,children:Array.from(n,(e,t)=>(0,K.jsx)(`span`,{"data-glass-letter":``,style:{"--glass-c":t},children:e},t))},t.turn),(0,K.jsx)(`span`,{className:`sr-only`,children:n})]})}return(0,K.jsx)(`span`,{"data-glass-in":``,style:{display:`inline-flex`},children:e},t.turn)}var tt=`duration-[320ms] ease-[cubic-bezier(0.4,0,0.6,1)] motion-reduce:transition-none`;function nt({word:e,shown:t,keep:n=!1,children:r}){let a=(0,i.useRef)(null),o=(0,i.useRef)(null),[s,c]=(0,i.useState)();if((0,i.useLayoutEffect)(()=>{let e=a.current,t=o.current;if(!e)return;let n=()=>{let n=parseFloat(getComputedStyle(e).width),r=t?parseFloat(getComputedStyle(t).width):0;n>0&&(r>0||!t)&&c(e=>e&&e.word===n&&e.icon===r?e:{word:n,icon:r})};n();let r=new ResizeObserver(n);return r.observe(e),t&&r.observe(t),()=>r.disconnect()},[n]),n){let n=`max(var(--glass-open, 0), ${+!!t})`;return(0,K.jsxs)(`span`,{className:`inline-flex items-center`,children:[r,(0,K.jsx)(`span`,{"aria-hidden":!t,className:`block overflow-hidden [interpolate-size:numeric-only] transition-[width,opacity] ${tt}`,style:s?{width:`calc(${s.word}px * ${n})`,opacity:n}:{maxWidth:`calc(999px * ${n})`,opacity:n},children:(0,K.jsx)(`span`,{ref:a,className:`block w-max ps-[var(--glass-gap,0.5em)] whitespace-nowrap`,children:e})})]})}let l=s||t?``:`w-0`,u=`col-start-1 row-start-1 transition-opacity ${tt}`;return(0,K.jsxs)(`span`,{className:`relative grid items-center overflow-hidden [interpolate-size:numeric-only] transition-[width] ${tt}`,style:{width:s&&(t?s.word:s.icon)},children:[(0,K.jsx)(`span`,{"aria-hidden":!t,className:`block ${u} ${l}`,style:{opacity:+!!t},children:(0,K.jsx)(`span`,{ref:a,className:`block w-max whitespace-nowrap`,children:e})}),(0,K.jsx)(`span`,{ref:o,"aria-hidden":t,className:`flex w-max items-center justify-self-start ${u}`,style:{opacity:+!t},children:r})]})}var rt=new WeakSet;function Z(e){let t=ue();if(!t||rt.has(e))return;rt.add(e);let n=new Map,r=0;t.drive(t=>{let i=!1,a=e.querySelectorAll(`[data-glass-host]`);for(let t of e.matches(`[data-glass-host]`)?[e,...a]:a){let e=t.getBoundingClientRect(),r=`${e.left.toFixed(2)}|${e.top.toFixed(2)}|${e.width.toFixed(2)}|${e.height.toFixed(2)}`;r!==n.get(t)&&(n.set(t,r),t.dispatchEvent(new Event(`glass-measure`)),i=!0)}return r=i?0:r+t,r<.25&&e.isConnected?!0:(rt.delete(e),!1)})}function it(){return(0,K.jsx)(`style`,{href:`liquid-glass`,precedence:`default`,children:Ze})}function Q({material:e=`clear`,droplet:t=`none`,tint:n=.6,blur:r=0,backdrop:o,live:s=!1,slack:c=0,except:l,trigger:u,disabled:d=!1,swell:f=!0,pulse:h,pulseHold:v,pull:y=!0,restHeight:b,optics:x}){let S=(0,i.useRef)(null),C=(0,i.useRef)(t);C.current=t;let ee=Math.max(0,typeof c==`number`?c:c.x??0),w=Math.max(0,typeof c==`number`?c:c.y??0),T=typeof c==`object`&&!!c.fixedWidth,te=(0,i.useRef)({tint:n,blur:r,optics:x,restHeight:b});te.current={tint:n,blur:r,optics:x,restHeight:b};let ne=(0,i.useRef)(null);(0,i.useEffect)(()=>ne.current?.(),[t,n,r,x,b]);let ae=(0,i.useRef)(null),se=(0,i.useRef)(v);se.current=v;let k=(0,i.useRef)(null),ce=(0,i.useRef)(t);(0,i.useEffect)(()=>{let e=ce.current;ce.current=t,e!==t&&e!==`none`&&t!==`none`&&k.current?.()},[t]);let le=(0,i.useRef)(h);return(0,i.useEffect)(()=>{Object.is(le.current,h)||(le.current=h,ae.current?.())},[h]),(0,i.useEffect)(()=>{let t=S.current,n=t?.parentElement,r=t?.getContext(`2d`),i=d?null:ue();if(!t||!n||!r||!i)return;let c=e===`clear`,h=0,v=0,b=!1,x=null,ce=null,le=[1,1,1],A=[[1,1,1],[1,1,1]],j=null,de=1,fe=null,pe=!1,M=1,me=!1,N=!1,he=!1,ge=!1,P=!1,F={canvas:document.createElement(`canvas`),ctx:null,key:``,at:0,stale:!0,fill:``,size:``,lx:0,ly:0,sx:0,sy:0,pinned:[],painted:[],pins:[],rigid:!1,ex:0,ey:0,a:1,d:1,e:0,f:0,box:{left:0,top:0,right:0,bottom:0},read:``,scrolled:!1,timer:0,near:void 0},_e={x:0,v:0},ve={x:0,v:0},ye={x:0,v:0},be={x:1,v:0},xe={x:0,v:0},I=[],Se=[],Ce=(e,t,n,r)=>{let i=`${t.toFixed(1)}|${n.toFixed(3)}|${r.toFixed(3)}`;if(Se[e]===i)return;Se[e]=i;let a=I[e].el.style;a.setProperty(`--glass-drop-x`,`${t.toFixed(1)}px`),a.setProperty(`--glass-drop-size`,n.toFixed(3)),a.setProperty(`--glass-drop-out`,r.toFixed(3))},we=0,L=0,Te=0,Ee=0,De=[],Oe=0,R=0,z=0,B=!1,ke=()=>{B=!1,ge?(ve.v+=We.x,ye.v+=We.y):z=J},V=0,Ae=0,je=``,H=``,Me=``,Ne=e=>{je!==e&&(je=e,e?n.style.setProperty(`--glass-bend`,e):n.style.removeProperty(`--glass-bend`))},Pe=()=>1+12/Math.max(h,1),U={canvas:t,ctx:r,dirty:!0,visible:!1,button:f,pull:y&&f,grow:1,step:(e,t)=>{if(t){_e.x=ve.x=ye.x=_e.v=ve.v=ye.v=0,xe.x=b&&C.current===`apart`?1:0,xe.v=0;for(let e of De)e.x=xe.x,e.v=0;return Oe=+!xe.x,Ae=+!!ge,R=z=V=0,B=!1,Ne(``),be.x=1,U.grow=1,M!==1&&(U.dirty=!0),M=1,!1}let n=R>0;R=Math.max(0,R-e);let r=z>0;z=Math.max(0,z-e);let i=ge||n||r?1:0,o=he||f&&U.held===!0||n,l=o?Math.min(Ve,Pe()):i?Math.min(q,Pe()):1,u=a(_e,+!!o,p.press,e),d=a(ve,i,p.hoverX,e),m=a(ye,i,p.hoverY,e),g=a(be,l,p.press,e),y=C.current===`apart`&&U.visible&&!he,x=I.length>0,S=b?a(xe,+!!y,x?y?p.budBody:p.budIn:y?p.dropletOut:p.dropletIn,e):!1;Ee=x&&y?Ee+e:0;for(let t=0;t<I.length;t++){let n=y&&Ee>=_.wait+(t?_.lead+(t-1)*_.stagger:0);(a(De[t]??={x:0,v:0},+!!n,n?p.budOut:p.budIn,e)||y&&!n)&&(S=!0)}Oe=D(Oe+(y?-1:1)*e*12),B&&(y||xe.x<Y)&&ke(),V=D(V+(+!!n-V)*Math.min(1,e*(n?Ge.in:Ge.out))),!n&&V<.004&&(V=0),Ae=D(Ae+(i-Ae)*Math.min(1,e*(i>Ae?Ge.even:Ge.back)));let ee=V*Ge.amount*2*He;Ne(V?`${(1+ee*(ve.x-Ae)*v/Math.max(h,1)).toFixed(4)} ${(1+ee*(ye.x-Ae)).toFixed(4)}`:``),U.grow=be.x;let w=1-M>.004;return M=w?M+(1-M)*Math.min(1,e*14):1,u||d||m||g||S||n||r||B||V>0||w||c&&s&&U.visible},lens:e=>{if(e){h=n.offsetWidth,v=n.offsetHeight;let e=getComputedStyle(n),t=e=>e.endsWith(`%`)?Math.min(h,v)*parseFloat(e)/100:parseFloat(e)||0,r=t(e.borderTopLeftRadius);x=r>=Math.min(h,v)/2-.5?null:r;let a=[r,t(e.borderTopRightRadius),t(e.borderBottomRightRadius),t(e.borderBottomLeftRadius)];ce=x!==null&&a.some(e=>Math.abs(e-r)>.01)?a:null;let o=b,s=C.current===`none`?[]:[...n.children].filter(e=>e.hasAttribute(`data-glass-drop`));b=s.length>0;let l=s.length===1?s[0].dataset.glassDrop:``,u=l===`above`||l===`beside`;I=s.length>1||u?s.map(e=>({x:e.offsetLeft+n.clientLeft+e.offsetWidth/2-h/2,y:e.offsetTop+n.clientTop+e.offsetHeight/2-v/2,r:e.offsetWidth/2,el:e})).sort((e,t)=>e.x-t.x).slice(0,4):[],Se.length=0,we=I.length>1?Math.max(0,h/2-(I[0].x-I[0].r-Math.max(0,I[1].x-I[1].r-I[0].x-I[0].r))):0,L=l===`above`?Math.max(0,-v/2-(I[0].y-I[0].r)):0,Te=l===`beside`?I[0].x<0?-Math.max(0,-h/2-(I[0].x-I[0].r)):Math.max(0,I[0].x+I[0].r-h/2):0,b!==o&&i.wake();let d=i.resolveColor(oe(n.parentElement));if(le=[d[0],d[1],d[2]],c){let e=te.current.optics,t=.2126*le[0]+.7152*le[1]+.0722*le[2],r=e?.tintColor||getComputedStyle(n).getPropertyValue(`--glass-tint`).trim()||(t>.5?``:e?.dark?.tintColor??``),a=r?i.resolveColor(r):null,o=a?[a[0],a[1],a[2]]:t>.5?[1,1,1]:[0,0,0],s=.2126*o[0]+.7152*o[1]+.0722*o[2]>.5?`light`:`dark`;n.dataset.glassTone!==s&&(n.dataset.glassTone=s),pe=s===`dark`,A=[o,o];let c=pe?{...e,...e?.dark}:e,l=c?.borderColor&&(c.borderAlpha??0)>0?i.resolveColor(c.borderColor):null;j=l?[[l[0],l[1],l[2]],[l[0],l[1],l[2]]]:null,de=l?D((c?.borderAlpha??0)*l[3]):1;let u=(c?.outlineAlpha??0)>0?i.resolveColor(c?.outlineColor||`#000000`):null;fe=u?{color:[u[0],u[1],u[2]],alpha:D((c?.outlineAlpha??0)*u[3])}:null,M=1,N=!0}else{let e=`glassReady`in n.dataset,t=n.style.transition;n.style.transition=`none`,e&&delete n.dataset.glassReady;let r=getComputedStyle(n),a=i.resolveColor(r.backgroundColor),o=r.borderTopStyle===`solid`&&parseFloat(r.borderTopWidth)||0,s=i.resolveColor(r.borderTopColor),c=r.backgroundImage!==`none`||r.borderTopStyle!==`solid`&&r.borderTopStyle!==`none`;e&&(n.dataset.glassReady=``,getComputedStyle(n).backgroundColor),n.style.transition=t;let l=re(le,[a[0],a[1],a[2]],a[3]),u=o>0&&s[3]>.02?re(l,[s[0],s[1],s[2]],s[3]):null;me=c||a[3]<.02&&!u;let d=N?re(A[0],A[1],M):l,f=N&&j?re(j[0],j[1],M):u??l,p=N&&(d.some((e,t)=>Math.abs(e-l[t])>.004)||!!j!=!!u);A=[d,l],j=u?[f,u]:null,M=+!p,N=!0,p&&i.wake()}}if(h<2||v<2)return null;if(me)return P&&(P=!1,delete n.dataset.glassReady),null;let r=D(_e.x,-.12,1.15),a=Math.max(.5,be.x),u=E(1,Math.min(Ve,Pe()),r)/a,d=v*He/a,p=I.length>0,y=b?D(xe.x,0,p?1.2:1.06):0,S=p?we*y:v*1.25*y,ne=L*(1-y),ae=Math.abs(Te)*(1-y),se=Math.sign(Te),k=Math.max(1,te.current.restHeight??v),ue=v/2*u+d*ye.x,he=(h/2-v/2)*u+d*E(ve.x-ye.x,ve.x*.5,O(0,.15,y)),ge=p?Math.ceil((I[I.length-1].x-(h/2-we))*_.overshoot)+2:0,Ee=Math.max(h/2*u+d*ve.x,!p&&y>.001?he+ue:0),R=U.pulled?.sx??1,z=U.pulled?.sy??1,B=R===1&&z===1?0:Math.max(h,v)<=m.smallUntil?m.smallStretchMax:m.stretchMax,ke=f?Math.ceil(g(v)/4)+3:0,V=te.current.optics,Ae=(V?.shadow??1)>0,je=(f?34:20.4)*Math.max(.05,V?.shadowSoftness??1)*1.5,Ne=((f?22:11)*Math.max(0,V?.shadowOffset??1)*1.6+je)/120,Fe=Ae&&(V?.shadowSoftness??1)>1?Math.ceil(k*je/120)+8:0,W=V?.bendMode===`bezel`?V.bendDepth===void 0?Math.min(.3*Math.min(h,v),36):D(V.bendDepth)*Math.min(h,v)/2:0,G=W>0?{depth:W,bend:(V?.refraction??2)*.5*W,zoom:V?.zoom,split:.2*Math.max(0,V?.dispersion??.6),shine:V?.rimShine}:void 0,Le=G&&G.bend<0?Math.ceil(-G.bend)+2:0,Re=e=>Math.max(8,Math.ceil(Ee*(1+e)-h/2+2),ke,ge,Fe,Le,Te?Math.ceil(Math.abs(Te))+10:0),K=e=>Math.max(10,Math.ceil(ue*(1+e)-v/2+2),ke,Math.ceil(Fe/3),Le,L?Math.ceil(L)+10:0),q=Re(B),Ue=K(B),J=Math.max(Ae?Math.round(k*Math.max(.8,Ne+.08)+4)+(Fe?8:0):Ue,Le),Y=Ue+(ee>0||w>0?(Ye-(Math.ceil(v)+Ue+J)%Ye)%Ye:0),We=B?{x:q-Re(0),top:Ue-K(0)}:void 0,Ge=ee>0&&!T?(Xe-(Math.ceil(h)+2*q)%Xe)%Xe:0,X=`${q+h/2}px ${Y+v/2}px`,Ze=R===1&&z===1?``:`${(1/R).toFixed(6)} ${(1/z).toFixed(6)}`;(Ze!==H||Ze&&X!==Me)&&(t.style.transformOrigin=Me=X,t.style.scale=H=Ze);let Qe=n.getBoundingClientRect(),$e=D(_e.x),et=k/120,tt=E(50.4,62,$e),nt=x===null?999:x*(ue/(v/2)),rt=ce?ce.map(e=>e*(ue/(v/2))):void 0,{tint:Z,blur:it,optics:Q}=te.current,at=Math.max(D(Q?.light??1,0,3),1e-4),ot=v*.34*z*O(0,.15,y)*(1-O(.8,1,y)),st=Math.hypot(ue*z,S*u*R/2)-ue*z,ct=p?I.flatMap((e,t)=>{let n=Math.min(De[t]?.x??0,1+_.overshoot),r=E(_.seed,1,O(0,Math.min(1,_.grown+t*_.grownStep),n)),i=E(E(I[0].x,e.x,D(_.from)),e.x,n);if(Ce(t,i-e.x,r,D(n)),n<=.001)return[];let a=k*_.softness*O(0,.15,n)*(1-O(.8,1,n));return[{x:i,y:e.y+ne/2,r:e.r*r,k:a*(1-.6*Oe)}]}):void 0;return{left:-q-n.clientLeft,top:-Y-n.clientTop,width:h+2*q+Ge,height:v+Y+J,room:We,unit:et,cx:q+h/2,cy:Y+v/2-ne/2,hx:((h/2-S/2)*u+d*ve.x)*R+ae/2,hy:ue*z+ne/2,radius:nt,corners:rt,bodyX:-S/2*u*R+se*ae/2,droplets:ct,droplet:!p&&y>.001?{x:he*R,r:ue*z,k:E(ot,Math.min(ot,4*st),Oe)}:void 0,bevel:(x===null?tt:Math.min(tt,nt/et*1.2))*Math.max(.05,Q?.bevel??1),band:x===null||b?void 0:tt*.35*Math.max(.05,Q?.bendDepth??1),shadow:.12*E(.55,1,$e)*Math.max(0,Q?.shadow??1)/at,shadowSoftness:34*E(.6,1,$e)*Math.max(.05,Q?.shadowSoftness??1),shadowOffset:22*E(.5,1,$e)*Math.max(0,Q?.shadowOffset??1),shadowFlush:Q?.shadowFlush,strength:at,tune:Q&&{rim:Q.rim,rimWidth:Q.rimWidth,fresnel:Q.fresnel,inner:Q.inner,reflection:Q.reflection,caustic:Q.caustic,mirror:Q.mirror,bendCurve:Q.bendCurve,bendDepth:Q.bendDepth,saturation:Q.saturation,frostEdge:Q.frostEdge},color:re(A[0],A[1],M),border:j?re(j[0],j[1],M):void 0,borderAlpha:c?de:void 0,borderWidth:c?Q?.borderWidth:void 0,outline:c&&fe?{...fe,width:Math.max(0,Q?.outlineWidth??1)}:void 0,surface:le,edgeClear:.2,cursorLight:Q?.cursorLight??!0,pointerLight:!0,reflection:c?{height:k,live:s,paint:(e,t)=>{let r=n.getBoundingClientRect(),i={left:r.left+(r.width-h)/2-q,top:r.top+(r.height-v)/2-Y,width:h+2*q+Ge,height:v+Y+J};Be(e,(o?n.closest(o):null)??document.body,i,t,{skip:e=>e===n||e.hasAttribute(`data-glass-skip`)||!!l&&e.matches(l),onStale:Ie})}}:void 0,refraction:c?{paint:e=>{e.translate(q,Y);let t=ie(le),r=t!==F.fill;F.fill=t,e.fillStyle=t,e.fillRect(-q,-Y,h+2*q+Ge,v+Y+J);let a=(o?n.closest(o):null)??document.body,c=n.getBoundingClientRect(),u=c.left+(c.width-h)/2,d=c.top+(c.height-v)/2,f=e.canvas,p=`${f.width}:${f.height}:${Math.round(u*2)}:${Math.round(d*2)}:${Math.round(scrollX)}:${Math.round(scrollY)}`,m=performance.now();F.ctx||=F.canvas.getContext(`2d`);let g={left:u-q,top:d-Y,right:u+h+q,bottom:d+v+J},_=u-F.lx+scrollX-F.sx,y=d-F.ly+scrollY-F.sy,b=F.pinned.filter(e=>{let t=e.getBoundingClientRect();return t.width>0&&t.height>0&&t.right>g.left&&t.left<g.right&&t.bottom>g.top&&t.top<g.bottom}),x=scrollX===F.sx&&scrollY===F.sy?b.every(e=>F.painted.includes(e)):F.rigid&&!b.length&&!F.pins.some(e=>e.right>_-q&&e.left<_+h+q&&e.bottom>y-Y&&e.top<y+v+J),S=!s&&x&&F.size===`${f.width}:${f.height}`&&Math.abs(_)<.05&&Math.abs(y)<.05,C=e.getTransform(),T=p!==F.key,te=!s&&F.ex+F.ey>0&&x&&C.a===F.a&&C.d===F.d&&_-q>F.box.left-.05&&y-Y>F.box.top-.05&&_+h+q<F.box.right+.05&&y+v+J<F.box.bottom+.05,ne=F.scrolled;F.scrolled=!1,F.near!==U.near&&(F.near=U.near,F.stale=!0);let E=m-F.at>(s?12:120),D=S&&ne,O=!!F.ctx&&(F.stale||(te?r:T&&!S||E&&!D));if(clearTimeout(F.timer),F.timer=0,F.ctx&&O){F.stale=!1,F.key=p,F.at=m,F.size=`${f.width}:${f.height}`,F.lx=u,F.ly=d,F.sx=scrollX,F.sy=scrollY;let e=s?0:ee,t=s?0:w,r=Math.round(e*C.a),o=Math.round(t*C.d);F.ex=r,F.ey=o,F.a=C.a,F.d=C.d,F.e=C.e,F.f=C.f,F.box={left:-q-e,top:-Y-t,right:h+q+e,bottom:v+J+t};let c={left:g.left-e,top:g.top-t,right:g.right+e,bottom:g.bottom+t};(F.canvas.width!==f.width+2*r||F.canvas.height!==f.height+2*o)&&(F.canvas.width=f.width+2*r,F.canvas.height=f.height+2*o);let _=F.ctx;_.setTransform(1,0,0,1,0,0),_.clearRect(0,0,F.canvas.width,F.canvas.height),_.setTransform(C.a,C.b,C.c,C.d,C.e+r,C.f+o);let y={pinned:[],touched:!1,loose:!1};ze(_,a,{origin:{left:u,top:d},region:c,pinnedIn:g,skip:e=>e===n||e.hasAttribute(`data-glass-skip`)||!!U.near?.includes(e)||!!l&&e.matches(l),onStale:()=>{F.stale=!0,U.dirty=!0,i.wake()},found:y}),F.pinned=y.pinned,F.rigid=!y.loose,F.painted=[],F.pins=[];for(let e of y.touched?y.pinned:[]){let t=e.getBoundingClientRect();t.width>0&&t.height>0&&t.right>g.left&&t.left<g.right&&t.bottom>g.top&&t.top<g.bottom&&(F.painted.push(e),F.pins.push({left:t.left-u,top:t.top-d,right:t.right-u,bottom:t.bottom-d}))}}e.save(),e.setTransform(1,0,0,1,0,0);let re=te&&!O,ae=re?-Math.round(F.ex+F.a*_+F.e-C.e):-F.ex,oe=re?-Math.round(F.ey+F.d*y+F.f-C.f):-F.ey;e.drawImage(F.canvas,ae,oe),e.restore(),(re?!S||!ne&&m-F.at>Ke.after:D&&E&&!O)&&Je(e=>F.timer=e,()=>{F.stale=!0,U.repaint=!0,i.wake()});let se=`${f.width}:${f.height}:${ae}:${oe}`,k=se!==F.read;return F.read=se,re&&k&&(qe=m),O||r||k},refract:E(44,37,$e)*Math.max(0,Q?.refraction??1),magnify:Math.max(0,Q?.magnify??0),dispersion:Math.max(0,Q?.dispersion??.12),blurCenter:Math.max(0,Q?.clearBlur??.35),blurEdge:Math.max(0,Q?.clearBlurEdge??2.2),frost:D(pe?Q?.dark?.tint??Z:Z),blur:it,blurMix:Q?.frostMix,radial:Q?.bendMode===`radial`?.065*Math.max(0,Q?.refraction??1):void 0,bezel:G}:void 0,screenX:Qe.left+Qe.width/2,screenY:Qe.top+Qe.height/2,scale:Qe.width/Math.max(h*R,.001)}},drawn:()=>{P||(P=!0,n.dataset.glassReady=``)},lost:()=>{delete n.dataset.glassReady,U.grow=1}},Fe=()=>n.matches(`:disabled, [aria-disabled='true']`),Ie=()=>{U.dirty=!0,i.wake()};ne.current=Ie,k.current=()=>{f&&!n.matches(`:disabled`)&&(b&&C.current===`merged`&&xe.x>=Y?B=!0:ke(),Ie())},ae.current=()=>{f&&!n.matches(`:disabled`)&&(ge&&(ve.v+=We.x,ye.v+=We.y),R=Math.max(0,se.current??J),i.light(U),Ie())},Ue.set(n,()=>{i.light(U),Ie()});let W=()=>Ue.delete(n),G=()=>{f&&!Fe()&&(he=!0,i.wake())},Le=()=>{he=!1,i.wake()},Re=e=>{f&&e.pointerType===`mouse`&&!Fe()&&(ge=!0,Ie())},K=()=>{he=!1,ge=!1,Ie()},X=(u?n.closest(u):null)??n;X!==n&&(U.pressArea=X),X.addEventListener(`pointerdown`,G),X.addEventListener(`pointerup`,Le),X.addEventListener(`pointercancel`,Le),X.addEventListener(`pointerenter`,Re),X.addEventListener(`pointerleave`,K);let Ze=new IntersectionObserver(([e])=>{U.visible=e.isIntersecting,Ie()});Ze.observe(n);let Qe=new ResizeObserver(Ie);Qe.observe(n),n.addEventListener(`glass-measure`,Ie);let $e=new MutationObserver(Ie);$e.observe(n,{childList:!0,attributes:!0,attributeFilter:[`class`,`disabled`,`aria-pressed`,`aria-checked`,`aria-selected`,`aria-expanded`,`data-state`]});let et=e=>{let r=e.target instanceof Element?e.target:null;if(!r)F.scrolled=!0;else if(r.contains(n))F.stale=!0;else{let e=r.getBoundingClientRect(),n=t.getBoundingClientRect();if(!(e.right>n.left&&e.left<n.right&&e.bottom>n.top&&e.top<n.bottom))return}U.repaint=!0,i.wake()};return c&&addEventListener(`scroll`,et,{passive:!0,capture:!0}),i.add(U),()=>{i.remove(U),clearTimeout(F.timer),r.clearRect(0,0,t.width,t.height),Ze.disconnect(),Qe.disconnect(),n.removeEventListener(`glass-measure`,Ie),$e.disconnect(),removeEventListener(`scroll`,et,{capture:!0}),X.removeEventListener(`pointerdown`,G),X.removeEventListener(`pointerup`,Le),X.removeEventListener(`pointercancel`,Le),X.removeEventListener(`pointerenter`,Re),X.removeEventListener(`pointerleave`,K),delete n.dataset.glassReady,delete n.dataset.glassTone,n.style.removeProperty(`--glass-bend`);for(let e of I)for(let t of[`--glass-drop-x`,`--glass-drop-size`,`--glass-drop-out`])e.el.style.removeProperty(t);t.style.scale=``,ne.current=null,ae.current=null,k.current=null,W()}},[e,o,s,ee,w,T,l,u,d,f,y]),(0,K.jsxs)(K.Fragment,{children:[(0,K.jsx)(it,{}),(0,K.jsx)(`canvas`,{ref:S,"aria-hidden":!0,style:{position:`absolute`,zIndex:-1,maxWidth:`none`,pointerEvents:`none`,width:0,height:0}})]})}var at=e({GlassLens:()=>_t}),ot=80,st=ot*1.35/120,ct=.12,lt=.35,ut=100,dt=80;function ft(e,t,n){let r=getComputedStyle(e).borderTopLeftRadius;return r.endsWith(`%`)?Math.min(t,n)*parseFloat(r)/100:parseFloat(r)||0}var pt=new WeakMap;function mt(e,t,n,r,i,a,o,s){let c=pt.get(t);c||pt.set(t,c=new Map);let l=c.get(n);if(!l){let e=t.cloneNode(!0);e.removeAttribute(`class`),e.setAttribute(`xmlns`,`http://www.w3.org/2000/svg`),e.setAttribute(`width`,String(a)),e.setAttribute(`height`,String(o)),e.style.color=n,l=new Image,l.onload=s,l.src=`data:image/svg+xml;charset=utf-8,${encodeURIComponent(new XMLSerializer().serializeToString(e))}`,c.set(n,l)}l.complete&&l.naturalWidth&&e.drawImage(l,r,i,a,o)}var ht=e=>!!e&&e!==`transparent`&&!/rgba\(.*,\s*0\)$/.test(e)&&!/\/\s*0\)$/.test(e);function gt(e,t,n,r,i,a){let o=n.getBoundingClientRect(),s;try{s=Intl.getCanonicalLocales(document.documentElement.lang)[0]}catch{}let c=n=>{if(n instanceof HTMLCanvasElement||n.hasAttribute(`data-glass-highlight`))return;let l=getComputedStyle(n);if(l.display===`none`||l.visibility===`hidden`)return;let u=n.getBoundingClientRect(),d=u.left-o.left,f=u.top-o.top;if(n instanceof SVGSVGElement){if(u.width<1||u.height<1)return;mt(e,n,i(l.color),d,f,u.width,u.height,a),mt(t,n,r,d,f,u.width,u.height,a)}else{if(l.display!==`contents`&&u.width>1&&u.height>1){let t=Math.min(parseFloat(l.borderTopLeftRadius)||0,u.width/2,u.height/2);ht(l.backgroundColor)&&(e.beginPath(),e.roundRect(d,f,u.width,u.height,t),e.fillStyle=l.backgroundColor,e.fill());let n=parseFloat(l.borderTopWidth)||0;n>0&&l.borderTopStyle!==`none`&&ht(l.borderTopColor)&&(e.beginPath(),e.roundRect(d+n/2,f+n/2,u.width-n,u.height-n,Math.max(0,t-n/2)),e.lineWidth=n,e.strokeStyle=l.borderTopColor,e.stroke())}for(let a of n.childNodes)if(a instanceof Element)c(a);else if(a.nodeType===Node.TEXT_NODE&&a.textContent?.trim()){let n=document.createRange();n.selectNodeContents(a);let c=n.getBoundingClientRect();if(c.width<1)continue;let u=a.textContent.trim(),d=l.textTransform===`uppercase`?u.toLocaleUpperCase(s):l.textTransform===`lowercase`?u.toLocaleLowerCase(s):u;for(let[n,a]of[[e,i(l.color)],[t,r]]){n.font=`${l.fontStyle} ${l.fontWeight} ${l.fontSize} ${l.fontFamily}`,n.letterSpacing=l.letterSpacing===`normal`?`0px`:l.letterSpacing,n.textAlign=`left`,n.textBaseline=`alphabetic`;let e=n.measureText(d);n.fillStyle=a,n.fillText(d,c.left-o.left,c.top-o.top+(c.height-e.fontBoundingBoxAscent-e.fontBoundingBoxDescent)/2+e.fontBoundingBoxAscent)}}}};c(n)}function _t({value:e,orientation:t,disabled:n=!1}){let r=(0,i.useRef)(null),o=(0,i.useRef)(null);return(0,i.useEffect)(()=>{let e=r.current,i=e?.parentElement,s=e?.getContext(`2d`),c=n?null:ue();if(!e||!i||!s||!c)return;let l=window.matchMedia(`(prefers-reduced-motion: reduce)`),u=null,d=!1,f=!1,m=!1,h=-1,g=!1,_=null,v=null,y=!1,b=!1,x=0,S=0,C=null,ee=[0,0,0],w=[1,1,1],T=`white`,te=[1,1,1],ne=e=>{let[t,n,r]=e.map(e=>e<=.04045?e/12.92:((e+.055)/1.055)**2.4);return .2126*t+.7152*n+.0722*r},O=e=>{let t=c.resolveColor(e),n=ne([0,1,2].map(e=>E(te[e],t[e],t[3]))),r=ne(te);return(Math.max(n,r)+.05)/(Math.min(n,r)+.05)},re=e=>O(T)>=O(e)?T:e,ie={x:0,v:0},ae={x:0,v:0},se={x:0,v:0},k={x:0,v:0},ce={x:0,v:0},le={x:0,v:0},A={x:1,v:0},j=e=>{ie.x=e.x,ae.x=e.y,se.x=e.w,k.x=e.h,ce.x=e.r??Math.min(e.w,e.h)/2,ie.v=ae.v=se.v=k.v=ce.v=0},de=()=>[...i.querySelectorAll(`[role="radio"], [role="tab"]`)].map(e=>{let t=i.getBoundingClientRect(),n=e.getBoundingClientRect();return{el:e,x:n.left-t.left+n.width/2,y:n.top-t.top+n.height/2,w:n.width,h:n.height}}),fe=e=>e.length>=2&&Math.min(...e.map(e=>e.x+e.w/2))>Math.max(...e.map(e=>e.x-e.w/2))&&Math.max(...e.map(e=>e.y))-Math.min(...e.map(e=>e.y))>.5,pe=()=>{if(t===`vertical`||t===`horizontal`)f=t===`vertical`;else{let e=i.getAttribute(`aria-orientation`)??i.getAttribute(`data-orientation`);f=e===`vertical`||e===`horizontal`?e===`vertical`:fe(de())}i.style.touchAction=f?`pan-x`:`pan-y`},M=(e,t,n,r,i)=>{if(f){let e=n.map(e=>e.y);return{x:r.x,y:D(t,Math.min(...e),Math.max(...e)),w:r.w,h:r.h,r:i}}let a=n.map(e=>e.x);return{x:D(e,Math.min(...a),Math.max(...a)),y:r.y,w:r.w,h:r.h,r:i}},me=(e,t,n=de())=>{let r=f&&fe(n),i=null,a=1/0;for(let o of n){let n=f?Math.abs(o.y-t)+(r?0:Math.max(0,Math.abs(o.x-e)-o.w/2)*4):Math.abs(o.x-e)+Math.abs(o.y-t)*4;n<a&&(a=n,i=o)}return i},N=()=>{d=!1,le.x=le.v=0,y=b=!1,A.x=1,A.v=0,C?.cancel(),C=null,u&&j(u),delete i.dataset.glassMoving,delete i.dataset.glassTraveling,P.dirty=!0,setTimeout(()=>{let e=i.querySelector(`[data-glass-highlight]`)?.parentElement;!d&&e&&(T=getComputedStyle(e).color)},400)},he=!1,ge=()=>{!d&&u&&(j(u),d=!0)},P={canvas:e,ctx:s,dirty:!1,visible:!1,step:(e,t)=>{if(!d||!u)return!1;if(t)return N(),!1;let n=u,r=_!==null||v!==null;if(r){let e=de(),t=_??ie.x,r=v??ae.x,i=me(t,r,e);i&&e.length&&(n=M(t,r,e,i,u.r))}else y&&(n={x:ie.x,y:ae.x,w:se.x,h:k.x,r:u.r});let o=r?p.drag:p.slide,s=a(ie,n.x,o,e),l=a(ae,n.y,o,e),h=a(se,n.w,o,e),g=a(k,n.h,o,e),x=n.r!==null&&a(ce,n.r,o,e),S=!r&&Math.hypot(ie.x-n.x,ae.x-n.y)>(f?u.h:u.w)*.06;!he||S||m||y||b||c.light(P,{brief:!0}),he=S;let C=m||S||y;!C||b?delete i.dataset.glassTraveling:`glassMoving`in i.dataset&&(i.dataset.glassTraveling=``);let ee=a(le,+!!C,p.press,e),w=a(A,+!b,p.press,e);if(b&&A.x<.02)return N(),!1;let T=s||l||h||g||ee||x||w;return T||m||y||c.lit(P)||N(),T},lens:()=>{if(!d||!u)return null;let t=D(A.x,0,1.15);if(t<.02)return null;let n=D(le.x,-.12,1.15),r=D(le.x),a=1-r,o=Math.max(u.h,k.x),s=Math.round(o*.3+6),l=Math.round(o*1.1+8),f=i.getBoundingClientRect(),p=k.x/ot*t,m=1+lt*n,h=se.x/2*(1+ct*n)*t,g=k.x/2*m*t,_=E(ot*.42,62*st,r),v=u.r===null,y=v?999:Math.min(ce.x*m*t,h,g);return{left:-16,top:-s,width:i.offsetWidth+32,height:i.offsetHeight+s+l,unit:p,cx:16+ie.x,cy:s+ae.x,hx:h,hy:g,radius:y,bodyX:0,bevel:v?_:Math.min(_,y/p*1.2),band:v?void 0:_*.35,shadow:.12*E(.55,1,r),shadowSoftness:34*st*E(.6,1,r),shadowOffset:22*st*E(.5,1,r),strength:r,color:ee,surface:w,edgeClear:0,refraction:{paint:(e,t)=>{e.translate(16,s),t.translate(16,s),gt(e,t,i,T,re,()=>{P.dirty=!0,c.wake()})},refract:E(6,37,r)*st*E(.06,1,r),magnify:.12*r,dispersion:.12*r,blurCenter:E(.35,4,a),blurEdge:E(2.2,4,a),frost:a},cursorLight:!0,pointerLight:!0,reflection:{height:o,paint:(t,n)=>{Be(t,document.body,{left:f.left-16,top:f.top-s,width:i.offsetWidth+32,height:i.offsetHeight+s+l},n,{skip:t=>t===e||t.hasAttribute(`data-glass-skip`),onStale:()=>{P.dirty=!0,c.wake()}})}},screenX:f.left+ie.x,screenY:f.top+ae.x}},drawn:()=>{!d||`glassMoving`in i.dataset||(i.dataset.glassMoving=``,i.dataset.glassTraveling=``)},lost:()=>{clearTimeout(x),clearTimeout(S),m=!1,h=-1,_=v=null,N()}},F=()=>{let e=i.querySelector(`[data-glass-highlight]`),t=e?.parentElement;if(!e||!t)return null;let n=i.getBoundingClientRect(),r=t.getBoundingClientRect();if(r.width<2||r.height<2)return null;let a=c.resolveColor(getComputedStyle(e).backgroundColor);ee=[a[0],a[1],a[2]];let o=c.resolveColor(oe(i.parentElement));w=[o[0],o[1],o[2]];let s=c.resolveColor(getComputedStyle(i).backgroundColor);te=[E(o[0],s[0],s[3]),E(o[1],s[1],s[3]),E(o[2],s[2],s[3])];let l=getComputedStyle(t);d||(T=l.color);let u=ft(e,r.width,r.height);(l.overflowX!==`visible`||l.overflowY!==`visible`)&&(u=Math.max(u,ft(t,r.width,r.height)));let f=r.width,p=r.height;return{x:r.left-n.left+f/2,y:r.top-n.top+p/2,w:f,h:p,r:u>=Math.min(f,p)/2-.5?null:u}},_e=e=>{let t=T,n=u,r=F();r&&n&&Math.abs(r.x-n.x)<.5&&Math.abs(r.y-n.y)<.5&&Math.abs(r.w-n.w)<.5&&Math.abs(r.h-n.h)<.5&&r.r===n.r||(y&&(y=b=!1,clearTimeout(S),C?.cancel(),C=null),!e||g||!r||!n||!P.visible||l.matches?(u=r,d&&!m&&N()):(T=t,ge(),u=r,c.wake()))};o.current=_e,_e(!1);let ve=0,ye=0,be=!1,xe=e=>e.clientX-i.getBoundingClientRect().left,I=e=>e.clientY-i.getBoundingClientRect().top,Se=()=>{if(x=0,!m||d||!u||!P.visible)return;let e=de();if(!e.length)return;let t=_??ve,n=v??ye,r=me(t,n,e);if(!r)return;j(M(t,n,e,r,u.r)),A.x=A.v=0,le.x=1,le.v=0,y=d=!0,_=t,v=n;let a=i.querySelector(`[data-glass-highlight]`);C=a?.animate([{opacity:getComputedStyle(a).opacity},{opacity:0}],{duration:140,easing:`ease-out`,fill:`both`})??null,c.wake()},Ce=()=>{S=0,y&&!m&&(b=!0,C?.reverse(),c.wake())},we=e=>{if(e.pointerId!==h)return;let t=xe(e),n=I(e);!be&&Math.abs(f?n-ye:t-ve)<4||(be=!0,f?v=n:_=t,x&&(clearTimeout(x),Se()),c.wake())},L=e=>{if(e.pointerId===h){if(h=-1,removeEventListener(`pointermove`,we),removeEventListener(`pointerup`,L),removeEventListener(`pointercancel`,L),clearTimeout(x),x=0,m=!1,be&&(_!==null||v!==null)&&e.type===`pointerup`){let e=me(_??ie.x,v??ae.x);e&&!e.el.querySelector(`[data-glass-highlight]`)?(e.el.dispatchEvent(new MouseEvent(`mousedown`,{bubbles:!0,cancelable:!0,button:0})),e.el.click()):y=!1}y&&(e.type===`pointercancel`?Ce():S=window.setTimeout(Ce,dt)),_=v=null,c.wake()}},Te=e=>{if(g=!1,e.button!==0||h!==-1||l.matches||!u||!P.visible)return;let t=e.target instanceof Element?e.target.closest(`[role="radio"], [role="tab"]`):null;t&&(clearTimeout(x),clearTimeout(S),b&&N(),pe(),m=!0,h=e.pointerId,be=!1,ve=xe(e),ye=I(e),!d&&!t.querySelector(`[data-glass-highlight]`)&&!t.matches(`:disabled, [aria-disabled="true"], [data-disabled]`)?x=window.setTimeout(Se,ut):ge(),addEventListener(`pointermove`,we),addEventListener(`pointerup`,L),addEventListener(`pointercancel`,L),c.wake())},Ee=()=>{g=!0},De=e=>{h!==-1&&e.preventDefault()};i.addEventListener(`pointerdown`,Te),i.addEventListener(`keydown`,Ee,{capture:!0}),i.addEventListener(`dragstart`,De);let Oe=i.style.touchAction;pe();let R=new MutationObserver(()=>pe());R.observe(i,{attributes:!0,attributeFilter:[`aria-orientation`,`data-orientation`]});let z=new IntersectionObserver(([e])=>{P.visible=e.isIntersecting});z.observe(i);let B=new ResizeObserver(()=>{pe(),d||_e(!1)});return B.observe(i),c.add(P),()=>{c.remove(P),s.clearRect(0,0,e.width,e.height),z.disconnect(),B.disconnect(),R.disconnect(),i.removeEventListener(`pointerdown`,Te),i.removeEventListener(`keydown`,Ee,{capture:!0}),i.removeEventListener(`dragstart`,De),removeEventListener(`pointermove`,we),removeEventListener(`pointerup`,L),removeEventListener(`pointercancel`,L),clearTimeout(x),clearTimeout(S),C?.cancel(),i.style.touchAction=Oe,o.current=null,delete i.dataset.glassMoving,delete i.dataset.glassTraveling}},[n,t]),(0,i.useEffect)(()=>{o.current?.(!0)},[e]),(0,K.jsxs)(K.Fragment,{children:[(0,K.jsx)(it,{}),(0,K.jsx)(`canvas`,{ref:r,"aria-hidden":!0,style:{position:`absolute`,zIndex:30,maxWidth:`none`,pointerEvents:`none`,width:0,height:0}})]})}export{O as A,p as C,E as D,ue as E,oe as M,C as N,re as O,y as S,D as T,f as _,nt as a,u as b,Z as c,Be as d,ze as f,v as g,T as h,Q as i,a as j,ie as k,$e as l,c as m,at as n,it as o,o as p,tt as r,et as s,_t as t,Je as u,ne as v,ee as w,d as x,te as y};