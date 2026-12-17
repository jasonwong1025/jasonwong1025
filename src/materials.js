import * as T from 'three';

const vertexShader = /* glsl */ `
  varying vec3 n, eye, pos;
  varying vec2 st;
  void main(){
    vec4 p = modelViewMatrix * vec4(position,1.);
    eye = -p.xyz;
    n = normalMatrix * normal;
    pos = position;
    st = uv;
    gl_Position = projectionMatrix * p;
  }
`;

// Colours in these shaders are authored directly in display space.
const studio = /* glsl */ `
  varying vec3 n, eye, pos;
  varying vec2 st;
  float gleam(vec3 r,vec3 l,float e){
    return pow(max(dot(r,normalize(l)),0.),e);
  }
  float grain(vec3 p){
    vec3 a = fract(p * vec3(.1031,.1030,.0973));
    a += dot(a, a.yxz + 33.33);
    return fract((a.x + a.y) * a.z);
  }
  vec3 brass(vec3 N,vec3 V){
    vec3 R = reflect(-V,N);
    float grazing = pow(1.-abs(dot(N,V)),3.);
    // Long softboxes on the left and right give the turned edges moving reflections.
    float sweep = sin(R.y*8.+R.x*3.5+R.z*2.);
    float side = sin(R.x*6.-R.z*4.+R.y*3.);
    float key = .35 + .28*N.y - .13*N.x + .15*sin(9.*R.x+R.z*4.);
    key += .36*smoothstep(-.2,.95,sweep) + .18*side;
    vec3 c = mix(vec3(.105,.053,.028),vec3(.99,.694,.341),clamp(key,0.,1.));
    c *= .88 + .18*grain(pos*260.) + .025*cos(pos.y*1250.);
    c += vec3(1.,.84,.55) * (.5*pow(max(sweep,0.),26.) + .38*pow(max(side,0.),40.));
    c += vec3(1.,.95,.76) * (1.1*gleam(R,vec3(-.65,.9,.45),17.) + .7*gleam(R,vec3(.8,-.32,.7),38.));
    c += vec3(.43,.59,.78) * gleam(R, vec3(.65,.66,-.7),9.);
    return c + vec3(.53,.45,.31)*grazing;
  }
`;

function material(code, uniforms = {}, options = {}) {
  return new T.ShaderMaterial({ vertexShader, fragmentShader: studio + code, uniforms, ...options });
}

export function alloy(tint = [1, 1, 1]) {
  return material(
    `
    uniform vec3 tint;
    void main(){
      vec3 N = normalize(n)*(gl_FrontFacing?1.:-1.);
      gl_FragColor = vec4(brass(N,normalize(eye))*tint,1.);
    }
  `,
    { tint: { value: new T.Vector3(...tint) } },
    { side: T.DoubleSide },
  );
}

// Painted in polar order. The same dial wraps around a cylinder or lies on an annulus.
export function engraving(roman = false) {
  const canvas = document.createElement('canvas');
  canvas.width = 4096;
  canvas.height = roman ? 112 : 64;
  const ctx = canvas.getContext('2d');
  const h = canvas.height;
  ctx.fillStyle = 'black';
  ctx.fillRect(0, 0, 4096, h);
  ctx.fillStyle = 'white';
  ctx.fillRect(0, 3, 4096, 2);
  ctx.fillRect(0, h - 5, 4096, 2);
  const numbers = ['XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'];
  ctx.font = roman ? '68px Georgia' : 'bold 31px Georgia';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  for (let i = 0; i < 360; i++) {
    const x = (i / 360) * 4096;
    const length = i % 10 === 0 ? 0.28 : i % 5 === 0 ? 0.21 : 0.105;
    const weight = i % 5 === 0 ? 4 : 2;
    ctx.fillRect(x - weight / 2, h - 5 - h * length, weight, h * length);
    if (roman) ctx.fillRect(x - weight / 2, 5, weight, h * length * 0.58);
    if (i % (roman ? 30 : 10) === 0) {
      ctx.fillText(roman ? numbers[i / 30] : String(i), x, h * 0.423);
      if (i === 0) ctx.fillText(roman ? 'XII' : '0', 4096, h * 0.423);
    } else if (roman && i % 5 === 0) {
      ctx.save();
      ctx.translate(x, h * 0.43);
      ctx.rotate(Math.PI / 4);
      const size = i % 15 === 0 ? 15 : 5;
      ctx.fillRect(-size / 2, -size / 2, size, size);
      ctx.restore();
    }
  }
  const map = new T.CanvasTexture(canvas);
  map.wrapS = T.RepeatWrapping;
  map.anisotropy = 4;
  return material(
    `
    uniform sampler2D dial;
    uniform bool enamel;
    void main(){
      vec3 V=normalize(eye);
      vec3 N=normalize(n)*(gl_FrontFacing?1.:-1.);
      vec3 metal=brass(N,V);
      float edge=pow(1.-abs(dot(N,V)),2.);
      float ink=texture2D(dial,st).r;
      float fall=.7+.24*sin(atan(pos.y,pos.x)*5.+1.8*N.x)+.1*sin(st.x*126.);
      vec3 blue=vec3(.031,.071,.117)+metal*.08+edge*.17;
      vec3 gold=metal*fall+.14*vec3(.95,.68,.3);
      vec3 c=enamel?mix(blue,gold*1.28+vec3(.34,.27,.16),ink):mix(gold,blue*.4,ink);
      gl_FragColor=vec4(c,1.);
    }
  `,
    { dial: { value: map }, enamel: { value: roman } },
    { side: T.DoubleSide },
  );
}

export function porcelain(lights, mask) {
  return material(
    `
    uniform sampler2D night, sea;
    float land(vec2 p){return 1.-smoothstep(.15,.78,texture2D(sea,p).r);}
    void main(){
      vec3 N=normalize(n), V=normalize(eye), R=reflect(-V,N);
      float lambert=dot(N,normalize(vec3(-.83,.67,.38)));
      float shade=.55+.45*lambert;
      float edge=1.-max(dot(N,V),0.);
      vec3 atlas=texture2D(night,st).rgb;
      float cities=clamp((atlas.r-.17)*3.2,0.,1.);
      float continent=land(st);
      vec2 d=vec2(.00047,.00092);
      float coast=abs(land(st-d)-land(st+d)) + abs(land(st+vec2(-d.x,d.y))-land(st+vec2(d.x,-d.y)));
      float textureDetail=atlas.b*2.+.25*grain(pos*250.);
      vec3 lapis=mix(vec3(.009,.025,.062),vec3(.052,.25,.385),pow(shade,2.));
      lapis+=vec3(.102,.16,.18)*textureDetail*shade;
      vec3 leaf=mix(vec3(.09,.071,.051),vec3(.8,.565,.28),textureDetail*shade);
      leaf+=.38*brass(N,V)*textureDetail;
      vec3 col=mix(lapis,leaf,continent);
      vec2 grid=st*vec2(24.,12.);
      vec2 aa=abs(fract(grid-.5)-.5)/max(fwidth(grid),vec2(.001));
      col+=vec3(.76,.7,.47)*.23*(1.-smoothstep(0.,.8,min(aa.x,aa.y)));
      col+=vec3(.54,.422,.21)*min(1.,coast)*(.45+.55*shade);
      col+=vec3(1.05,.778,.348)*cities;
      col+=vec3(.72,.88,1.)*(.7*gleam(R,vec3(-.44,1.,.23),14.)+.29*gleam(R,vec3(-.44,1.,.23),102.));
      col+=mix(vec3(.07,.25,.48),vec3(.7,.85,1.),shade)*pow(edge,2.);
      col+=vec3(1.,.78,.42)*pow(edge,5.)*.95;
      gl_FragColor=vec4(col,1.);
    }
  `,
    { night: { value: lights }, sea: { value: mask } },
  );
}

export function lunar(map) {
  return material(
    `
    uniform sampler2D albedo;
    void main(){
      vec3 N=normalize(n);
      float key=smoothstep(-.24,.74,dot(N,normalize(vec3(-.94,.67,.22))));
      float textureDetail=texture2D(albedo,st).r;
      float edge=1.-max(dot(N,normalize(eye)),0.);
      vec3 col=(.08+1.48*textureDetail)*mix(vec3(.07,.112,.17),vec3(1.,.93,.78),key);
      gl_FragColor=vec4(col+pow(edge,3.)*vec3(.47,.49,.51),1.);
    }
  `,
    { albedo: { value: map } },
  );
}

export function shimmer(size, color, strength, rays = false) {
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const g = c.getContext('2d');
  const grad = g.createRadialGradient(128, 128, 0, 128, 128, 128);
  for (const [p, a] of [
    [0, 1],
    [0.055, 0.83],
    [0.16, 0.46],
    [0.4, 0.14],
    [0.7, 0.035],
    [1, 0],
  ])
    grad.addColorStop(p, 'rgba(255,255,255,' + a + ')');
  g.fillStyle = grad;
  g.fillRect(0, 0, 256, 256);
  if (rays) {
    g.translate(128, 128);
    g.fillStyle = 'white';
    for (let i = 0; i < 4; i++) {
      g.beginPath();
      g.moveTo(-5, 0);
      g.quadraticCurveTo(-1, -8, 0, i % 2 ? -122 : -82);
      g.quadraticCurveTo(1, -8, 5, 0);
      g.fill();
      g.rotate(Math.PI / 2);
    }
  }
  const sprite = new T.Sprite(
    new T.SpriteMaterial({
      map: new T.CanvasTexture(c),
      color,
      transparent: true,
      opacity: strength,
      blending: T.AdditiveBlending,
      depthWrite: false,
    }),
  );
  sprite.scale.set(size, size, 1);
  return sprite;
}

export function crystal(inner, space, clock) {
  return material(
    `
    uniform bool inside;
    uniform sampler2D sky;
    uniform float time;
    void main(){
      vec3 N=normalize(n), V=normalize(eye);
      vec3 R=reflect(-V,N);
      float edge=1.-abs(dot(N,V));
      float k=smoothstep(-.15,.15,pos.y);
      if(inside){
        vec2 p=pos.xy*vec2(.21,.32)+vec2(.52,.16);
        p.x+=sin(time*.12)*.035;
        vec3 gas=texture2D(sky,p).rgb;
        vec3 glow=mix(vec3(1.,.63,.21),vec3(.16,.31,.7),k);
        vec3 base=mix(vec3(.52,.251,.076),vec3(.015,.036,.123),k);
        vec3 light=glow*(.4+gas.b)*(.4+.7*edge+.27*pos.x);
        gl_FragColor=vec4(base+light+gas*gas*.76,.97);
      }else{
        float rim=pow(edge,2.1);
        float line=pow(abs(sin(13.*edge)),8.)*edge;
        float reflectance=gleam(R,vec3(-.79,.62,.1),25.) + .35*gleam(R,vec3(.79,.32,-.5),36.);
        float strip=pow(max(0.,1.-abs(R.x+.88)),40.)*smoothstep(-.1,.6,R.y);
        float glint=gleam(R,vec3(-.81,.53,-.32),160.);
        float a=.08+.84*rim+.5*line+.26*reflectance+strip*.64+glint;
        vec3 edgeCol=mix(vec3(1.,.78,.53),vec3(.69,.85,1.),clamp(.5+.5*N.x,0.,1.));
        gl_FragColor=vec4(edgeCol+.21*line+reflectance*.18+glint,clamp(a,0.,1.));
      }
    }
  `,
    { inside: { value: inner }, sky: { value: space }, time: clock },
    { side: inner ? T.BackSide : T.FrontSide, transparent: !inner, depthWrite: inner },
  );
}

// Each folded piece of the envelope uses its own local paper coordinates.
// The gilt arcs share the same centre once the flap comes to rest.
export function stationery(kind) {
  return material(
    `
    uniform float panel, sealY;
    void main() {
      vec2 p = pos.xy;
      vec2 q = vec2(p.x, p.y+.105);
      float r = length(q);
      float a = atan(q.y,q.x);
      float edge = min(1.86-abs(p.x),1.1-abs(p.y));
      float seam = p.y+.24-.72*abs(p.x);
      float light = .48+.25*p.y-.14*p.x + .125*sin(p.x*3.+p.y);
      if(panel==1.) light -= .28;
      if(panel==2.) light += .20;
      vec3 paper = mix(vec3(.023,.052,.115),vec3(.157,.284,.486),clamp(light,.035,1.));
      paper += .042*(grain(pos*420.)-.5)+.021*(grain(pos*175.)-.5);
      paper += .012*cos(184.*p.x+46.*p.y);
      paper *= .82+.18*smoothstep(0.,.14,edge);
      float rim = max(1.-smoothstep(.002,.008,abs(edge-.062)),
                      1.-smoothstep(.001,.004,abs(edge-.095)));
      float arc = min(abs(r-1.03),min(abs(r-1.075),abs(r-1.65)));
      float ink = .5*(1.-smoothstep(.0005,.004,arc));
      ink += .38*step(.975,r)*step(r,1.03)*smoothstep(.98,1.,cos(96.*a));
      ink += .22*step(1.075,r)*smoothstep(.9985,1.,cos(24.*a));
      vec2 cell = floor(p*18.);
      float speck = length(fract(p*18.)-.5);
      ink += step(.938,grain(vec3(cell,1.)))*(1.-smoothstep(0.,.095,speck));
      vec3 N = normalize(n)*(gl_FrontFacing?1.:-1.);
      vec3 foil = brass(N,normalize(eye))*.7 + vec3(.46,.37,.26);
      vec3 col = mix(paper,foil,max(.87*rim,ink));
      if(panel < 2.) {
        col *= .61+.39*smoothstep(0.,.135,abs(seam));
      }
      float distanceToSeal = length(vec2(p.x,p.y-sealY));
      col *= .47+.53*smoothstep(.41,.59,distanceToSeal);
      gl_FragColor = vec4(col,1.);
    }
    `,
    { panel: { value: kind }, sealY: { value: -0.105 } },
    { side: T.DoubleSide },
  );
}
