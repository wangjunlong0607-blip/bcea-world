// Two looks for the finished picture. comic: ink outlines, flat colour, dots in the shade. film: soft glow around light, gentle grading.
import * as THREE from "../vendor/three.js";
const GRADE = `vec3 grade(vec3 a,vec2 u){float l=dot(a,vec3(.299,.587,.114));a=mix(vec3(l),a,1.1);a=mix(a,a*a*(3.-2.*a),.22);a+=vec3(-.012,-.004,.028)*(1.-smoothstep(0.,.5,l));a*=mix(vec3(1.),vec3(1.025,1.,.96),smoothstep(.45,1.,l));return a*(1.-.26*smoothstep(.45,1.05,length((u-.5)*vec2(1.25,1.1))));}`, VERT = "varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}";
export class Comic {
  constructor(renderer, samples) {
    this.r = renderer; this.size = new THREE.Vector2(); this.rt = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples }); this.rt.depthTexture = new THREE.DepthTexture(4, 4);
    this.u = { c: { value: this.rt.texture }, d: { value: this.rt.depthTexture }, px: { value: new THREE.Vector2() }, near: { value: .1 }, far: { value: 1 }, ink: { value: 1 }, wipe: { value: 2 }, dot: { value: 6 } };
    const m = new THREE.ShaderMaterial({ uniforms: this.u, depthTest: false, depthWrite: false, vertexShader: "varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}", fragmentShader: `
      ${GRADE} varying vec2 v; uniform sampler2D c,d; uniform vec2 px; uniform float near,far,ink,wipe,dot;
      float z(vec2 u){float q=texture2D(d,u).x*2.-1.;return 2.*near*far/(far+near-q*(far-near));}
      float l(vec3 a){return clamp(dot_(a),0.,1.);} 
      void main(){
        vec4 src=texture2D(c,v);vec3 raw=src.rgb;float draw=smoothstep(.2,.8,src.a);gl_FragColor=vec4(raw,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
        vec3 plain=grade(gl_FragColor.rgb,v);plain=mix(pow(clamp(raw,0.,1.),vec3(.4545)),plain,draw);
        float Z=z(v),e=0.,g=0.;vec2 o[4];o[0]=vec2(1.,0.);o[1]=vec2(0.,1.);o[2]=vec2(1.,1.);o[3]=vec2(1.,-1.);float w=1.15*mix(1.5,.75,smoothstep(8.,60.,Z));
        vec3 A=raw;for(int i=0;i<4;i++){vec2 s=o[i]*px*w;float a=z(v+s),b=z(v-s);e=max(e,abs(a+b-2.*Z)/(Z*.02+.06));vec3 p=texture2D(c,v+s).rgb,q=texture2D(c,v-s).rgb;p=p/(1.+p);q=q/(1.+q);g=max(g,length(p-q));}
        float line=max(smoothstep(.9,2.2,e),smoothstep(.2,.42,g)*.85)*(1.-smoothstep(140.,420.,Z))*draw;
        float L=dot_(plain);float steps=5.;float P=floor(L*steps+.5)/steps;vec3 flat_=plain*mix(1.,P/max(L,.04),.62);
        float G=dot_(flat_);flat_=mix(vec3(G),flat_,1.32);flat_=mix(flat_,flat_*vec3(1.03,1.,.94),.8);
        vec2 f=gl_FragCoord.xy;f=mat2(.7071,-.7071,.7071,.7071)*f/dot;float r=length(fract(f)-.5);float shade=1.-smoothstep(.2,.62,L);float dots=smoothstep(r-.09,r+.09,shade*.62);
        flat_=mix(flat_,flat_*vec3(.58,.56,.74),dots*step(.04,shade)*.8*draw);
        vec3 comic=mix(flat_,vec3(.09,.09,.13),line);
        float R=length((v-.5)*vec2(px.y/px.x,1.));float k=ink*smoothstep(wipe-.02,wipe+.02,R+ .0)+ink*step(1.9,wipe);k=clamp(k,0.,1.);
        gl_FragColor=vec4(mix(plain,comic,k),1.);
        gl_FragColor.rgb=mix(gl_FragColor.rgb,vec3(.09,.09,.13),(1.-smoothstep(.0,.012,abs(R-wipe)))*step(wipe,1.8)*ink);
      }`.replace("float l(vec3 a){return clamp(dot_(a),0.,1.);} ", "float dot_(vec3 a){return a.r*.299+a.g*.587+a.b*.114;}") });
    this.scene = new THREE.Scene(); this.q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), m); this.q.frustumCulled = false; this.scene.add(this.q); this.cam = new THREE.Camera();
    // film look: what is bright spreads a little light, at a quarter of the size
    const pass = (fragmentShader, uniforms) => { const q = new THREE.Mesh(this.q.geometry, new THREE.ShaderMaterial({ uniforms, depthTest: false, depthWrite: false, vertexShader: VERT, fragmentShader })); q.frustumCulled = false; const s = new THREE.Scene(); s.add(q); return { s, u: uniforms }; }, small = () => new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, depthBuffer: false });
    this.a = small(); this.b = small(); this.glow = 1;
    this.bright = pass("varying vec2 v;uniform sampler2D c;uniform vec2 px;void main(){vec3 s=vec3(0.);for(int i=0;i<4;i++){vec4 q=texture2D(c,v+vec2(i<2?-1.:1.,(i==0||i==2)?-1.:1.)*px);vec3 a=min(q.rgb,6.)*q.a;float l=max(a.r,max(a.g,a.b));s+=a*smoothstep(.95,1.9,l);}gl_FragColor=vec4(s*.25,1.);}", { c: { value: this.rt.texture }, px: this.u.px });
    this.blur = pass("varying vec2 v;uniform sampler2D c;uniform vec2 d;void main(){vec3 s=texture2D(c,v).rgb*.17;float w[6];w[0]=.15;w[1]=.115;w[2]=.075;w[3]=.042;w[4]=.021;w[5]=.012;for(int i=0;i<6;i++){vec2 o=d*(float(i)+1.)*1.6;s+=(texture2D(c,v+o).rgb+texture2D(c,v-o).rgb)*w[i];}gl_FragColor=vec4(s,1.);}", { c: { value: null }, d: { value: new THREE.Vector2() } });
    this.last = pass(`${GRADE} varying vec2 v;uniform sampler2D c,b;uniform float k;void main(){vec4 q=texture2D(c,v);vec3 g=texture2D(b,v).rgb*k;gl_FragColor=vec4(q.rgb+g,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      vec3 p=grade(gl_FragColor.rgb,v);p=mix(pow(clamp(q.rgb,0.,1.),vec3(.4545)),p,smoothstep(.2,.8,q.a));gl_FragColor=vec4(p,1.);}`, { c: { value: this.rt.texture }, b: { value: this.b.texture }, k: { value: .6 } });
  }
  film(scene, camera) {
    const r = this.r; this.fit(); r.setRenderTarget(this.rt); r.render(scene, camera); const go = (p, t) => { r.setRenderTarget(t); r.render(p.s, this.cam); }, u = this.blur.u; go(this.bright, this.a);
    u.c.value = this.a.texture; u.d.value.set(1 / this.a.width, 0); go(this.blur, this.b); u.c.value = this.b.texture; u.d.value.set(0, 1 / this.a.height); go(this.blur, this.a); u.c.value = this.a.texture; u.d.value.set(2.2 / this.a.width, 0); go(this.blur, this.b); u.c.value = this.b.texture; u.d.value.set(0, 2.2 / this.a.height); go(this.blur, this.a);
    this.last.u.b.value = this.a.texture; this.last.u.k.value = .7 * this.glow; go(this.last, null);
  }
  fit() {
    const s = this.r.getDrawingBufferSize(this.size); if (this.rt.width !== s.x || this.rt.height !== s.y) { this.rt.setSize(s.x, s.y); for (const t of [this.a, this.b]) t.setSize(Math.ceil(s.x / 4), Math.ceil(s.y / 4)); this.u.px.value.set(1 / s.x, 1 / s.y); this.u.dot.value = Math.max(4, s.y / 150); }
  }
  render(scene, camera) {
    this.fit();
    this.u.near.value = camera.near; this.u.far.value = camera.far; this.r.setRenderTarget(this.rt); this.r.render(scene, camera); this.r.setRenderTarget(null); this.r.render(this.scene, this.cam);
  }
}
