import { STILL, VALLEY, VILLAGE } from './scenes.js';
import { W, H, TAU, clamp, lerp, rgb, hex, mix, noise, fbm, wash, poly, line, dot, rect, tooth } from './kit.js';

const lin = (v) => ((v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4), srgb = (v) => 255 * clamp(v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055);
const toLab = (c) => { const [r, g, b] = c.map(lin), l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b), m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b), s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b); return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s]; };
const fromLab = ([L, a, b]) => { const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3, m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3, s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3; return [4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s, -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s].map(srgb); };

export default {
  'oklab-perceptual-gradients': {
    make(k) {
      const pairs = [['#1746d1', '#ffd400'], ['#e0201b', '#00a884'], ['#7a1fd0', '#9ad11f'], ['#0a2fff', '#ffffff'], ['#ff3d00', '#0088ff']].map((p) => p.map(hex)), n = 220;
      return (c) => {
        rect(c, 0, 0, W, H, '#f0e6cf');
        pairs.forEach(([a, b], j) => {
          const A = toLab(a), B = toLab(b), y0 = 34 + j * 108;
          const Y = (i, e) => y0 + e * 84 + 15 * Math.sin(i / n * 5.2 + j * 0.9);
          poly(c, [...Array.from({ length: n + 1 }, (_, i) => [42 + i / n * 716, Y(i, 0) + 8]), ...Array.from({ length: n + 1 }, (_, i) => [758 - i / n * 716, Y(n - i, 1) + 8])], 'rgba(80,50,20,.16)');
          for (let i = 0; i < n; i++) { const t = i / (n - 1), col = k ? fromLab(mix(A, B, t)) : mix(a, b, t); poly(c, [[42 + i / n * 716, Y(i, 0)], [42 + (i + 1.6) / n * 716, Y(i + 1.6, 0)], [42 + (i + 1.6) / n * 716, Y(i + 1.6, 1)], [42 + i / n * 716, Y(i, 1)]], rgb(col)); }
        });
      };
    },
  },

  'chromatic-adaptation': {
    glsl: `${STILL}
vec3 render(vec2 uv){vec3 c=still(uv).rgb*.42;vec3 ill=vec3(1.42,.94,.5);c*=ill;if(!ON)return c;
 // Bradford cone response, scaled per cone from the tungsten white to the display white
 mat3 X=mat3(.4124,.2126,.0193,.3576,.7152,.1192,.1805,.0722,.9505),B=mat3(.8951,-.7502,.0389,.2664,1.7135,-.0685,-.1614,.0367,1.0296);mat3 M=B*X;vec3 g=(M*vec3(1.))/(M*ill);return max(inverse(M)*(M*c*g),0.)*1.05;}`,
  },

  'color-harmonization': {
    make(k, R) {
      const T = [28, 208]; // complementary sectors, 0.13 and 0.05 of the wheel wide
      const rot = (h, s, v) => { if (k) { const d = (a) => ((h - a + 540) % 360) - 180, i = Math.abs(d(T[0])) < Math.abs(d(T[1])) + 24 ? 0 : 1, half = i ? 11 : 24; h = T[i] + half * Math.tanh(d(T[i]) / 80); s *= 0.88; } const f = (n) => { const q = (n + h / 60) % 6; return v - v * s * Math.max(0, Math.min(q, 4 - q, 1)); }; return rgb([f(5) * 255, f(3) * 255, f(1) * 255]); };
      const houses = Array.from({ length: 13 }, (_, i) => ({ x: 20 + i * 60 + R() * 8, w: 52 + R() * 14, h: 120 + R() * 150, hue: (i * 137) % 360, s: 0.5 + R() * 0.28, v: 0.72 + R() * 0.2, rh: (i * 83 + 40) % 360, t: R() }));
      return (c) => {
        for (let i = 0; i < 60; i++) rect(c, 0, i * 7, W, 8, rot(lerp(285, 52, i / 60), 0.32, lerp(0.74, 0.97, i / 60)));
        dot(c, 610, 130, 46, rot(120, 0.35, 0.97));
        for (const [y, hu, v] of [[330, 200, 0.7], [370, 95, 0.62]]) { const p = [[0, 600]]; for (let x = 0; x <= 800; x += 10) p.push([x, y - 150 * fbm(x * 0.005 + hu, 1, 4) + 40]); p.push([800, 600]); poly(c, p, rot(hu, 0.42, v)); }
        for (const { x, w, h, hue, s, v, rh, t } of houses) {
          const y = 470 - h; rect(c, x, y, w, h, rot(hue, s, v)); rect(c, x + w * 0.7, y, w * 0.3, h, rot(hue, s + 0.08, v * 0.82));
          t < 0.6 ? poly(c, [[x - 5, y], [x + w / 2, y - 34 - t * 26], [x + w + 5, y]], rot(rh, 0.62, 0.6)) : rect(c, x - 4, y - 9, w + 8, 12, rot(rh, 0.62, 0.55));
          for (let yy = y + 16; yy < 440; yy += 34) for (const xx of [0.2, 0.6]) { rect(c, x + w * xx, yy, 11, 17, rot(48, 0.42, 0.97)); rect(c, x + w * xx - 4, yy, 4, 17, rot(rh + 120, 0.6, 0.55)); }
        }
        rect(c, 0, 470, W, 130, rot(190, 0.42, 0.56)); rect(c, 0, 470, W, 9, rot(30, 0.25, 0.8));
        for (const { x, w, h, hue, s, v } of houses) for (let i = 0; i < 9; i++) { c.globalAlpha = 0.5 - i * 0.045; rect(c, x + 4 * Math.sin(i * 2.1), 484 + i * 12, w, 6, rot(hue, s, v * 0.9)); } c.globalAlpha = 1;
        for (const [x, hu, y] of [[150, 340, 535], [430, 75, 556], [640, 265, 528]]) { poly(c, [[x - 44, y], [x + 44, y], [x + 30, y + 19], [x - 32, y + 19]], rot(hu, 0.7, 0.62)); rect(c, x - 2, y - 66, 4, 66, rot(30, 0.4, 0.35)); poly(c, [[x + 4, y - 64], [x + 42, y - 8], [x + 4, y - 8]], rot(hu + 150, 0.4, 0.95)); poly(c, [[x - 4, y - 54], [x - 30, y - 8], [x - 4, y - 8]], rot(hu + 200, 0.5, 0.85)); }
        // hue wheel: where every colour in the picture sits
        c.save(); c.translate(712, 88); dot(c, 0, 0, 62, 'rgba(250,244,228,.94)'); for (let a = 0; a < 360; a += 4) { c.strokeStyle = `hsl(${a} 62% 52%)`; c.lineWidth = 9; c.beginPath(); c.arc(0, 0, 50, a / 57.3, (a + 5) / 57.3); c.stroke(); }
        for (const q of houses) { let h = q.hue; if (k) { const d = (a) => ((h - a + 540) % 360) - 180, i = Math.abs(d(T[0])) < Math.abs(d(T[1])) + 24 ? 0 : 1; h = T[i] + (i ? 11 : 24) * Math.tanh(d(T[i]) / 80); } dot(c, Math.cos(h / 57.3) * 33, Math.sin(h / 57.3) * 33, 4.5, '#3b2b20'); } c.restore();
        tooth(c, R);
      };
    },
  },

  'warm-cool-separation': {
    glsl: `${VILLAGE}
vec3 render(vec2 uv){vec3 c=village(uv)*.75;float l=lum(c);float w=smoothstep(.015,.12,c.r-c.b*1.25);if(!ON)return mix(vec3(l)*vec3(1.05,1.,.93),c,.28);vec3 cool=l*vec3(.42,.86,1.75),warm=l*vec3(1.7,.86,.3);vec3 o=mix(mix(c,cool,.72),mix(c,warm,.5)*1.12,w);float g=0.;return o;}`,
  },

  'split-toning': {
    raw: true,
    glsl: `
vec3 scn(vec2 p){float hz=-.06;vec3 c=mix(vec3(.82),vec3(.36),smoothstep(hz,.5,p.y));c+=.2*smoothstep(.45,.75,fbm(vec2(p.x*2.,p.y*8.)+5.,5));float d=length(p-vec2(-.25,.06));c+=.5*exp(-d*7.);if(p.y<hz){float z=.12/(hz-p.y+.01);float w=noise(vec2(p.x*z*9.+3.,z*13.))*.6+.4*noise(vec2(p.x*z*24.,z*31.));c=vec3(mix(.2,.46,w));c+=.55*smoothstep(.55,.95,w)*exp(-abs(p.x+.25)*(4.+z*.6));}
 float px=p.x-.12;float pier=step(abs(p.y-hz-.012),.008)*step(-.18,px);if(pier>0.)c=vec3(.07);for(int i=0;i<14;i++){float x=-.16+.055*float(i);if(abs(px-x)<.0035&&p.y<hz+.01&&p.y>hz-.085)c=vec3(.06);}vec2 q=p-vec2(.33,hz+.02);float b=min(box2(q-vec2(0,.05),vec2(.075,.05)),max(abs(q.x)*.7+q.y-.158,.1-q.y));if(b<0.)c=vec3(q.x>.03?.045:.1)+.05*step(.1,q.y);if(box2(q-vec2(-.03,.055),vec2(.012,.016))<0.)c=vec3(.85);q=p-vec2(.08,hz+.02);if(min(box2(q-vec2(0,.022),vec2(.0045,.02)),length(q-vec2(0,.05))-.007)<0.)c=vec3(.03);
 q=p-vec2(-.46,-.17);float s=max(abs(q.y)-.018,abs(q.x)-.07+.8*max(-q.y,0.));if(s<0.)c=vec3(.05);if(abs(q.x)<.0025&&q.y>0.&&q.y<.17)c=vec3(.06);if(q.x>.006&&q.y>.03&&q.x<.065*(1.-(q.y-.03)/.14))c=vec3(.78);if(q.x<-.006&&q.y>.03&&-q.x<.045*(1.-(q.y-.03)/.12))c=vec3(.6);return c;}
vec3 render(vec2 uv){vec3 c=scn(uv);float l=sat(lum(c));l=l*l*(3.-2.*l)*.35+l*.65;if(!ON)return vec3(l);vec3 sh=vec3(.02,.16,.24),hi=vec3(1.,.86,.63);vec3 o=vec3(l);float ws=(1.-smoothstep(.0,.62,l)),wh=smoothstep(.38,1.,l);o=mix(o,sh+l*vec3(.55,.92,1.05),ws*.85);o=mix(o,hi*l*1.06,wh*.9);return o;}`,
  },

  'film-emulation': {
    raw: true,
    glsl: `
float car(vec2 q,out vec3 k){k=vec3(0);float b=min(box2(q,vec2(.2,.032))-.018,box2(q-vec2(-.012,.062),vec2(.1,.03))-.02);b=smin(b,box2(q-vec2(-.16,.012),vec2(.05,.026))-.012,.02);if(b<0.){k=vec3(.12,.42,.44)*(1.+5.*q.y);if(box2(q-vec2(-.012,.064),vec2(.09,.022))-.008<0.)k=vec3(.2,.27,.3)*(1.4+5.*q.x);if(abs(q.x+.012)<.004&&q.y>.03)k=vec3(.12,.4,.42);if(abs(q.y-.004)<.004)k=vec3(.95);if(abs(q.y+.035)<.006)k=vec3(.8);if(q.x>.195)k=vec3(1.9,1.6,1.1);}for(int s=-1;s<2;s+=2){float w=length(q-vec2(float(s)*.125,-.042));if(w<.037){k=vec3(.025);if(w<.019)k=vec3(.75);b=-1.;}}return b;}
vec3 scn(vec2 p){vec3 c=mix(vec3(.95,.76,.56),vec3(.2,.46,.86),smoothstep(-.08,.42,p.y));c=mix(c,vec3(1.35,1.15,1.),.75*smoothstep(.5,.75,fbm(p*vec2(2.6,6.)+vec2(2.,7.),5)));for(int i=0;i<3;i++){float f=float(i),m=-.05-.012*f+.17*max(fbm(vec2(p.x*(2.+f)+f*5.+2.,f),5)-.4,0.);if(p.y<m)c=mix(vec3(.48,.36,.5),vec3(.74,.38,.2),f/2.)*(.8+.35*fbm(p*vec2(30.,50.),3));}
 if(p.y<-.1){float z=.1/(-p.y-.04);c=mix(vec3(.86,.56,.3),vec3(.68,.38,.17),fbm(vec2(p.x*z*9.,z*11.),4));if(p.y<-.2&&p.y>-.31)c=vec3(.2,.19,.21)*(.9+.2*noise(p*vec2(60.,200.)));if(abs(p.y+.252)<.003&&fract(p.x*4.)<.6)c=vec3(.95,.75,.2);if(abs(p.y+.202)<.003||abs(p.y+.308)<.003)c=vec3(.85);}
 vec2 q=p-vec2(.4,-.02);float s=box2(q-vec2(0,.13),vec2(.11,.06))-.01;if(abs(abs(q.x)-.06)<.006&&q.y<.08&&q.y>-.16)c=vec3(.35,.3,.27);if(s<0.){c=vec3(.88,.16,.1);if(s>-.008)c=vec3(1.1,1.,.75);if(abs(q.y-.145)<.012&&abs(q.x)<.08&&fract(q.x*30.)<.62)c=vec3(1.15,1.05,.8);if(abs(q.y-.105)<.008&&abs(q.x)<.06&&fract(q.x*40.)<.6)c=vec3(1.,.8,.25);}
 for(int i=0;i<5;i++){float f=float(i),x=-.62+.27*f+.06*sin(f*4.),b=-.13-.02*sin(f*7.),h=.09+.05*h11(f);if(f==3.||f==4.)continue;vec2 w=p-vec2(x,b);float d=seg2(w,vec2(0),vec2(0,h))-.011;d=min(d,seg2(w,vec2(0,h*.4),vec2(.03,h*.45))-.007);d=min(d,seg2(w,vec2(.03,h*.45),vec2(.032,h*.75))-.007);d=min(d,seg2(w,vec2(0,h*.55),vec2(-.028,h*.58))-.006);d=min(d,seg2(w,vec2(-.028,h*.58),vec2(-.03,h*.85))-.006);if(d<0.)c=vec3(.16,.34,.16)*(1.+40.*w.x*.5);}
 vec3 k;q=p-vec2(-.12,-.205);if(length((q-vec2(.01,-.075))*vec2(1.,7.))<.23)c*=.45;if(car(q,k)<0.)c=k;return c;}
float hd(float x){float d=log(max(x,1e-4))/2.3026;return 1./(1.+exp(-(d+.52)*2.75));}
vec3 render(vec2 uv){vec3 c=scn(uv);if(!ON)return toSrgb(sat(c));
 // couplers bleed between layers, each layer has its own characteristic curve, then the print stock warms the toe
 mat3 M=mat3(.86,.06,.02,.12,.86,.1,.02,.08,.88);c=M*c*1.15;vec3 o=vec3(hd(c.r*1.1),hd(c.g*1.0),hd(c.b*.9));o=(o-.035)*1.13;o=mix(vec3(lum(o)),o,1.16);o=o*vec3(1.02,.985,.9)+vec3(.035,.03,.045);float r=length(uv);float g=(noise(uv*430.)+noise(uv*760.+9.)-1.);o+=g*.07*(4.*o*(1.-o)*.8+.2);return toSrgb(max(toLin(sat(o)),0.))*(1.-.16*r*r);}`,
  },

  'linear-workflow': {
    raw: true,
    glsl: `
vec3 render(vec2 uv){vec3 A[3]=vec3[3](vec3(1.,.13,.09),vec3(.12,.85,.25),vec3(.14,.28,1.));vec2 P[3]=vec2[3](vec2(0.,.17),vec2(-.155,-.1),vec2(.155,-.1));vec3 s=vec3(0);for(int i=0;i<3;i++){float d=length((uv-P[i])*vec2(1.,1.04));float m=smoothstep(.275,.255,d)*(1.-.35*d/.27);vec3 k=A[i]*m*.92;s+=ON?toLin(k):k;}
 float w=.04+.02*fbm(uv*vec2(14.,60.),3);vec3 base=vec3(w*1.15,w,w*.95);float pl=.5+.5*fbm(uv*30.,4);s*=.9+.12*pl;s+=ON?toLin(base*1.4):base;return ON?toSrgb(sat(s)):sat(s);}`,
  },

  'kubelka-munk-mixing': {
    raw: true,
    glsl: `
// seven-band K and S curves for two pigments; mixing happens in absorption/scattering, not in RGB
const float KB[7]=float[7](.12,.1,.32,.75,2.7,5.5,5.);const float SB[7]=float[7](.95,1.05,.7,.4,.22,.14,.12);
const float KY[7]=float[7](4.8,4.2,1.5,.1,.03,.02,.02);const float SY[7]=float[7](.2,.25,.55,.95,1.05,1.1,1.1);
vec3 band(int i){return vec3[7](vec3(.16,0.,.5),vec3(.0,.01,.95),vec3(-.12,.28,.42),vec3(-.14,.82,.02),vec3(.32,.62,-.03),vec3(.78,.05,0.),vec3(.4,-.02,0.))[i];}
vec3 km(float t){vec3 c=vec3(0),w=vec3(0);for(int i=0;i<7;i++){float K=mix(KB[i],KY[i],t),S=mix(SB[i],SY[i],t),q=K/S;float R=1.+q-sqrt(q*q+2.*q);c+=band(i)*R;w+=band(i);}return sat(c/w);}
float stroke(vec2 p,float y,float x0,float x1,float h,float s){float e=.022*(fbm(vec2(p.x*7.+s,s),4)-.5);float en=.05*fbm(vec2(p.y*46.+s,s),3);float a=smoothstep(h,h-.007,abs(p.y-y-e))*smoothstep(x0+en,x0+en+.02,p.x)*smoothstep(x1-en*1.6,x1-en*1.6-.03,p.x);float br=fbm(vec2(p.x*2.6+s,p.y*110.),4);return a*smoothstep(.12,.42,br+.55-.5*smoothstep(x1-.3,x1,p.x));}
vec3 render(vec2 uv){vec3 pap=vec3(.955,.925,.86)*(.975+.05*fbm(uv*90.,3));vec3 c=pap;vec3 B=km(0.),Y=km(1.);
 for(int i=0;i<5;i++){float t=float(i)/4.;float y=.36-.18*float(i);float x0=-.58+.02*sin(float(i)*3.),x1=.58+.02*cos(float(i)*2.);float m=stroke(uv,y,x0,x1,.066,float(i)*7.3);float u=smoothstep(-.42,.42,uv.x+.05*(fbm(vec2(uv.x*3.,uv.y*70.+float(i)*9.),3)-.5)*2.);float mixr=i==0?0.:i==4?1.:t;float r=mixr;if(i>0&&i<4)r=sat(t+(fbm(vec2(uv.x*3.,uv.y*90.),3)-.5)*.16);vec3 k=ON?toSrgb(km(r)):mix(toSrgb(B),toSrgb(Y),r);if(i==2){float g=smoothstep(-.5,.5,uv.x);k=ON?toSrgb(km(g)):mix(toSrgb(B),toSrgb(Y),g);}float rid=fbm(vec2(uv.x*2.6,uv.y*150.),4)-.5;k*=1.+.3*rid;k+=.09*smoothstep(.15,.3,rid);float sh=stroke(uv+vec2(-.004,.006),y,x0,x1,.066,float(i)*7.3);c*=1.-.16*sh*(1.-m);c=mix(c,k,m);}return c;}`,
  },
};
