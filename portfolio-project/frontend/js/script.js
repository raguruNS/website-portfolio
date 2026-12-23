// mobile nav toggle
const navtoggle=document.getElementById('navtoggle');
const navlinks=document.getElementById('navlinks');
navtoggle.addEventListener('click',()=>navlinks.classList.toggle('open'));
navlinks.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>navlinks.classList.remove('open')));

// hero entrance sequence (one orchestrated moment)
const seq=['e1','e2','e3','e4','e5'];
seq.forEach((id,i)=>{
  const el=document.getElementById(id);
  el.style.animationDelay=(0.15+i*0.12)+'s';
  el.classList.add('reveal');
});

// contact form -> POST to backend API, fall back to mailto if the server isn't running
document.getElementById('cform').addEventListener('submit', async function(e){
  e.preventDefault();
  const name=document.getElementById('cname').value;
  const email=document.getElementById('cemail').value;
  const message=document.getElementById('cmessage').value;
  const note=document.getElementById('cnote');
  note.textContent='Sending…';
  try{
    const res=await fetch('/api/contact',{
      method:'POST',
      headers:{'Content-Type':'application/json'},
      body:JSON.stringify({name,email,message})
    });
    if(!res.ok) throw new Error('Server error');
    note.textContent='Message sent — thanks! I\'ll get back to you soon.';
    document.getElementById('cform').reset();
  }catch(err){
    // Backend not running (e.g. opened index.html directly) — fall back to mailto
    const subject=encodeURIComponent('Portfolio contact from '+name);
    const body=encodeURIComponent(message+'\n\n— '+name+' ('+email+')');
    window.location.href='mailto:youremail@example.com?subject='+subject+'&body='+body;
    note.textContent='Backend not running — opening your email app instead.';
  }
});

// populate Skills / Projects / Education from data/data.json when served by the backend
(async function loadData(){
  try{
    const res=await fetch('/api/data');
    if(!res.ok) throw new Error('no data endpoint');
    const data=await res.json();

    const skillsGrid=document.querySelector('.skills-grid');
    if(data.skills && skillsGrid){
      skillsGrid.innerHTML=data.skills.map(s=>
        `<div class="skill-cell"><h3>${s.title}</h3><p>${s.description}</p></div>`
      ).join('');
    }

    const projectsWrap=document.querySelector('.projects');
    if(data.projects && projectsWrap){
      projectsWrap.innerHTML=data.projects.map((p,i)=>`
        <div class="project">
          <div class="idx">${String(i+1).padStart(2,'0')}</div>
          <div>
            <h3>${p.title}</h3>
            <p>${p.description}</p>
            <div class="tags">${p.tags.map(t=>`<span class="tag">${t}</span>`).join('')}</div>
          </div>
        </div>`
      ).join('');
    }
  }catch(err){
    // No backend running — the static HTML fallback content stays as-is.
  }
})();

// ---- three.js background: floating node network ----
let scene, camera, renderer, particles, lines, mouseX=0, mouseY=0;
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function initBG(){
  const canvas=document.getElementById('bg-canvas');
  scene=new THREE.Scene();
  camera=new THREE.PerspectiveCamera(60, window.innerWidth/window.innerHeight, 0.1, 1000);
  camera.position.z=60;

  renderer=new THREE.WebGLRenderer({canvas, alpha:true, antialias:true});
  renderer.setPixelRatio(Math.min(window.devicePixelRatio,2));
  renderer.setSize(window.innerWidth, window.innerHeight);

  const COUNT = window.innerWidth < 700 ? 60 : 130;
  const positions = new Float32Array(COUNT*3);
  const velocities = [];
  for(let i=0;i<COUNT;i++){
    positions[i*3]   = (Math.random()-0.5)*140;
    positions[i*3+1] = (Math.random()-0.5)*90;
    positions[i*3+2] = (Math.random()-0.5)*80;
    velocities.push({
      x:(Math.random()-0.5)*0.03,
      y:(Math.random()-0.5)*0.03,
      z:(Math.random()-0.5)*0.03
    });
  }
  const geo=new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions,3));

  const sprite=(() => {
    const c=document.createElement('canvas'); c.width=64;c.height=64;
    const ctx=c.getContext('2d');
    const g=ctx.createRadialGradient(32,32,0,32,32,32);
    g.addColorStop(0,'rgba(180,166,255,1)');
    g.addColorStop(1,'rgba(180,166,255,0)');
    ctx.fillStyle=g; ctx.fillRect(0,0,64,64);
    return new THREE.CanvasTexture(c);
  })();

  const mat=new THREE.PointsMaterial({
    size:1.6, map:sprite, transparent:true, depthWrite:false,
    blending:THREE.AdditiveBlending, color:0x9d8cff
  });
  particles=new THREE.Points(geo, mat);
  particles.userData.velocities=velocities;
  scene.add(particles);

  const lineGeo=new THREE.BufferGeometry();
  const lineMat=new THREE.LineBasicMaterial({color:0x2fd1c1, transparent:true, opacity:0.12});
  lines=new THREE.LineSegments(lineGeo, lineMat);
  scene.add(lines);

  window.addEventListener('resize', onResize);
  window.addEventListener('mousemove', onMouse);
  window.addEventListener('touchmove', onTouch, {passive:true});

  canvas.classList.add('ready');
  animate();
}

function onResize(){
  camera.aspect=window.innerWidth/window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
}
function onMouse(e){
  mouseX=(e.clientX/window.innerWidth-0.5);
  mouseY=(e.clientY/window.innerHeight-0.5);
}
function onTouch(e){
  if(e.touches[0]){
    mouseX=(e.touches[0].clientX/window.innerWidth-0.5);
    mouseY=(e.touches[0].clientY/window.innerHeight-0.5);
  }
}

function animate(){
  requestAnimationFrame(animate);
  const pos=particles.geometry.attributes.position.array;
  const vel=particles.userData.velocities;
  const n=vel.length;
  const linePositions=[];
  const maxDist=22;

  for(let i=0;i<n;i++){
    pos[i*3]  += vel[i].x;
    pos[i*3+1]+= vel[i].y;
    pos[i*3+2]+= vel[i].z;
    if(Math.abs(pos[i*3])>70) vel[i].x*=-1;
    if(Math.abs(pos[i*3+1])>45) vel[i].y*=-1;
    if(Math.abs(pos[i*3+2])>40) vel[i].z*=-1;
  }
  for(let i=0;i<n;i++){
    for(let j=i+1;j<n;j++){
      const dx=pos[i*3]-pos[j*3], dy=pos[i*3+1]-pos[j*3+1], dz=pos[i*3+2]-pos[j*3+2];
      const d=Math.sqrt(dx*dx+dy*dy+dz*dz);
      if(d<maxDist){
        linePositions.push(pos[i*3],pos[i*3+1],pos[i*3+2], pos[j*3],pos[j*3+1],pos[j*3+2]);
      }
    }
  }
  lines.geometry.setAttribute('position', new THREE.Float32BufferAttribute(linePositions,3));
  particles.geometry.attributes.position.needsUpdate=true;

  if(!reduceMotion){
    camera.position.x += (mouseX*14 - camera.position.x)*0.02;
    camera.position.y += (-mouseY*10 - camera.position.y)*0.02;
    camera.lookAt(scene.position);
  }
  renderer.render(scene, camera);
}

if(!reduceMotion && typeof THREE !== 'undefined'){
  initBG();
} else if(typeof THREE === 'undefined'){
  document.getElementById('bg-canvas').style.display='none';
}