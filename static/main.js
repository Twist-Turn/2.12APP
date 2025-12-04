
const varList = document.getElementById('varList');
const locSelect = document.getElementById('locSelect');
const cropSelect = document.getElementById('cropSelect');
const getRecBtn = document.getElementById('getRec');
let yieldChart=null, suitChart=null;

function fetchVarieties(){
  fetch('/api/varieties').then(r=>r.json()).then(p=>{
    const vars = p.varieties || [];
    varList.innerHTML='';
    vars.forEach(v=>{
      const li = document.createElement('li');
      li.innerHTML = `<b>${v.name}</b> — yield:${v.expected_yield} t/ha — disease_res:${v.disease_resistance}`;
      varList.appendChild(li);
    });
    // populate locations
    locSelect.innerHTML='';
    (p.locations||[]).forEach(loc=>{ const opt=document.createElement('option'); opt.value=loc.id; opt.text=loc.name; locSelect.appendChild(opt); });
    // populate preferred varieties multiselect
    const pref = document.getElementById('prefSelect'); pref.innerHTML='';
    vars.forEach(v=>{ const o=document.createElement('option'); o.value=v.name; o.text=v.name; pref.appendChild(o); });
  });
}

function renderYield(labels, datasets){
  const ctx = document.getElementById('yieldChart').getContext('2d');
  if(yieldChart) yieldChart.destroy();
  yieldChart = new Chart(ctx, {type:'bar', data:{labels, datasets}, options:{responsive:true}});
}

function renderSuit(labels, datasets){
  const ctx = document.getElementById('suitChart').getContext('2d');
  if(suitChart) suitChart.destroy();
  suitChart = new Chart(ctx, {type:'radar', data:{labels, datasets}, options:{responsive:true}});
}

getRecBtn.addEventListener('click', async ()=>{
  const prefSelect = document.getElementById('prefSelect');
  const preferred = Array.from(prefSelect.selectedOptions).map(o=>o.value);
  const payload = {crop: cropSelect.value, location_id: parseInt(locSelect.value), preferred: preferred};
  const target = parseFloat(document.getElementById('targetYield').value || 0);
  if(target>0) payload.target_yield = target;
  const sowDate = document.getElementById('sowDate').value;
  if(sowDate) payload.sowing_date = sowDate;
  // disease concerns
  const diseases = Array.from(document.querySelectorAll('.disease:checked')).map(i=>i.value);
  if(diseases.length) payload.disease_concerns = diseases;
  // handle soil file upload first
  const fileInput = document.getElementById('soilFile');
  if(fileInput && fileInput.files && fileInput.files.length>0){
    const form = new FormData(); form.append('file', fileInput.files[0]);
    try{
      const up = await fetch('/api/upload_soil', {method:'POST', body: form});
      const upj = await up.json();
      if(up.status===201) payload.soil_file = upj.filename || 'uploaded';
    }catch(e){ console.warn('upload failed', e); }
  }
  fetch('/api/recommend', {method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify(payload)}).then(r=>r.json()).then(res=>{
    const recs = res.recommendations || [];
    const box = document.getElementById('recBox'); box.innerHTML='';
    if(recs.length===0){ box.innerText='No recommendations'; return; }
    const labels = recs.map(r=>r.variety);
    const yields = recs.map(r=> r.expected_yield);
    const disease = recs.map(r=> r.disease_resistance_score);
    renderYield(labels, [{label:'Expected yield (t/ha)', data: yields}]);
    renderSuit(['disease_res','climate_suit','soil_suit'], [{label:'Score', data: disease.map((d,i)=> d + recs[i].climate_suitability_score + recs[i].soil_suitability_score)}]);
    recs.forEach(r=>{ const el = document.createElement('div'); el.style.padding='8px'; el.style.borderBottom='1px solid #eef2f7'; el.innerHTML = `<b>${r.variety}</b> — expected_yield: ${r.expected_yield} t/ha — disease_res:${r.disease_resistance_score} — climate:${r.climate_suitability_score}`; box.appendChild(el); });
  });
});

fetchVarieties();
