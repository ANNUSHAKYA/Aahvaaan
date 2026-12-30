/** Two paintings that move: the marigold toran and the lake. Each is one picture and one small shader. */

export const TORAN_SHADER = `uniform sampler2D t0;uniform float t,W,k,hx,ha,A;
vec4 at(vec2 p){float m=abs(mod(p.x+1.,2.)-1.);return p.y<0.||p.y>1.?vec4(0.):texture2D(t0,vec2(m,p.y));}
void main(){
  vec2 p=vec2((v.x-.5)*W+.5,v.y*A);
  float d=pow(clamp(p.y-.06,0.,1.),1.45);
  float s=(sin(t*.85+p.x*4.)*.012+sin(t*1.9+p.x*9.)*.004+k)*d;
  s+=ha*exp(-pow((p.x-hx)*5.,2.))*d;
  p.x-=s;
  p.y-=sin(t*1.1+p.x*5.)*.006*d;
  vec4 c=at(p);
  float q=at(p-vec2(.006,.02)).a*.17;
  gl_FragColor=c+vec4(vec3(.42,.24,.12)*q,q)*(1.-c.a);
}`;

/** Evening falls on the lake: d goes from day (0) to dusk (1). The second picture marks lamps, water and lanterns. */
export const LAKE_SHADER = `uniform sampler2D t0,t1;uniform float t,d;
float n(vec2 p){return sin(p.x*21.+t*1.1+sin(p.y*47.-t*.8)*1.4)*.5+sin(p.y*150.-t*2.1+p.x*9.)*.5;}
void main(){
  vec3 m=texture2D(t1,v).rgb;
  vec2 p=v;
  p.x+=m.b*m.b*sin(t*.9+floor(v.x*13.)*1.7)*.009;
  float w=m.g;
  p.x+=w*n(v)*.0045*(1.+(v.y-.7)*3.);
  p.y+=w*sin(v.y*190.-t*1.7+v.x*16.)*.0012;
  vec3 c=texture2D(t0,p).rgb,o=c;
  float L=texture2D(t1,p).r,H=0.;
  for(int i=0;i<8;i++){
    float a=float(i)*.785;
    vec2 e=vec2(cos(a),sin(a)*.78);
    H+=texture2D(t1,v+e*.022).r*.6+texture2D(t1,v+e*.05).r*.4;
  }
  H/=8.;
  float g=smoothstep(.0,.62,v.y);
  vec3 e=mix(vec3(.50,.47,.70),vec3(.96,.66,.55),g);
  e=mix(e,vec3(.60,.50,.62),smoothstep(.6,1.,v.y));
  vec3 k=c*e;
  float f=.92+.05*sin(t*7.+v.x*30.)+.03*sin(t*13.+v.y*20.);
  k+=vec3(1.,.60,.20)*(L*.95*(.45+c*.7)+H*.34)*f;
  float y=.80-(v.x-.5)*.30;
  vec2 r=vec2(p.x+n(v*1.3)*.008,y-(v.y-y)*.92);
  k+=vec3(1.,.56,.2)*texture2D(t1,r).r*w*.42*step(y,v.y)*f;
  gl_FragColor=vec4(mix(o,k,d),1.);
}`;

/** Draws pictures on a canvas through one small shader. Returns null where WebGL is missing. */
export function shaderCanvas(canvas, sources, fragment) {
  const win = canvas.ownerDocument.defaultView;
  const gl = canvas.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false });
  if (!gl) return null;
  let program;
  let places = {};
  let live = false;
  const compile = (type, source) => {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    return shader;
  };
  const pictures = sources.map((src) => {
    const image = new win.Image();
    image.src = src;
    return image;
  });
  const init = () => {
    if (gl.isContextLost()) return;
    program = gl.createProgram();
    gl.attachShader(
      program,
      compile(
        gl.VERTEX_SHADER,
        'attribute vec2 p;varying vec2 v;void main(){v=vec2(p.x,1.-p.y);gl_Position=vec4(p*2.-1.,0.,1.);}',
      ),
    );
    gl.attachShader(program, compile(gl.FRAGMENT_SHADER, `precision highp float;varying vec2 v;${fragment}`));
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;
    gl.useProgram(program);
    places = {};
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW);
    const corner = gl.getAttribLocation(program, 'p');
    gl.enableVertexAttribArray(corner);
    gl.vertexAttribPointer(corner, 2, gl.FLOAT, false, 0, 0);
    pictures.forEach((image, i) => {
      gl.activeTexture(gl.TEXTURE0 + i);
      gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.uniform1i(gl.getUniformLocation(program, `t${i}`), i);
    });
    live = true;
  };
  canvas.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
    live = false;
  });
  canvas.addEventListener('webglcontextrestored', init);
  return {
    ready: Promise.all(pictures.map((image) => image.decode())).then(init, () => {}),
    draw(values) {
      if (!live) return;
      const sharp = Math.min(2, win.devicePixelRatio || 1);
      const w = Math.round(canvas.clientWidth * sharp);
      const h = Math.round(canvas.clientHeight * sharp);
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      gl.viewport(0, 0, w, h);
      Object.entries(values).forEach(([name, value]) => {
        places[name] ??= gl.getUniformLocation(program, name);
        gl.uniform1f(places[name], value);
      });
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    },
  };
}
