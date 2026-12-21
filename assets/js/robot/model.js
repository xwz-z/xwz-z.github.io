// Articulated section marker for the desktop navigation.
// Local origin = centre of the object between the two gripper pads. +Y is up.
import * as T from '../../vendor/three/three.module.min.js';
const V = (x=0,y=0,z=0)=>new T.Vector3(x,y,z);
const satin=(color,roughness=.42,metalness=.03)=>new T.MeshStandardMaterial({color,roughness,metalness});
const lit=color=>new T.MeshBasicMaterial({color});
function place(parent,node,x=0,y=0,z=0){
  node.position.set(x,y,z); parent.add(node); return node;
}
const group=(p,...xyz)=>place(p,new T.Group(),...xyz);
function mesh(p,geometry,material,...xyz){
  return place(p,new T.Mesh(geometry,material),...xyz);
}

// Round a subdivided cuboid using its inner, unrounded core. Vertices along
// each edge share normals, including the seams of the six original faces.
function rounded(w,h,d,r,segments=4){
  r=Math.min(r,w*.499,h*.499,d*.499);
  const n=2*segments+1, geo=new T.BoxGeometry(1,1,1,n,n,n);
  const {position,normal}=geo.attributes;
  const core=V(w/2-r,h/2-r,d/2-r), pt=V(), unit=V();
  for(let i=0;i<position.count;i++){
    pt.fromBufferAttribute(position,i);
    unit.set(...pt.toArray().map(t=>Math.sign(t)*Math.max(0,Math.abs(t)-.5/n))).normalize();
    pt.set(Math.sign(pt.x),Math.sign(pt.y),Math.sign(pt.z)).multiply(core).addScaledVector(unit,r);
    position.setXYZ(i,pt.x,pt.y,pt.z);
    normal.setXYZ(i,unit.x,unit.y,unit.z);
  }
  return geo;
}
const box=(p,mat,w,h,d,r,...xyz)=>mesh(p,rounded(w,h,d,r),mat,...xyz);
const disk=(p,mat,r,h,...xyz)=>mesh(p,new T.CylinderGeometry(r,r,h,48),mat,...xyz);
function ball(p,mat,size,...xyz){
  const m=mesh(p,new T.SphereGeometry(1,32,18),mat,...xyz);
  m.scale.set(...size);return m;
}
function link(p,mat,a,b,r){
  const part=disk(p,mat,r,1);
  return fit(part,a,b);
}
const up=V(0,1,0);
function fit(node,a,b){
  node.position.lerpVectors(a,b,.5);
  node.scale.y=a.distanceTo(b);
  node.quaternion.setFromUnitVectors(up,b.clone().sub(a).normalize());
  return node;
}
// Procedural studio panorama: large warm key, cool strip lights and a dark
// horizon for readable reflections on the visor and anodised joints.
let studio;
function studioLight(){
  if(studio)return studio;
  const w=256,h=128, pixels=new Uint16Array(w*h*4);
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    const v=y/h, u=x/w;
    let f=v>.52?.59:.27;
    if(v>.33&&v<.47)f=.08;
    if(v>.57&&v<.74&&(Math.abs(u-.655)<.046||Math.abs(u-.876)<.023))f=4.5;
    if(v>.76&&v<.88&&u>.21&&u<.76)f=2.2;
    if(v>.46&&v<.72&&Math.abs(u-.03)<.009)f=6;
    const k=(y*w+x)*4;
    [f,f*.97,f*.94,1].forEach((c,i)=>pixels[k+i]=T.DataUtils.toHalfFloat(c));
  }
  studio=new T.DataTexture(pixels,w,h,T.RGBAFormat,T.HalfFloatType);
  studio.mapping=T.EquirectangularReflectionMapping;studio.needsUpdate=true;
  return studio;
}

function stage(canvas){
  const context=canvas.getContext('webgl2',{alpha:true,antialias:true,powerPreference:'low-power'});
  if(!context)throw Error('WebGL 2 unavailable');
  const renderer=new T.WebGLRenderer({canvas,context,alpha:true,antialias:true});
  const scene=new T.Scene();
  scene.environment=studioLight();
  scene.environmentIntensity=.75;
  scene.add(new T.HemisphereLight(0xf4f7ff,0xffdfc4,.92));
  place(scene,new T.DirectionalLight(0xfff5e7,1.88),-4,8,5);
  place(scene,new T.DirectionalLight(0xcde4ff,1.24),3,4,-4);
  return {scene,renderer};
}

function makeBot(scene){
  const porcelain=satin(0xf2eee6,.29), clay=satin(0xc43d23,.28,.19), enamel=satin(0xff683c,.3,.11);
  const frame=satin(0x282831,.33,.43),dark=satin(0x121420,.32),chrome=satin(0x979a9f,.31,.73);
  const glass=satin(0x151d2a,.235,.42), honey=lit(0xffedaf);
  const root=group(scene), body=group(root,0,.90,-.04);
  box(body,porcelain,1.12,.69,.89,.3,0,0,0);
  box(body,frame,.84,.2,.74,.095,0,-.263,0);
  disk(body,chrome,.32,.25,0,.35,0);
  disk(body,frame,.42,.105,0,.336,0);
  box(body,dark,.34,.105,.05,.025,0,.005,.444);
  box(body,honey,.215,.04,.017,.008,0,.005,.471);
  const head=group(body,0,.94,0);
  box(head,porcelain,2.02,1.39,1.28,.5);
  box(head,chrome,1.836,1.137,.63,.307,0,-.01,.357);
  box(head,frame,1.79,1.108,.65,.308,0,-.01,.374);
  box(head,glass,1.677,1,.668,.323,0,-.014,.396);
  const eyes=group(head,0,.015,.736), pupils=group(eyes), smile=group(eyes);
  for(const s of [-1,1]){
    const eye=mesh(pupils,new T.CapsuleGeometry(.076,.193,8,20),honey,s*.325,0,0);
    eye.scale.z=.29;
    mesh(smile,new T.TorusGeometry(.116,.036,10,28,Math.PI),honey,s*.325,-.054,0);
    box(head,lit(0xff9671),.135,.037,.027,.013,s*.518,-.152,.723);
    const ear=group(head,s*.96,-.015,0);
    ear.rotation.z=-s*Math.PI/2;
    disk(ear,frame,.38,.09);
    disk(ear,clay,.345,.176,0,.105,0);
    disk(ear,enamel,.31,.056,0,.19,0);
    disk(ear,clay,.265,.064,0,.205,0);
  }
  const aerial=group(head,0,.66,-.12);
  disk(aerial,frame,.111,.088,0,.035);
  disk(aerial,chrome,.038,.235,0,.172);
  ball(aerial,clay,[.119,.119,.119],0,.326,0);
  const arms=[-1,1].map(s=>{
    const shoulder=V(.558*s,.89,-.04), elbow=V(), wrist=V();
    ball(root,frame,[.175,.175,.175],...shoulder.toArray());
    const upper=link(root,porcelain,shoulder,V(0),.143), lower=link(root,chrome,shoulder,V(0),.106);
    const joint=group(root);
    ball(joint,frame,[.155,.155,.155]);
    disk(joint,clay,.103,.07,0,0,.122).rotation.x=Math.PI/2;
    const hand=group(root);
    box(hand,porcelain,.245,.426,.42,.106);
    box(hand,frame,.07,.303,.38,.032,-s*.116,-.03,0);
    box(hand,clay,.062,.101,.245,.028,s*.11,.015,0);
    // Equal-length links meet at the outside intersection of two circles.
    return (gap,rest)=>{
      wrist.set(s*(gap+.151),.03+rest*.244,0);
      const axis=wrist.clone().sub(shoulder);
      const radius=Math.sqrt(Math.max(0,.515**2-axis.lengthSq()/4));
      elbow.lerpVectors(shoulder,wrist,.5).addScaledVector(V(-axis.y,axis.x,0).normalize(),s*radius);
      fit(upper,shoulder,elbow);fit(lower,elbow,wrist);
      joint.position.copy(elbow);hand.position.copy(wrist);
      hand.rotation.z=rest*s*.22;
    };
  });
  function pose({yaw=0,pitch=0,lean=0,x=0,y=0,blink=0,happy=false,gap=.42,rest=0}={}){
    head.rotation.set(pitch,yaw,lean,'YXZ');
    aerial.rotation.z=-lean*.85;
    eyes.position.x=x*.094;eyes.position.y=.015+y*.065;
    pupils.visible=!happy;smile.visible=happy;
    pupils.scale.y=Math.max(.065,1-blink);
    arms.forEach(update=>update(gap,rest));
  }
  pose();
  return {root,pose};
}

export function mountGuide(canvas){
  const {scene,renderer}=stage(canvas);
  renderer.setSize(168,168,false);
  const camera=new T.OrthographicCamera(-1.83,1.83,1.83,-1.83,.1,30);
  camera.position.set(0,1.62,9);camera.lookAt(0,1.25,0);
  const bot=makeBot(scene),cube=box(scene,satin(0xc9472d),.7,.7,.7,.095);
  return ({gazeX,gazeY,tilt,happy,open,eyesClosed,carrying,progress,pickup})=>{
    bot.pose({yaw:gazeX*.48,pitch:-gazeY*.27,x:gazeX,y:-gazeY,lean:-tilt*.018,
      blink:eyesClosed,happy,gap:.41+open*.31,rest:open*.7});
    cube.visible=carrying>=0;
    const a=progress*Math.PI*2;
    cube.position.set(Math.sin(a)*1.29,-.05+1.31*(1-Math.cos(a))-pickup*.21,.14+.54*Math.sin(a/2));
    cube.rotation.set(.16+a,.29+a*2,-a);
    renderer.render(scene,camera);
  };
}
