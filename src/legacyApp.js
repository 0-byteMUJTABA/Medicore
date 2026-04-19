var STORAGE_KEY = 'medicore_state_v3';
var isLoggedIn = false;
var currentPage = 'dashboard';
var userRating = 0;
var sev = 'mild';
var selected = [];
var uiBound = false;

var hospitals = [
  {name:'AIIMS Delhi',addr:'Ansari Nagar, New Delhi',dist:'1.2 km',rating:'4.8',type:'Government',er:true,wait:'12 min',beds:'Available'},
  {name:'Max Super Speciality',addr:'Saket, New Delhi',dist:'3.5 km',rating:'4.6',type:'Private',er:true,wait:'24 min',beds:'Limited'},
  {name:'Fortis Hospital',addr:'Vasant Kunj, New Delhi',dist:'5.1 km',rating:'4.5',type:'Private',er:true,wait:'8 min',beds:'Available'},
  {name:'Apollo Hospital',addr:'Sarita Vihar, New Delhi',dist:'7.2 km',rating:'4.7',type:'Private',er:true,wait:'18 min',beds:'Available'},
  {name:'Safdarjung Hospital',addr:'Ansari Nagar West',dist:'2.0 km',rating:'4.1',type:'Government',er:true,wait:'35 min',beds:'Limited'}
];

var doctors = [
  {name:'Dr. Riya Mehta',spec:'Cardiologist',hosp:'AIIMS Delhi',init:'RM',days:['M','T','W','T','F']},
  {name:'Dr. Sanjay Kumar',spec:'Dermatologist',hosp:'Max Healthcare',init:'SK',days:['M','W','F']},
  {name:'Dr. Priya Arora',spec:'General Physician',hosp:'Fortis',init:'PA',days:['M','T','W','T','F','S']},
  {name:'Dr. Arjun Nair',spec:'Neurologist',hosp:'Apollo',init:'AN',days:['T','T','S']},
  {name:'Dr. Kavita Singh',spec:'Pediatrician',hosp:'Safdarjung',init:'KS',days:['M','W','F']},
  {name:'Dr. Rajesh Patel',spec:'Orthopedist',hosp:'Max Healthcare',init:'RP',days:['M','T','T','F']}
];

var symptomList = ['Headache','Fever','Cough','Chest pain','Nausea','Fatigue','Back pain','Dizziness','Shortness of breath','Joint pain','Skin rash','Sore throat'];

var defaultState = {
  appointments: [
    {name:'Dr. Riya Mehta',spec:'Cardiologist',hosp:'AIIMS',init:'RM',time:'10:30 AM',date:'Tomorrow',member:'Aisha (You)',reason:'Routine check'},
    {name:'Dr. Sanjay Kumar',spec:'Dermatologist',hosp:'Max',init:'SK',time:'3:00 PM',date:'Apr 15',member:'Aisha (You)',reason:'Skin consultation'},
    {name:'Dr. Priya Arora',spec:'General Physician',hosp:'Fortis',init:'PA',time:'11:00 AM',date:'Apr 18',member:'Aisha (You)',reason:'Follow-up'}
  ],
  meds: [
    {name:'Metformin 500mg',time:'8:00 AM',note:'After meals',color:'#3eb8f0',taken:true},
    {name:'Amlodipine 5mg',time:'2:00 PM',note:'With water',color:'#1affb2',taken:true},
    {name:'Atorvastatin 10mg',time:'9:00 PM',note:'Due soon',color:'#ff6b6b',taken:false}
  ],
  rx: [
    {name:'Metformin 500mg - 30 tablets',doc:'Dr. Priya Arora',date:'Mar 28, 2026',icon:'💊'},
    {name:'Amlodipine 5mg - 14 tablets',doc:'Dr. Riya Mehta',date:'Mar 15, 2026',icon:'💊'},
    {name:'Post-surgery care plan',doc:'Dr. Sanjay Kumar',date:'Feb 10, 2026',icon:'📋'}
  ],
  reviews: [
    {name:'Pankaj R.',doc:'Dr. Riya Mehta',rating:5,date:'Apr 2, 2026',text:'Extremely thorough and patient. Explained my ECG results in detail and suggested lifestyle changes that actually helped.'},
    {name:'Sunita M.',doc:'Dr. Sanjay Kumar',rating:4,date:'Mar 28, 2026',text:'Very professional. Wait time was a bit long but the consultation itself was excellent.'},
    {name:'Rohan K.',doc:'Dr. Priya Arora',rating:5,date:'Mar 20, 2026',text:'Best GP I have visited. Quick to diagnose, minimal tests, clear explanation.'}
  ],
  family: [
    {name:'Aisha (You)',rel:'Account holder',init:'AR',c:'rgba(240,165,0,0.15)',tc:'var(--warn)',appts:3,meds:3},
    {name:'Mom (Rita)',rel:'Mother - 58 yrs',init:'MR',c:'rgba(26,255,178,0.1)',tc:'var(--accent2)',appts:1,meds:4},
    {name:'Dad (Rajesh)',rel:'Father - 62 yrs',init:'DR',c:'rgba(62,184,240,0.1)',tc:'var(--accent)',appts:2,meds:2}
  ],
  notifs: [
    {color:'var(--danger)',msg:'Atorvastatin 10mg is due at 9:00 PM tonight.',time:'Just now',read:false},
    {color:'var(--accent)',msg:'Your appointment with Dr. Riya Mehta is confirmed for tomorrow at 10:30 AM.',time:'2 hours ago',read:false},
    {color:'var(--warn)',msg:'Drug interaction alert: Metformin + Ibuprofen. Please review your tracker.',time:'5 hours ago',read:false},
    {color:'var(--accent2)',msg:'Weekly health summary ready. Your compliance this week was 87%.',time:'Yesterday',read:true},
    {color:'var(--accent)',msg:'Dr. Sanjay Kumar has confirmed your Apr 15 appointment.',time:'2 days ago',read:true}
  ],
  loggedIn: false,
  lastPage: 'dashboard'
};

var state = deepClone(defaultState);

function deepClone(obj){ return JSON.parse(JSON.stringify(obj)); }

function loadState(){
  try {
    var raw = localStorage.getItem(STORAGE_KEY);
    if(!raw){ return; }
    var parsed = JSON.parse(raw);
    state = Object.assign({}, deepClone(defaultState), parsed);
  } catch (e) {
    state = deepClone(defaultState);
  }
}

function saveState(){
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function toast(msg){
  var wrap = document.getElementById('toast-wrap');
  if(!wrap){ return; }
  var n = document.createElement('div');
  n.className = 'toast';
  n.textContent = msg;
  wrap.appendChild(n);
  setTimeout(function(){
    if(n.parentNode){ n.parentNode.removeChild(n); }
  }, 2600);
}

function nowDateLabel(){
  return new Date().toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'});
}

function login(targetPage){
  isLoggedIn = true;
  state.loggedIn = true;
  document.getElementById('landing').style.display = 'none';
  document.getElementById('app').style.display = 'block';
  bindInteractions();
  renderAll();
  showPage(targetPage || state.lastPage || 'dashboard');
  saveState();
}

function logout(){
  isLoggedIn = false;
  state.loggedIn = false;
  saveState();
  document.getElementById('app').style.display = 'none';
  document.getElementById('landing').style.display = 'flex';
  toast('Logged out successfully.');
}

function showPage(id){
  if(!isLoggedIn){
    login(id || 'dashboard');
    return;
  }
  document.querySelectorAll('.page').forEach(function(p){ p.classList.remove('active'); });
  document.querySelectorAll('.nav-item').forEach(function(n){ n.classList.remove('active'); });
  var pg = document.getElementById('page-' + id);
  if(pg){
    pg.classList.add('active');
    pg.classList.remove('fade-in');
    void pg.offsetWidth;
    pg.classList.add('fade-in');
  }
  var ni = document.getElementById('nav-' + id);
  if(ni){ ni.classList.add('active'); }
  var titles = {
    dashboard:'Dashboard', hospitals:'Hospitals', doctors:'Doctors', prescriptions:'Prescriptions',
    tracker:'Medicine Tracker', symptom:'Symptom Checker', family:'Family Profiles', feedback:'Feedback',
    notifications:'Notifications', about:'About', contact:'Contact', privacy:'Privacy & Terms'
  };
  document.getElementById('topbar-title').textContent = titles[id] || id;
  currentPage = id;
  state.lastPage = id;
  if(id === 'notifications'){
    state.notifs.forEach(function(n){ n.read = true; });
    renderNotifications();
  }
  saveState();
}

function bindInteractions(){
  if(uiBound){ return; }
  uiBound = true;

  ['hospital-search','hospital-type','hospital-distance','hospital-rating'].forEach(function(id){
    var el = document.getElementById(id);
    if(el){ el.addEventListener('input', renderHospitals); el.addEventListener('change', renderHospitals); }
  });

  ['doctor-search','doctor-specialty','doctor-hospital'].forEach(function(id){
    var el = document.getElementById(id);
    if(el){ el.addEventListener('input', renderDoctors); el.addEventListener('change', renderDoctors); }
  });

  var erBtn = document.getElementById('nearest-er-btn');
  if(erBtn){ erBtn.addEventListener('click', findNearestER); }

  var bookBtn = document.getElementById('book-submit');
  if(bookBtn){ bookBtn.addEventListener('click', submitBooking); }

  var chooseRx = document.getElementById('choose-rx-btn');
  var rxInput = document.getElementById('rx-file-input');
  if(chooseRx && rxInput){ chooseRx.addEventListener('click', function(){ rxInput.click(); }); }
  if(rxInput){ rxInput.addEventListener('change', onRxUpload); }

  var camBtn = document.getElementById('open-camera-btn');
  if(camBtn){ camBtn.addEventListener('click', simulateRxScan); }

  var addMed = document.getElementById('add-medicine-btn');
  if(addMed){ addMed.addEventListener('click', addMedicine); }

  var submitRev = document.getElementById('submit-review');
  if(submitRev){ submitRev.addEventListener('click', submitReview); }

  var clearNotifs = document.getElementById('clear-notifs-btn');
  if(clearNotifs){ clearNotifs.addEventListener('click', markAllNotificationsRead); }

  var addFamily = document.getElementById('add-family-btn');
  if(addFamily){ addFamily.addEventListener('click', addFamilyMember); }

  var contactSend = document.getElementById('contact-send');
  if(contactSend){ contactSend.addEventListener('click', submitContactForm); }

  document.addEventListener('click', function(ev){
    var med = ev.target.closest('.med-check[data-med-index]');
    if(med){
      toggleMedication(Number(med.getAttribute('data-med-index')));
      return;
    }
    var read = ev.target.closest('.notif-read-btn[data-notif-index]');
    if(read){
      markNotificationRead(Number(read.getAttribute('data-notif-index')));
    }
  });
}

function renderAll(){
  initCharts();
  renderHospitals();
  renderDoctors();
  renderAppointments();
  renderMedicines();
  renderRx();
  renderFeedback();
  renderFamily();
  renderSymptoms();
  renderNotifications();
  renderRatingStars();
  populateBookingDoctors();
  updateDashboardStats();
}

function initCharts(){
  var days = ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];
  var vals = [65,72,80,68,75,90,72];
  ['vitals-chart','tracker-chart'].forEach(function(id){
    var c = document.getElementById(id);
    if(!c){ return; }
    c.innerHTML = '';
    var max = Math.max.apply(null, vals);
    vals.forEach(function(v, i){
      var bar = document.createElement('div');
      bar.className = 'cbar' + (i === 6 ? ' today' : '');
      bar.style.height = Math.round(v / max * 100) + '%';
      c.appendChild(bar);
    });
    var lw = document.getElementById(id.replace('chart','labels'));
    if(lw){
      lw.innerHTML = '';
      days.forEach(function(d){
        var l = document.createElement('div');
        l.className = 'clabel';
        l.textContent = d;
        lw.appendChild(l);
      });
    }
  });
}

function getDistanceKm(txt){ return parseFloat(String(txt).replace(' km','')) || 999; }
function getRating(txt){ return parseFloat(txt) || 0; }
function getWaitMins(txt){ return parseInt(String(txt).replace(' min',''), 10) || 999; }

function renderHospitals(){
  var el = document.getElementById('hosp-list');
  if(!el){ return; }
  var q = (document.getElementById('hospital-search') || {}).value || '';
  var type = (document.getElementById('hospital-type') || {}).value || 'All types';
  var dist = (document.getElementById('hospital-distance') || {}).value || 'Any distance';
  var rating = (document.getElementById('hospital-rating') || {}).value || 'Any rating';
  var maxDist = dist === 'Within 2 km' ? 2 : dist === 'Within 5 km' ? 5 : dist === 'Within 10 km' ? 10 : 999;
  var minRating = rating === '4+ stars' ? 4 : rating === '3+ stars' ? 3 : 0;
  var qLow = q.trim().toLowerCase();

  var filtered = hospitals.filter(function(h){
    var bySearch = !qLow || [h.name,h.addr,h.type].join(' ').toLowerCase().indexOf(qLow) > -1;
    var byType = type === 'All types' || h.type === type;
    var byDist = getDistanceKm(h.dist) <= maxDist;
    var byRating = getRating(h.rating) >= minRating;
    return bySearch && byType && byDist && byRating;
  });

  if(!filtered.length){
    el.innerHTML = '<div class="card" style="padding:1rem;font-size:.85rem;color:var(--muted)">No hospitals match these filters. Try widening your search.</div>';
    return;
  }

  el.innerHTML = filtered.map(function(h){
    return '<div class="hosp-card"><div class="hosp-icon">🏥</div><div class="hosp-info"><div class="hosp-name">'+h.name+'</div><div class="hosp-addr">'+h.addr+'</div><div class="hosp-meta"><span class="hosp-rating">★ '+h.rating+'</span><span class="hosp-dist">'+h.dist+'</span><span class="badge '+(h.type === 'Government' ? 'badge-blue' : 'badge-green')+'">'+h.type+'</span><span class="badge badge-red">ER Open</span></div></div><div class="hosp-right"><div class="hosp-wait">'+h.wait+'</div><div class="hosp-wait-label">ER wait</div></div></div>';
  }).join('');
}

function renderDoctors(){
  var el = document.getElementById('doc-grid');
  if(!el){ return; }
  var allDays = ['M','T','W','T','F','S','S'];
  var q = ((document.getElementById('doctor-search') || {}).value || '').trim().toLowerCase();
  var spec = (document.getElementById('doctor-specialty') || {}).value || 'All specialties';
  var hosp = (document.getElementById('doctor-hospital') || {}).value || 'Any hospital';

  var filtered = doctors.filter(function(d){
    var bySearch = !q || [d.name,d.spec,d.hosp].join(' ').toLowerCase().indexOf(q) > -1;
    var bySpec = spec === 'All specialties' || d.spec.indexOf(spec) > -1;
    var byHosp = hosp === 'Any hospital' || d.hosp.indexOf(hosp) > -1;
    return bySearch && bySpec && byHosp;
  });

  if(!filtered.length){
    el.innerHTML = '<div class="card" style="grid-column:1/-1;padding:1rem;font-size:.85rem;color:var(--muted)">No doctors found with this filter.</div>';
    return;
  }

  el.innerHTML = filtered.map(function(d){
    var idx = doctors.findIndex(function(x){ return x.name === d.name; });
    return '<div class="doc-card"><div class="doc-av">'+d.init+'</div><div class="doc-name">'+d.name+'</div><div class="doc-spec">'+d.spec+'</div><div class="doc-hosp">'+d.hosp+'</div><div class="doc-avail">'+allDays.map(function(day){ return '<span class="day-slot'+(d.days.indexOf(day) > -1 ? '' : ' off')+'">'+day+'</span>'; }).join('')+'</div><button class="doc-book-btn" onclick="quickBook('+idx+')">Book appointment</button></div>';
  }).join('');
}

function quickBook(idx){
  var d = doctors[idx];
  if(!d){ return; }
  showPage('doctors');
  var sel = document.getElementById('book-doctor');
  if(sel){
    sel.value = d.name + ' - ' + d.spec;
  }
  var wrap = document.getElementById('book-form-wrap');
  if(wrap){ wrap.scrollIntoView({behavior:'smooth',block:'start'}); }
  toast('Booking form ready for ' + d.name + '.');
}

function populateBookingDoctors(){
  var sel = document.getElementById('book-doctor');
  if(!sel){ return; }
  sel.innerHTML = doctors.map(function(d){
    return '<option>'+d.name+' - '+d.spec+'</option>';
  }).join('');
}

function submitBooking(){
  var docVal = (document.getElementById('book-doctor') || {}).value || '';
  var dateVal = (document.getElementById('book-date') || {}).value || '';
  var timeVal = (document.getElementById('book-time') || {}).value || '';
  var reason = ((document.getElementById('book-reason') || {}).value || '').trim();
  var member = (document.getElementById('book-member') || {}).value || 'Aisha (You)';

  if(!docVal || !dateVal || !timeVal || !reason){
    toast('Please complete doctor, date, time, and reason.');
    return;
  }

  var docName = docVal.split(' - ')[0];
  var found = doctors.find(function(d){ return d.name === docName; }) || {name:docName,spec:'Specialist',hosp:'Hospital',init:docName.split(' ').map(function(p){ return p[0]; }).join('').slice(0,2)};
  state.appointments.unshift({
    name: found.name,
    spec: found.spec,
    hosp: found.hosp,
    init: found.init,
    time: timeVal,
    date: new Date(dateVal).toLocaleDateString('en-US',{month:'short',day:'numeric'}),
    member: member,
    reason: reason
  });
  addNotification('var(--accent)','Appointment confirmed: '+found.name+' on '+new Date(dateVal).toLocaleDateString('en-US',{month:'short',day:'numeric'})+' at '+timeVal+'.','Just now');
  saveState();
  renderAppointments();
  updateDashboardStats();
  document.getElementById('book-reason').value = '';
  toast('Appointment booked successfully.');
  showPage('dashboard');
}

function renderAppointments(){
  var el = document.getElementById('appt-list');
  if(!el){ return; }
  el.innerHTML = state.appointments.slice(0,5).map(function(a){
    return '<div class="appt-item"><div class="appt-item-av">'+a.init+'</div><div class="appt-item-info"><div class="appt-item-name">'+a.name+'</div><div class="appt-item-spec">'+a.spec+' - '+a.hosp+' - '+a.member+'</div></div><div class="appt-item-right"><div class="appt-item-time">'+a.time+'</div><div class="appt-item-date">'+a.date+'</div></div></div>';
  }).join('');
}

function renderMedicines(){
  var dash = document.getElementById('dash-meds-list');
  var tracker = document.getElementById('tracker-meds-list');
  var markup = state.meds.map(function(m, i){
    var status = m.taken ? 'done' : 'due';
    var icon = m.taken ? '✓' : '!';
    var style = m.taken ? '' : ' style="border-color:rgba(255,107,107,0.2)"';
    return '<div class="med-item"'+style+'><div class="med-dot" style="background:'+m.color+'"></div><div class="med-name">'+m.name+'</div><div class="med-time">'+m.time+(m.note ? ' - '+m.note : '')+'</div><div class="med-check '+status+'" data-med-index="'+i+'">'+icon+'</div></div>';
  }).join('');
  if(dash){ dash.innerHTML = markup; }
  if(tracker){ tracker.innerHTML = markup; }

  var total = state.meds.length || 1;
  var taken = state.meds.filter(function(m){ return m.taken; }).length;
  var pct = Math.round((taken / total) * 100);
  var pctTxt = pct + '%';

  var dashPct = document.getElementById('dash-comp-pct');
  var dashFill = document.getElementById('dash-comp-fill');
  var trackerPct = document.getElementById('tracker-comp-pct');
  var trackerFill = document.getElementById('tracker-comp-fill');
  var dashStat = document.getElementById('dash-compliance');
  var trackerStat = document.getElementById('tracker-compliance');
  var trackerCount = document.getElementById('tracker-med-count');
  if(dashPct){ dashPct.textContent = pctTxt; }
  if(dashFill){ dashFill.style.width = pctTxt; }
  if(trackerPct){ trackerPct.textContent = pctTxt; }
  if(trackerFill){ trackerFill.style.width = pctTxt; }
  if(dashStat){ dashStat.textContent = pctTxt; }
  if(trackerStat){ trackerStat.textContent = pctTxt; }
  if(trackerCount){ trackerCount.textContent = String(state.meds.length); }
}

function toggleMedication(index){
  if(index < 0 || index >= state.meds.length){ return; }
  state.meds[index].taken = !state.meds[index].taken;
  addNotification('var(--accent2)', state.meds[index].name + (state.meds[index].taken ? ' marked as taken.' : ' marked as pending.'), 'Just now');
  saveState();
  renderMedicines();
  updateDashboardStats();
}

function addMedicine(){
  var name = window.prompt('Medicine name (e.g., Vitamin D3 1000 IU):');
  if(!name){ return; }
  var time = window.prompt('Time (e.g., 8:30 PM):','8:00 PM') || '8:00 PM';
  var note = window.prompt('Note (optional):','After meals') || '';
  var colors = ['#3eb8f0','#1affb2','#ff6b6b','#f0a500'];
  state.meds.push({name:name.trim(),time:time.trim(),note:note.trim(),color:colors[state.meds.length % colors.length],taken:false});
  addNotification('var(--accent)','New medicine added: '+name.trim(), 'Just now');
  saveState();
  renderMedicines();
  updateDashboardStats();
  toast('Medicine added to today\'s schedule.');
}

function renderRx(){
  var el = document.getElementById('rx-list');
  if(!el){ return; }
  el.innerHTML = state.rx.map(function(r){
    return '<div class="rx-card"><div class="rx-icon">'+r.icon+'</div><div class="rx-info"><div class="rx-name">'+r.name+'</div><div class="rx-doc">Prescribed by '+r.doc+'</div><div class="rx-date">'+r.date+'</div></div><div class="rx-actions"><button class="rx-btn">View</button><button class="rx-btn">Download</button></div></div>';
  }).join('');
}

function onRxUpload(ev){
  var file = ev.target.files && ev.target.files[0];
  if(!file){ return; }
  state.rx.unshift({name:file.name,doc:'Uploaded by you',date:nowDateLabel(),icon:'📄'});
  addNotification('var(--accent2)','Prescription uploaded: '+file.name, 'Just now');
  saveState();
  renderRx();
  updateDashboardStats();
  toast('Prescription uploaded and saved.');
  ev.target.value = '';
}

function simulateRxScan(){
  var generated = 'Scanned prescription - ' + new Date().toLocaleTimeString('en-US',{hour:'2-digit',minute:'2-digit'});
  state.rx.unshift({name:generated,doc:'Auto-scanned',date:nowDateLabel(),icon:'📸'});
  addNotification('var(--accent)','Handwritten prescription scanned successfully.', 'Just now');
  saveState();
  renderRx();
  updateDashboardStats();
  toast('Scan complete. Medicines extracted to records.');
}

function stars(n){
  return [1,2,3,4,5].map(function(i){ return '<span class="star'+(i <= n ? '' : ' empty')+'">★</span>'; }).join('');
}

function renderFeedback(){
  var el = document.getElementById('review-list');
  if(!el){ return; }
  el.innerHTML = state.reviews.map(function(r){
    return '<div class="review-card"><div class="rev-top"><div class="rev-av">'+r.name[0]+'</div><div class="rev-info"><div class="rev-name">'+r.name+' - '+r.doc+'</div><div class="rev-date">'+r.date+'</div></div><div class="stars">'+stars(r.rating)+'</div></div><div class="rev-text">'+r.text+'</div></div>';
  }).join('');
}

function renderRatingStars(){
  var el = document.getElementById('rating-stars');
  if(!el){ return; }
  el.innerHTML = [1,2,3,4,5].map(function(i){
    return '<span onclick="setRating('+i+')" style="font-size:1.4rem;cursor:pointer;color:'+(i <= userRating ? 'var(--warn)' : 'var(--surface3)')+'">★</span>';
  }).join('');
}

function setRating(n){
  userRating = n;
  renderRatingStars();
}

function submitReview(){
  var doc = (document.getElementById('review-doctor') || {}).value || '';
  var txt = ((document.getElementById('review-text') || {}).value || '').trim();
  if(!doc || !txt || userRating < 1){
    toast('Please choose doctor, rating, and review text.');
    return;
  }
  state.reviews.unshift({
    name:'You',
    doc:doc.split(' - ')[0],
    rating:userRating,
    date:nowDateLabel(),
    text:txt
  });
  addNotification('var(--accent2)','Thanks! Your review was submitted.', 'Just now');
  saveState();
  renderFeedback();
  document.getElementById('review-text').value = '';
  userRating = 0;
  renderRatingStars();
  toast('Review submitted.');
}

function renderFamily(){
  var el = document.getElementById('family-grid');
  if(!el){ return; }
  el.innerHTML = state.family.map(function(f){
    return '<div class="fam-card"><div class="fam-av" style="background:'+f.c+';color:'+f.tc+'">'+f.init+'</div><div class="fam-name">'+f.name+'</div><div class="fam-rel">'+f.rel+'</div><div class="fam-stats"><div class="fam-stat"><div class="fam-stat-n">'+f.appts+'</div><div class="fam-stat-l">Appointments</div></div><div class="fam-stat"><div class="fam-stat-n">'+f.meds+'</div><div class="fam-stat-l">Medicines</div></div></div></div>';
  }).join('');
}

function addFamilyMember(){
  var name = window.prompt('Family member name:');
  if(!name){ return; }
  var relation = window.prompt('Relation and age (e.g., Brother - 34 yrs):','Family member') || 'Family member';
  var initials = name.split(' ').map(function(p){ return p[0]; }).join('').slice(0,2).toUpperCase();
  state.family.push({name:name,rel:relation,init:initials,c:'rgba(62,184,240,0.1)',tc:'var(--accent)',appts:0,meds:0});
  addNotification('var(--accent)','Family profile added for '+name+'.', 'Just now');
  saveState();
  renderFamily();
  toast('Family member added.');
}

function renderSymptoms(){
  var el = document.getElementById('symptom-tags');
  if(!el){ return; }
  el.innerHTML = symptomList.map(function(s){
    return '<button class="stag" onclick="toggleSymptom(\''+s+'\',this)">'+s+'</button>';
  }).join('');
}

function toggleSymptom(s, btn){
  var i = selected.indexOf(s);
  if(i > -1){ selected.splice(i,1); btn.classList.remove('sel'); }
  else { selected.push(s); btn.classList.add('sel'); }
}

function setSev(v){
  sev = v;
  ['mild','mod','sev'].forEach(function(x){
    var n = document.getElementById('sev-' + x);
    if(n){ n.classList.remove('sel'); }
  });
  var target = document.getElementById('sev-' + v);
  if(target){ target.classList.add('sel'); }
}

function checkSymptoms(){
  var res = document.getElementById('symptom-result');
  if(!res){ return; }
  if(!selected.length){
    res.innerHTML = '<div style="font-size:.82rem;color:var(--muted)">Select at least one symptom to get recommendations.</div>';
    res.classList.add('show');
    return;
  }
  var rec = 'General Physician';
  if(selected.indexOf('Chest pain') > -1 || selected.indexOf('Shortness of breath') > -1) rec = 'Cardiologist';
  else if(selected.indexOf('Skin rash') > -1) rec = 'Dermatologist';
  else if(selected.indexOf('Back pain') > -1 || selected.indexOf('Joint pain') > -1) rec = 'Orthopedist';
  else if(selected.indexOf('Headache') > -1 || selected.indexOf('Dizziness') > -1) rec = 'Neurologist';

  var urgency = sev === 'sev' ? '<span class="badge badge-red" style="font-size:.78rem">High urgency</span>' : sev === 'mod' ? '<span class="badge badge-warn" style="font-size:.78rem">Moderate urgency</span>' : '<span class="badge badge-green" style="font-size:.78rem">Low urgency</span>';
  var severeHint = sev === 'sev' ? '<div style="font-size:.78rem;color:var(--danger);margin-top:.6rem">Severe symptoms selected. If condition worsens, use Emergency Mode immediately.</div>' : '';

  res.innerHTML = '<div style="font-size:.8rem;color:var(--muted);margin-bottom:.5rem">Based on your symptoms ('+selected.join(', ')+')</div><div style="font-size:.95rem;font-weight:500;margin-bottom:.35rem">Recommended specialist</div><div style="display:flex;align-items:center;gap:.55rem;margin-bottom:.75rem"><span class="badge badge-blue" style="font-size:.82rem;padding:.3rem .85rem">'+rec+'</span>'+urgency+'</div><div style="font-size:.8rem;color:var(--muted);line-height:1.6">This is a preliminary suggestion based on common symptom patterns and is not a medical diagnosis. Please consult a licensed physician.</div>'+severeHint+'<button class="btn-accent" style="margin-top:.85rem;padding:.55rem 1.2rem;border-radius:8px;font-size:.82rem" onclick="showPage(\'doctors\')">Find a '+rec+' -></button>';
  res.classList.add('show');
}

function addNotification(color, msg, time){
  state.notifs.unshift({color:color,msg:msg,time:time || 'Just now',read:false});
  renderNotifications();
}

function renderNotifications(){
  var el = document.getElementById('notif-list');
  if(!el){ return; }
  if(!state.notifs.length){
    el.innerHTML = '<div class="card" style="padding:1rem;color:var(--muted);font-size:.85rem">No notifications right now.</div>';
    updateNotificationBadge();
    return;
  }
  el.innerHTML = state.notifs.map(function(n, i){
    return '<div class="notif-item '+(n.read ? '' : 'unread')+'"><div class="notif-dot" style="background:'+n.color+'"></div><div class="notif-body"><div class="notif-msg">'+n.msg+'</div><div class="notif-actions"><div class="notif-time">'+n.time+'</div>'+(n.read ? '' : '<button class="notif-read-btn" data-notif-index="'+i+'">Mark read</button>')+'</div></div></div>';
  }).join('');
  updateNotificationBadge();
}

function markNotificationRead(i){
  if(i < 0 || i >= state.notifs.length){ return; }
  state.notifs[i].read = true;
  saveState();
  renderNotifications();
}

function markAllNotificationsRead(){
  state.notifs.forEach(function(n){ n.read = true; });
  saveState();
  renderNotifications();
  toast('All notifications marked as read.');
}

function updateNotificationBadge(){
  var badge = document.getElementById('notif-badge');
  if(!badge){ return; }
  var unread = state.notifs.filter(function(n){ return !n.read; }).length;
  badge.textContent = String(unread);
  badge.style.display = unread ? 'inline-block' : 'none';
}

function findNearestER(){
  var best = hospitals.filter(function(h){ return h.er; }).sort(function(a,b){
    if(a.beds === 'Available' && b.beds !== 'Available'){ return -1; }
    if(b.beds === 'Available' && a.beds !== 'Available'){ return 1; }
    return getWaitMins(a.wait) - getWaitMins(b.wait);
  })[0];
  if(!best){
    toast('No ER hospital available right now.');
    return;
  }
  var search = document.getElementById('hospital-search');
  if(search){ search.value = best.name; }
  renderHospitals();
  toast('Nearest ER: ' + best.name + ' (' + best.wait + ' wait).');
}

function submitContactForm(){
  var n = ((document.getElementById('contact-name') || {}).value || '').trim();
  var e = ((document.getElementById('contact-email') || {}).value || '').trim();
  var m = ((document.getElementById('contact-message') || {}).value || '').trim();
  if(!n || !e || !m){
    toast('Please complete name, email, and message.');
    return;
  }
  addNotification('var(--accent2)','Support ticket submitted. We will reach out shortly.', 'Just now');
  document.getElementById('contact-message').value = '';
  toast('Message sent successfully.');
  saveState();
}

function updateDashboardStats(){
  var apptCount = document.getElementById('dash-appt-count');
  var rxCount = document.getElementById('dash-rx-count');
  if(apptCount){ apptCount.textContent = String(state.appointments.length); }
  if(rxCount){ rxCount.textContent = String(state.rx.length); }
}


window.showPage = showPage;
window.login = login;
window.logout = logout;
window.quickBook = quickBook;
window.setRating = setRating;
window.setSev = setSev;
window.checkSymptoms = checkSymptoms;
window.toggleSymptom = toggleSymptom;

export function initLegacyApp() {
  window.showPage = showPage;
  window.login = login;
  window.logout = logout;
  window.quickBook = quickBook;
  window.setRating = setRating;
  window.setSev = setSev;
  window.checkSymptoms = checkSymptoms;
  window.toggleSymptom = toggleSymptom;

  loadState();
  if (state.loggedIn) {
    login(state.lastPage || 'dashboard');
  }
}
