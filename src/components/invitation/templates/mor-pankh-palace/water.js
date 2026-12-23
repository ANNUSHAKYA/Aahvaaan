/**
 * Lake surface drawn with WebGL: it mirrors the palace and ripples under a finger.
 * Without WebGL the CSS gradient behind the canvas shows instead.
 */
import { ART } from './content';

export function createWater(c, pal, ratio) {
  const gl = c.getContext('webgl', { alpha: false, antialias: false, powerPreference: 'low-power' });
  if (!gl) return { fit() {}, draw() {}, drop() {} };
  const sh = (t, s) => {
      const o = gl.createShader(t);
      gl.shaderSource(o, s);
      gl.compileShader(o);
      return o;
    },
    p = gl.createProgram();
  gl.attachShader(
    p,
    sh(gl.VERTEX_SHADER, 'attribute vec2 a;varying vec2 v;void main(){v=vec2(a.x*.5+.5,.5-a.y*.5);gl_Position=vec4(a,0,1);}'),
  );
  gl.attachShader(
    p,
    sh(
      gl.FRAGMENT_SHADER,
      `precision highp float;varying vec2 v;uniform vec2 S;uniform vec4 P;uniform float t,lit;uniform vec3 R[6];uniform sampler2D T;
 float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);vec4 h=fract(sin(vec4(dot(i,vec2(127.1,311.7)),dot(i+vec2(1,0),vec2(127.1,311.7)),dot(i+vec2(0,1),vec2(127.1,311.7)),dot(i+vec2(1,1),vec2(127.1,311.7))))*43758.5);return mix(mix(h.x,h.y,f.x),mix(h.z,h.w,f.x),f.y);}
 void main(){vec2 q=v*S;float d=v.y;float k=1./(.12+d);
  float w=n(vec2(q.x*.012*k*.6,q.y*.16*k*.5+t*.9))-.5+.5*(n(vec2(q.x*.03*k*.5-t*.4,q.y*.3*k*.5-t*.6))-.5);
  float rp=0.;for(int i=0;i<6;i++){float a=t-R[i].z;if(a>0.&&a<3.5){vec2 e=(q-R[i].xy)*vec2(1.,2.6);float l=length(e);rp+=sin(l*.09-a*8.)*exp(-pow((l-a*95.)*.022,2.))*exp(-a*.9);}}
  float ox=(w*(6.+46.*d)+rp*16.),oy=w*(4.+30.*d)+rp*12.;
  vec3 c=mix(vec3(.075,.42,.45),vec3(.012,.15,.20),smoothstep(0.,1.,d));c+=vec3(.05,.10,.10)*w*(1.-d);
  vec2 u=vec2((q.x+ox-P.x)/P.z,1.-(q.y*.86+oy)/P.w);
  if(u.x>0.&&u.x<1.&&u.y<.985&&u.y>0.){vec4 m=texture2D(T,u);c=mix(c,m.rgb*mix(vec3(.55,.62,.62),vec3(1.05,.9,.72),lit),m.a*(.82-.45*d)*smoothstep(0.,.13,u.x)*smoothstep(1.,.87,u.x));}
  float g=exp(-pow((q.x-S.x*.5+ox*1.5)/(P.z*(.12+.10*d)),2.))*(1.-d);c+=vec3(1.,.68,.28)*g*lit*(.30+.7*smoothstep(.12,.42,w));
  c+=vec3(1.,.85,.55)*(smoothstep(.40,.62,w)*.16*(1.-d)+max(rp,0.)*.16)*(.35+.65*lit);
  gl_FragColor=vec4(c,1.);}`,
    ),
  );
  gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) return { fit() {}, draw() {}, drop() {} };
  gl.useProgram(p);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.bindAttribLocation(p, 0, 'a');
  gl.vertexAttribPointer(gl.getAttribLocation(p, 'a'), 2, gl.FLOAT, false, 0, 0);
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4));
  const im = new Image();
  im.onload = () => {
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im);
    for (const [a, b] of [
      [10242, 33071],
      [10243, 33071],
      [10240, 9729],
      [10241, 9729],
    ])
      gl.texParameteri(gl.TEXTURE_2D, a, b);
  };
  im.src = `${ART}/reflection.webp`;
  const U = Object.fromEntries(['S', 'P', 't', 'lit', 'R'].map((n) => [n, gl.getUniformLocation(p, n)])),
    R = new Float32Array(18).fill(-99);
  let k = 0,
    w,
    h;
  return {
    fit() {
      w = c.clientWidth;
      h = c.clientHeight;
      const q = Math.min(ratio(), 1.25);
      c.width = w * q;
      c.height = h * q;
      const pw = pal.offsetWidth,
        ph = pal.offsetHeight || pw * 0.206;
      gl.viewport(0, 0, c.width, c.height);
      gl.uniform2f(U.S, w, h);
      gl.uniform4f(U.P, (w - pw) / 2, 0, pw, ph);
    },
    draw(t, l) {
      if (gl.isContextLost()) return;
      gl.uniform1f(U.t, t);
      gl.uniform1f(U.lit, l);
      gl.uniform3fv(U.R, R);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
    drop(x, y, t) {
      R.set([x, y, t], k * 3);
      k = (k + 1) % 6;
    },
  };
}
