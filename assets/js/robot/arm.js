// An articulated point cloud. Each part carries a local frame and a
// permanent set of surface samples, so points stay attached during motion.
function createParticleArm(random) {
  const {PI,sin,cos,hypot,atan2,acos}=Math;
  const parts=[],points=[];
  function part(){
    const p={x:0,y:0,c:1,s:0,points:[]};
    parts.push(p);
    return p;
  }
  function set(p,x,y,angle=0){
    p.x=x;p.y=y;p.c=cos(angle);p.s=sin(angle);
  }
  function sample(p,x,y,z,nx,ny,nz,ink){
    const dot={x,y,z,nx,ny,nz,ink,seed:random(),offset:random(),X:0,Y:0};
    p.points.push(dot);
    points.push(dot);
  }
  // Lathed surfaces. The profile is a series of (distance, radius, colour)
  // triples. Flat end caps and the annular edges share the same sampler.
  const slate=0, steel=1, oxide=2, ember=3;
  function turn(p,axis,x,y,z,profile,step=1.58){
    const axes=axis==='x'?[0,1,2]:axis==='y'?[1,2,0]:[2,0,1];
    const [i,j,k]=axes;
    for(let n=1;n<profile.length;n++){
      const [a,r]=profile[n-1],[b,q,ink]=profile[n];
      const distance=hypot(b-a,q-r);
      const rows=Math.max(1,Math.round(distance/step));
      for(let row=0;row<rows;row++){
        const t=(row+.5)/rows;
        const radius=r+t*(q-r);
        const count=Math.max(3,Math.round(2*PI*radius/step));
        for(let col=0;col<count;col++){
          const angle=2*PI*(col+.5*(row%2)+.14*(random()-.5))/count;
          const pos=[x,y,z],normal=[];
          pos[i]+=a+(b-a)*t;
          pos[j]+=radius*cos(angle);
          pos[k]+=radius*sin(angle);
          normal[i]=(r-q)/distance;
          normal[j]=(b-a)*cos(angle)/distance;
          normal[k]=(b-a)*sin(angle)/distance;
          sample(p,...pos,...normal,ink);
        }
      }
    }
  }
  function box(p,x,y,z,w,h,d,ink,step=1.42) {
    const size=[w,h,d];
    for(let i=0;i<3;i++) {
      const j=(i+1)%3,k=(i+2)%3;
      const m=Math.ceil(size[j]/step),n=Math.ceil(size[k]/step);
      for(const side of [-1,1])for(let a=0;a<m;a++)for(let b=0;b<n;b++){
        const v=[x,y,z],normal=[0,0,0];
        v[i]+=side*size[i]/2;
        v[j]+=size[j]*((a+.5)/m-.5);
        v[k]+=size[k]*((b+.5)/n-.5);
        normal[i]=side;
        sample(p,...v,...normal,ink);
      }
    }
  }
  const base=part(),shoulder=part(),upper=part(),fore=part(),tool=part(),cube=part();
  const fingers=[part(),part()];
  const L1=78,L2=88;
  turn(base,'y',0,0,0,[
    [-2,0],[-2,14,steel],[8,15,steel],[12,16,slate],[15,16,oxide],
    [16,19,slate],[25,21,steel],[26,24,slate],[31,24,slate],[31,0,slate]
  ]);
  function joint(p,x,y,r) {
    turn(p,'z',x,y,0,[
      [-r,0],[-r,r*.76,steel],[-r*.72,r,slate],[r*.55,r,steel],
      [r*.77,r*.95,slate],[r*.83,r*.76,slate],[r*.87,r*.66,oxide],
      [r*.89,r*.49,steel],[r*.94,r*.40,slate],[r*.94,0,slate]
    ],1.42);
  }
  joint(shoulder,0,0,15);
  for(const [p,len,r] of [[upper,L1,10.2],[fore,L2,8.6]]){
    turn(p,'x',0,0,-2,[
      [8,0],[8,r,slate],[14,r,slate],[16,r*.94,oxide],[19,r,steel],
      [len-18,r*.82,steel],[len-15,r*.86,slate],[len-10,r*.86,slate],[len-10,0,slate]
    ]);
    // A narrow service channel runs the length of each link.
    box(p,len/2,0,r-2.8,len-38,2.1,1,slate);
  }
  joint(fore,0,0,12.8);
  joint(tool,0,0,10.4);
  turn(tool,'y',0,0,0,[[6,0],[6,7,slate],[11,7,steel],[13,8.5,oxide],[16,8.5,slate],[16,0,slate]]);
  box(tool,0,18,0,25,6.5,13,slate);
  for(const [i,sign] of [[0,-1],[1,1]]){
    const finger=fingers[i];
    box(finger,0,1,0,5,7,10,steel,1.2);
    box(finger,sign*1.2,9,0,3.6,13,8,slate,1.15);
    box(finger,0,14,0,5,8,8,slate,1.2);
    turn(finger,'z',0,1,5,[[0,2],[1,2,oxide],[1,0,oxide]],1);
  }
  box(cube,0,0,0,15,15,15,ember,1.36);

  // Two-link inverse kinematics keeps both link lengths fixed, with a
  // vertical end effector. The object moves only during contact.
  const pitch=.30,ct=cos(pitch),st=sin(pitch);
  const depth=new Float32Array(128*96);
  let lastU;
  function project(u) {
    if (u===lastU) return;
    lastU=u;
    const ease=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t);};
    const approach=ease((u-.29)/.2);
    const grip=ease((u-.49)/.16);
    const lift=ease((u-.65)/.35);
    const x=173+4*lift;
    const y=57-15*(1-approach)-24*lift;
    const dx=x-28,dy=y-70,d=hypot(dx,dy);
    const a=atan2(dy,dx)-acos((d*d+L1*L1-L2*L2)/(2*d*L1));
    const ex=28+L1*cos(a),ey=70+L1*sin(a);
    set(base,28,70);set(shoulder,28,70);
    set(upper,28,70,a);
    set(fore,ex,ey,atan2(y-ey,x-ex));
    set(tool,x,y);
    set(cube,173+4*lift,93-24*lift);
    fingers.forEach((p,i)=>set(p,x+(i?1:-1)*(10+4.5*(1-grip)),y+21));
    // The camera stays put. The shoulder swivels over a stationary plinth,
    // and the block stays in world space until the fingers close.
    const graspYaw=-.72;
    const swivel=graspYaw+.31*ease(1-u/.31)-.095*lift;
    depth.fill(-Infinity);
    for(const p of parts){
      const yaw=p===base ? 0 : p===cube && !lift ? graspYaw : swivel;
      const cy=cos(yaw),sy=sin(yaw);
      for(const q of p.points){
        const x=p.x+q.x*p.c-q.y*p.s-28,y=p.y+q.x*p.s+q.y*p.c-70;
        const z=q.z*cy-x*sy;
        const cameraZ=z*ct-y*st;
        const perspective=445/(495-cameraZ);
        q.X=99+(x*cy+q.z*sy-58)*perspective;
        q.Y=62+(y*ct+z*st)*perspective;
        q.size=perspective;
        q.zView=cameraZ;
        q.cell=Math.floor(q.Y/1.75)*128+Math.floor(q.X/1.75);
        depth[q.cell]=Math.max(depth[q.cell],cameraZ);
        const nx=q.nx*p.c-q.ny*p.s,ny=q.nx*p.s+q.ny*p.c;
        const nz=q.nz*cy-nx*sy;
        const facing=nz*ct-ny*st;
        const shade=.52*(nx*cy+q.nz*sy)+.68*(ny*ct+nz*st);
        q.alpha=facing<-.08 ? .055 : .52+.23*facing+.29*shade;
      }
    }
    // Attenuate occluded samples without losing the translucent point texture.
    for(const q of points) if(depth[q.cell]-q.zView>4)q.alpha*=.12;
  }
  return {project,points};
}
