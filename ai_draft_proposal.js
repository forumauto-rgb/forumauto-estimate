
// ============================================================
// AI下書き提案（AI Draft Proposal）
// 損傷エリア選択 → チェックリスト → AI下書き生成
// ============================================================

// --- ESTIMATE_SHEET_MASTER data ---
var ESTIMATE_SHEET_MASTER = [
  { id:1, name:'前部', parts:[
    {no:1,name:'フロントパネルグループ'},{no:2,name:'ライセンスプレート'},
    {no:3,name:'Fr/バンパー',subs:['リインホースメント']},{no:4,name:'Fr/ターニングシグナルランプ'},
    {no:5,name:'ラジエーターグリル'},{no:6,name:'ヘッドランプ'},
    {no:7,name:'フードパネル'},{no:8,name:'フードヒンジ'},
    {no:9,name:'Fr/バランスパネル'},{no:10,name:'Fr/フェンダー',side:'LR'},
    {no:11,name:'Fr/バンパー アッパーピース'}
  ]},
  { id:2, name:'フロント骨格', parts:[
    {no:1,name:'ラジエーターサポート'},{no:2,name:'Fr/クロスメンバー',subs:['エンジンアンダーカバー']},
    {no:3,name:'Fr/フェンダーエプロン',side:'LR'},{no:4,name:'Fr/サイドメンバー',side:'LR'},
    {no:5,name:'カウルパネル',subs:['トップサイドパネル']},{no:6,name:'ダッシュパネル',subs:['ギヤボックスサポートメンバー']},
    {no:7,name:'カウルサイドパネル'},{no:8,name:'Fr/フロアーパン'},
    {no:9,name:'パンフロアーサイドメンバー'},{no:10,name:'ロッカーアウターパネル'}
  ]},
  { id:3, name:'左右側面', parts:[
    {no:1,name:'Fr/ボデーピラー',side:'LR'},{no:2,name:'Fr/ドアパネル',side:'LR',subs:['ヒンジ']},
    {no:3,name:'センターボデーピラー',side:'LR'},{no:4,name:'ロッカーアウタパネル',side:'LR',subs:['フロアーパン']},
    {no:5,name:'Rr/ドアパネル',side:'LR',subs:['ヒンジ']}
  ]},
  { id:4, name:'後部', parts:[
    {no:1,name:'Rr/バンパー',subs:['リインホースメント']},{no:2,name:'ラッゲージドアパネル（バックドア）'},
    {no:3,name:'ボデーロワバックパネル'},{no:4,name:'Rr/バランスパネル'},
    {no:5,name:'Rr/クォーターパネル',side:'LR'},{no:6,name:'Rr/クォーターロックピラー',side:'LR'},
    {no:7,name:'ルーフサイドインナーパネル',side:'LR'},{no:8,name:'ホイルハウスアウターパネル',side:'LR'},
    {no:9,name:'ホイルハウスパネル',side:'LR'},{no:10,name:'Rr/ドアパネル',side:'LR'},
    {no:11,name:'センターボデーピラー',side:'LR',note:'後部側'},
    {no:12,name:'ロッカーアウタパネル',side:'LR',note:'後部側'},
    {no:13,name:'Fr/ドアパネル',side:'LR',note:'後部波及'},
    {no:14,name:'Rr/フロアーパン'},{no:15,name:'Rr/フロアークロスメンバー'},
    {no:16,name:'Rr/フロアーサイドパネル',side:'LR'},{no:17,name:'Rr/フロアーサイドメンバー',side:'LR'},
    {no:18,name:'アッパーバックパネル'}
  ]},
  { id:5, name:'ルーフパネル', parts:[
    {no:1,name:'ルーフパネル'},{no:2,name:'ヘッダーインナーパネル'},
    {no:3,name:'オープニングフレーム'},{no:4,name:'ルーフサイドアウターレール',side:'LR',subs:['インナー']},
    {no:5,name:'ルーフモール'},{no:6,name:'サンルーフ'}
  ]},
  { id:6, name:'ガラス関係', parts:[
    {no:1,name:'Fr/ウインドシールドガラス',subs:['材料費']},{no:2,name:'Rr/ウインドシールドガラス',subs:['材料費']},
    {no:3,name:'クォーターウィンドガラス'},{no:4,name:'ウインドモール'}
  ]},
  { id:7, name:'内装関係', parts:[
    {no:1,name:'インスルメントパネル'},{no:2,name:'コンビネーションメーター',subs:['ラジオ、ステレオ、コンポ']},
    {no:3,name:'コンソールボックス'},{no:4,name:'ヒーターブロアー'},
    {no:5,name:'クーラーユニット'},{no:6,name:'Fr/シート'},
    {no:7,name:'Rr/シート'},{no:8,name:'ヘッドライニング'},
    {no:9,name:'フロアーカーペット'},{no:10,name:'インナートリム'}
  ]},
  { id:8, name:'クーラー・ラジエーター', parts:[
    {no:1,name:'クーラーコンデンサー',subs:['リキッドタンク','コンプレッサー','アイドルプリー','ベルト','フロンガス']},
    {no:2,name:'ラジエーター',subs:['ラジエーターホース','リザーブタンク','クーリングファン']},
    {no:3,name:'インタークーラー',subs:['ウォーターポンプ']},{no:0,name:'LLC'}
  ]},
  { id:9, name:'パワートレーン関係', parts:[
    {no:1,name:'エンジン＆ミッション'},{no:2,name:'E/Gマウンティングブラケット'},
    {no:3,name:'プロペラ（ドライブ）シャフト'},{no:4,name:'マフラー'}
  ]},
  { id:10, name:'配線・配管関係', parts:[
    {no:1,name:'配線'},{no:2,name:'配管'},{no:3,name:'付属品'}
  ]},
  { id:11, name:'フロントサスペンション', parts:[
    {no:1,name:'Fr/サスペンション'},{no:2,name:'ホイルアライメント'},
    {no:3,name:'ホイルディスク'},{no:4,name:'タイヤ'}
  ]},
  { id:12, name:'リヤサスペンション＆アクスル', parts:[
    {no:1,name:'Rr/サスペンション'},{no:2,name:'ホイルディスク'},{no:3,name:'タイヤ'}
  ]},
  { id:13, name:'ステアリング', parts:[
    {no:1,name:'ステアリングコラム'},{no:2,name:'ステアリングギヤ＆リンケージ'},
    {no:3,name:'パワーステアリングポンプ'}
  ]},
  { id:14, name:'関連作業', parts:[
    {no:1,name:'各油脂類'},{no:2,name:'防錆剤'},{no:3,name:'アンダーコート'},
    {no:4,name:'ボデーシーラー'},{no:5,name:'ショートパーツ'},{no:6,name:'サイレンサーパット'}
  ]},
  { id:15, name:'塗装', parts:[
    {no:1,name:'塗装一式'},{no:2,name:'クリヤーバンパー塗装'},
    {no:3,name:'ストライプ'},{no:4,name:'チッピングコート'}
  ]},
  { id:16, name:'その他', parts:[
    {no:1,name:'写真代'},{no:2,name:'代車代'},{no:3,name:'レッカー代'},
    {no:4,name:'室内クリーニング'},{no:5,name:'カバー類クリーニング'},{no:6,name:'救助費用'}
  ]}
];

var DAMAGE_AREA_TO_SECTIONS = {
  '前部中央': [1,2,8,9,10,14,15],
  '前部左':   [1,2,3,6,8,10,11,14,15],
  '前部右':   [1,2,3,6,8,10,11,14,15],
  '左側面前': [1,3,6,7,10,14,15],
  '左側面後': [3,4,5,6,7,10,14,15],
  '右側面前': [1,3,6,7,10,14,15],
  '右側面後': [3,4,5,6,7,10,14,15],
  '後部中央': [4,6,7,9,10,12,14,15],
  '後部左':   [4,3,5,6,7,10,12,14,15],
  '後部右':   [4,3,5,6,7,10,12,14,15],
  '上部':     [5,6,7,14,15]
};

// --- State ---
var draftProposalState = {
  selectedAreas: [],
  checkedParts: [],
  loading: false
};

// --- CSS injection ---
(function injectDraftCSS(){
  var s = document.createElement('style');
  s.textContent = ''
  + '.dp-overlay { position:fixed; top:0; left:0; width:100%; height:100%; background:rgba(0,0,0,0.6); z-index:9999; display:flex; align-items:center; justify-content:center; }'
  + '.dp-modal { background:#fff; border-radius:12px; width:95%; max-width:900px; max-height:90vh; overflow-y:auto; padding:0; box-shadow:0 8px 32px rgba(0,0,0,0.3); }'
  + '.dp-header { background:linear-gradient(135deg,#1a365d,#2a5298); color:#fff; padding:16px 24px; border-radius:12px 12px 0 0; display:flex; justify-content:space-between; align-items:center; }'
  + '.dp-header h2 { margin:0; font-size:20px; }'
  + '.dp-close { background:none; border:none; color:#fff; font-size:28px; cursor:pointer; padding:0 8px; }'
  + '.dp-body { padding:20px 24px; }'
  + '.dp-step { margin-bottom:20px; }'
  + '.dp-step-title { font-size:16px; font-weight:bold; color:#1a365d; margin-bottom:12px; padding:8px 12px; background:#e8f0fe; border-radius:8px; }'
  + '.dp-car-diagram { display:grid; grid-template-columns:1fr 1fr 1fr; grid-template-rows:auto auto auto auto; gap:4px; max-width:500px; margin:0 auto; }'
  + '.dp-zone { border:2px solid #cbd5e0; border-radius:8px; padding:12px 8px; text-align:center; cursor:pointer; font-size:13px; font-weight:600; transition:all 0.2s; background:#f7fafc; min-height:50px; display:flex; align-items:center; justify-content:center; }'
  + '.dp-zone:hover { border-color:#3182ce; background:#ebf8ff; }'
  + '.dp-zone.selected { border-color:#e53e3e; background:#fff5f5; color:#e53e3e; box-shadow:0 0 0 2px rgba(229,62,62,0.3); }'
  + '.dp-zone-top { grid-column:1/4; }'
  + '.dp-sections { margin-top:12px; }'
  + '.dp-section-group { border:1px solid #e2e8f0; border-radius:8px; margin-bottom:8px; overflow:hidden; }'
  + '.dp-section-header { background:#f7fafc; padding:10px 14px; font-weight:bold; font-size:14px; color:#2d3748; cursor:pointer; display:flex; justify-content:space-between; align-items:center; border-bottom:1px solid #e2e8f0; }'
  + '.dp-section-header:hover { background:#edf2f7; }'
  + '.dp-section-parts { padding:8px 14px; display:none; }'
  + '.dp-section-parts.open { display:block; }'
  + '.dp-part-row { display:flex; align-items:center; padding:4px 0; font-size:13px; }'
  + '.dp-part-row label { margin-left:8px; cursor:pointer; flex:1; }'
  + '.dp-part-row input[type=checkbox] { width:18px; height:18px; cursor:pointer; }'
  + '.dp-actions { display:flex; gap:12px; justify-content:center; padding:16px 24px; border-top:1px solid #e2e8f0; }'
  + '.dp-btn { padding:12px 32px; border:none; border-radius:8px; font-size:16px; font-weight:bold; cursor:pointer; transition:all 0.2s; }'
  + '.dp-btn-primary { background:linear-gradient(135deg,#e53e3e,#c53030); color:#fff; }'
  + '.dp-btn-primary:hover { background:linear-gradient(135deg,#c53030,#9b2c2c); }'
  + '.dp-btn-primary:disabled { background:#a0aec0; cursor:not-allowed; }'
  + '.dp-btn-secondary { background:#edf2f7; color:#2d3748; }'
  + '.dp-btn-secondary:hover { background:#e2e8f0; }'
  + '.dp-loading { text-align:center; padding:20px; }'
  + '.dp-loading .spinner { display:inline-block; width:40px; height:40px; border:4px solid #e2e8f0; border-top:4px solid #e53e3e; border-radius:50%; animation:dpSpin 0.8s linear infinite; }'
  + '@keyframes dpSpin { to { transform:rotate(360deg); } }'
  + '.dp-result { margin-top:12px; }'
  + '.dp-result-item { display:flex; align-items:center; padding:6px 10px; border-bottom:1px solid #f0f0f0; font-size:13px; }'
  + '.dp-result-item:hover { background:#f7fafc; }'
  + '.dp-result-item label { margin-left:8px; flex:1; }'
  + '.dp-no-area { text-align:center; color:#a0aec0; padding:20px; font-size:14px; }'
  + '.dp-select-all { font-size:12px; color:#3182ce; cursor:pointer; text-decoration:underline; }'
  + '.dp-area-tags { display:flex; flex-wrap:wrap; gap:6px; margin-top:8px; margin-bottom:12px; }'
  + '.dp-area-tag { background:#fed7d7; color:#c53030; padding:4px 10px; border-radius:12px; font-size:12px; font-weight:600; }'
  ;
  document.head.appendChild(s);
})();

// --- Modal builder ---
function showDraftProposalModal() {
  // Remove existing
  var old = document.getElementById('draftProposalOverlay');
  if (old) old.remove();

  draftProposalState.selectedAreas = [];
  draftProposalState.checkedParts = [];

  var h = '';
  h += '<div class="dp-overlay" id="draftProposalOverlay" onclick="if(event.target===this)closeDraftProposal()">';
  h += '<div class="dp-modal">';

  // Header
  h += '<div class="dp-header">';
  h += '<h2>🤖 AI下書き提案</h2>';
  h += '<button class="dp-close" onclick="closeDraftProposal()">&times;</button>';
  h += '</div>';

  h += '<div class="dp-body">';

  // Step 1: Damage area selection
  h += '<div class="dp-step">';
  h += '<div class="dp-step-title">① 損傷エリアをタップ（複数選択可）</div>';
  h += '<div class="dp-car-diagram">';
  // Top row: roof
  h += '<div class="dp-zone dp-zone-top" data-area="上部" onclick="toggleDraftArea(this)">🔝 上部（ルーフ）</div>';
  // Front row
  h += '<div class="dp-zone" data-area="前部左" onclick="toggleDraftArea(this)">↖ 前部左</div>';
  h += '<div class="dp-zone" data-area="前部中央" onclick="toggleDraftArea(this)">⬆ 前部中央</div>';
  h += '<div class="dp-zone" data-area="前部右" onclick="toggleDraftArea(this)">↗ 前部右</div>';
  // Side row
  h += '<div class="dp-zone" data-area="左側面前" onclick="toggleDraftArea(this)">◀ 左側面前</div>';
  h += '<div class="dp-zone" style="background:#e2e8f0;cursor:default;font-size:24px;">🚗</div>';
  h += '<div class="dp-zone" data-area="右側面前" onclick="toggleDraftArea(this)">▶ 右側面前</div>';
  // Side row 2
  h += '<div class="dp-zone" data-area="左側面後" onclick="toggleDraftArea(this)">◀ 左側面後</div>';
  h += '<div class="dp-zone" style="background:#e2e8f0;cursor:default;font-size:11px;color:#718096;">左＝助手席<br>右＝運転席</div>';
  h += '<div class="dp-zone" data-area="右側面後" onclick="toggleDraftArea(this)">▶ 右側面後</div>';
  // Rear row
  h += '<div class="dp-zone" data-area="後部左" onclick="toggleDraftArea(this)">↙ 後部左</div>';
  h += '<div class="dp-zone" data-area="後部中央" onclick="toggleDraftArea(this)">⬇ 後部中央</div>';
  h += '<div class="dp-zone" data-area="後部右" onclick="toggleDraftArea(this)">↘ 後部右</div>';
  h += '</div>'; // car-diagram
  h += '</div>'; // step 1

  // Step 2: Checklist (populated dynamically)
  h += '<div class="dp-step">';
  h += '<div class="dp-step-title">② 点検チェックリスト <span class="dp-select-all" onclick="toggleAllDraftParts()">[全選択/全解除]</span></div>';
  h += '<div id="dpSelectedAreas" class="dp-area-tags"></div>';
  h += '<div id="dpChecklistArea" class="dp-sections">';
  h += '<div class="dp-no-area">↑ 損傷エリアを選択すると、関連する点検項目が表示されます</div>';
  h += '</div>';
  h += '</div>'; // step 2

  // Step 3: AI result (populated after generation)
  h += '<div class="dp-step" id="dpResultArea" style="display:none;">';
  h += '<div class="dp-step-title">③ AI下書き結果</div>';
  h += '<div id="dpResultContent"></div>';
  h += '</div>';

  h += '</div>'; // dp-body

  // Actions
  h += '<div class="dp-actions">';
  h += '<button class="dp-btn dp-btn-secondary" onclick="closeDraftProposal()">閉じる</button>';
  h += '<button class="dp-btn dp-btn-primary" id="dpGenerateBtn" onclick="generateDraftProposal()" disabled>🤖 AI下書き生成</button>';
  h += '</div>';

  h += '</div>'; // dp-modal
  h += '</div>'; // dp-overlay

  document.body.insertAdjacentHTML('beforeend', h);
}

function closeDraftProposal() {
  var el = document.getElementById('draftProposalOverlay');
  if (el) el.remove();
}

// --- Zone toggle ---
function toggleDraftArea(el) {
  var area = el.getAttribute('data-area');
  if (!area) return;
  el.classList.toggle('selected');

  var idx = draftProposalState.selectedAreas.indexOf(area);
  if (idx >= 0) {
    draftProposalState.selectedAreas.splice(idx, 1);
  } else {
    draftProposalState.selectedAreas.push(area);
  }
  updateDraftChecklist();
}

// --- Checklist update ---
function updateDraftChecklist() {
  var areas = draftProposalState.selectedAreas;
  var tagsEl = document.getElementById('dpSelectedAreas');
  var listEl = document.getElementById('dpChecklistArea');
  var genBtn = document.getElementById('dpGenerateBtn');

  // Update area tags
  var th = '';
  areas.forEach(function(a) { th += '<span class="dp-area-tag">' + a + '</span>'; });
  tagsEl.innerHTML = th;

  if (areas.length === 0) {
    listEl.innerHTML = '<div class="dp-no-area">↑ 損傷エリアを選択すると、関連する点検項目が表示されます</div>';
    genBtn.disabled = true;
    return;
  }

  // Collect unique section IDs
  var sectionIdSet = {};
  areas.forEach(function(a) {
    var ids = DAMAGE_AREA_TO_SECTIONS[a] || [];
    ids.forEach(function(id) { sectionIdSet[id] = true; });
  });
  var sectionIds = Object.keys(sectionIdSet).map(Number).sort(function(a,b){return a-b;});

  // Build checklist
  var ch = '';
  sectionIds.forEach(function(sid) {
    var sec = ESTIMATE_SHEET_MASTER.find(function(s) { return s.id === sid; });
    if (!sec) return;

    ch += '<div class="dp-section-group">';
    ch += '<div class="dp-section-header" onclick="toggleDraftSection(this)">';
    ch += '<span>[' + sec.id + '] ' + sec.name + ' (' + sec.parts.length + '項目)</span>';
    ch += '<span style="font-size:12px;">▼</span>';
    ch += '</div>';
    ch += '<div class="dp-section-parts">';

    sec.parts.forEach(function(p) {
      var key = sec.id + '-' + p.no;
      if (p.side === 'LR') {
        // Left
        ch += '<div class="dp-part-row">';
        ch += '<input type="checkbox" id="dp_' + key + '_L" data-sec="' + sec.id + '" data-part="左 ' + p.name + '" checked onchange="updateDraftGenBtn()">';
        ch += '<label for="dp_' + key + '_L">左 ' + p.name + '</label>';
        ch += '</div>';
        // Right
        ch += '<div class="dp-part-row">';
        ch += '<input type="checkbox" id="dp_' + key + '_R" data-sec="' + sec.id + '" data-part="右 ' + p.name + '" checked onchange="updateDraftGenBtn()">';
        ch += '<label for="dp_' + key + '_R">右 ' + p.name + '</label>';
        ch += '</div>';
      } else {
        ch += '<div class="dp-part-row">';
        ch += '<input type="checkbox" id="dp_' + key + '" data-sec="' + sec.id + '" data-part="' + p.name + '" checked onchange="updateDraftGenBtn()">';
        ch += '<label for="dp_' + key + '">' + p.name + '</label>';
        ch += '</div>';
      }
      // Subs
      if (p.subs) {
        p.subs.forEach(function(sub, si) {
          var subKey = key + '_s' + si;
          if (p.side === 'LR') {
            ch += '<div class="dp-part-row" style="padding-left:24px;">';
            ch += '<input type="checkbox" id="dp_' + subKey + '_L" data-sec="' + sec.id + '" data-part="左 ' + p.name + ' ' + sub + '" checked onchange="updateDraftGenBtn()">';
            ch += '<label for="dp_' + subKey + '_L" style="color:#718096;">└ 左 ' + sub + '</label>';
            ch += '</div>';
            ch += '<div class="dp-part-row" style="padding-left:24px;">';
            ch += '<input type="checkbox" id="dp_' + subKey + '_R" data-sec="' + sec.id + '" data-part="右 ' + p.name + ' ' + sub + '" checked onchange="updateDraftGenBtn()">';
            ch += '<label for="dp_' + subKey + '_R" style="color:#718096;">└ 右 ' + sub + '</label>';
            ch += '</div>';
          } else {
            ch += '<div class="dp-part-row" style="padding-left:24px;">';
            ch += '<input type="checkbox" id="dp_' + subKey + '" data-sec="' + sec.id + '" data-part="' + p.name + ' ' + sub + '" checked onchange="updateDraftGenBtn()">';
            ch += '<label for="dp_' + subKey + '" style="color:#718096;">└ ' + sub + '</label>';
            ch += '</div>';
          }
        });
      }
    });

    ch += '</div>'; // section-parts
    ch += '</div>'; // section-group
  });

  listEl.innerHTML = ch;
  genBtn.disabled = false;
}

function toggleDraftSection(headerEl) {
  var parts = headerEl.nextElementSibling;
  parts.classList.toggle('open');
  var arrow = headerEl.querySelector('span:last-child');
  arrow.textContent = parts.classList.contains('open') ? '▲' : '▼';
}

function toggleAllDraftParts() {
  var cbs = document.querySelectorAll('#dpChecklistArea input[type=checkbox]');
  if (cbs.length === 0) return;
  // Check if all are checked
  var allChecked = true;
  cbs.forEach(function(cb) { if (!cb.checked) allChecked = false; });
  cbs.forEach(function(cb) { cb.checked = !allChecked; });
  updateDraftGenBtn();
}

function updateDraftGenBtn() {
  var cbs = document.querySelectorAll('#dpChecklistArea input[type=checkbox]:checked');
  var btn = document.getElementById('dpGenerateBtn');
  if (btn) btn.disabled = cbs.length === 0;
}

// --- Get checked parts ---
function getCheckedDraftParts() {
  var cbs = document.querySelectorAll('#dpChecklistArea input[type=checkbox]:checked');
  var parts = [];
  cbs.forEach(function(cb) {
    parts.push({
      section: cb.getAttribute('data-sec'),
      name: cb.getAttribute('data-part')
    });
  });
  return parts;
}

// --- AI Draft Generation ---
async function generateDraftProposal() {
  var checkedParts = getCheckedDraftParts();
  if (checkedParts.length === 0) {
    alert('点検項目を1つ以上チェックしてください');
    return;
  }

  var genBtn = document.getElementById('dpGenerateBtn');
  genBtn.disabled = true;
  genBtn.textContent = '⏳ AI生成中...';

  // Show loading
  var resultArea = document.getElementById('dpResultArea');
  resultArea.style.display = 'block';
  var resultContent = document.getElementById('dpResultContent');
  resultContent.innerHTML = '<div class="dp-loading"><div class="spinner"></div><p>AIが下書きを作成中です...</p></div>';

  // Gather vehicle info
  var cN = (document.getElementById('cN') || {}).value || '';
  var cModel = (document.getElementById('cModel') || {}).value || '';
  var cCol = (document.getElementById('cCol') || {}).value || '';
  var cG = (document.getElementById('cG') || {}).value || '';

  // Build section summary from checked parts
  var sectionSummary = {};
  checkedParts.forEach(function(p) {
    var secId = p.section;
    if (!sectionSummary[secId]) {
      var sec = ESTIMATE_SHEET_MASTER.find(function(s) { return s.id == secId; });
      sectionSummary[secId] = { name: sec ? sec.name : secId, parts: [] };
    }
    sectionSummary[secId].parts.push(p.name);
  });

  var checklistText = '';
  Object.keys(sectionSummary).forEach(function(sid) {
    var s = sectionSummary[sid];
    checklistText += '[' + sid + '] ' + s.name + ': ' + s.parts.join(', ') + '\n';
  });

  // Build the prompt for AI
  var areasText = draftProposalState.selectedAreas.join('、');

  var systemPrompt = '';
  systemPrompt += 'あなたは自動車鈑金塗装の見積作成アシスタントです。\n';
  systemPrompt += '事故車見積シートの点検チェックリストに基づいて、見積の下書き項目を提案してください。\n\n';
  systemPrompt += '【出力ルール】\n';
  systemPrompt += '- 必ず以下のJSON形式で出力してください：\n';
  systemPrompt += '```json\n{"ready":true,"tasks":[\n';
  systemPrompt += '  {"name":"部位名","process":"工程（取替/脱着/鈑金/塗装/点検）","tag":"部位タグ","hours":0.0,"reason":"理由"}\n';
  systemPrompt += ']}\n```\n';
  systemPrompt += '- processは以下から選択: 取替, 脱着, 鈑金修理, 鈑金(軽), 塗装, 部分塗装, ぼかし塗装, 点検, 交換, 修理\n';
  systemPrompt += '- hoursは標準的な工数（時間）を入れてください\n';
  systemPrompt += '- 損傷エリアと点検部位を考慮し、現実的に必要な作業のみ提案してください\n';
  systemPrompt += '- 不要な部位（損傷が及ばないと考えられる部位）は含めないでください\n';
  systemPrompt += '- tagには最も近いPARTS_DATAのパネル名を推定してください\n';

  var userMsg = '';
  userMsg += '【車両情報】\n';
  if (cN) userMsg += '車名: ' + cN + '\n';
  if (cModel) userMsg += '型式: ' + cModel + '\n';
  if (cCol) userMsg += '色: ' + cCol + '\n';
  if (cG) userMsg += '車格: ' + cG + '\n';
  userMsg += '\n【損傷エリア】' + areasText + '\n\n';
  userMsg += '【点検チェックリスト（チェック済み項目）】\n' + checklistText;
  userMsg += '\n上記の損傷エリアとチェック済み部位に基づいて、見積下書きを作成してください。';

  try {
    // Call AI proxy (same pattern as aiChatCallAPI)
    var SUPABASE_URL = 'https://uhppgdwbyrijnqpvusxw.supabase.co';
    var SUPABASE_ANON = document.querySelector('script')
      ? (() => {
          // Try to get the key from the page's existing variable
          try { return SUPABASE_KEY || ''; } catch(e) { return ''; }
        })()
      : '';

    var resp = await fetch(SUPABASE_URL + '/functions/v1/ai-proxy', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': 'Bearer ' + SUPABASE_ANON
      },
      body: JSON.stringify({
        model: 'claude-sonnet-4-6',
        max_tokens: 6000,
        system: systemPrompt,
        messages: [{ role: 'user', content: userMsg }]
      }),
      signal: AbortSignal.timeout(45000)
    });

    if (!resp.ok) throw new Error('AI応答エラー: ' + resp.status);

    var data = await resp.json();
    var text = '';
    if (data.result) {
      text = data.result;
    } else if (data.content && data.content[0]) {
      text = data.content[0].text || '';
    }

    // Extract JSON
    var jsonMatch = text.match(/```json\s*([\s\S]*?)```/);
    if (!jsonMatch) jsonMatch = text.match(/(\{[\s\S]*"tasks"[\s\S]*\})/);
    if (!jsonMatch) throw new Error('AI応答からJSONを抽出できませんでした');

    var parsed = JSON.parse(jsonMatch[1]);
    if (!parsed.tasks || !Array.isArray(parsed.tasks)) throw new Error('tasksが見つかりません');

    showDraftResults(parsed.tasks);

  } catch(err) {
    resultContent.innerHTML = '<div style="color:#e53e3e;padding:16px;text-align:center;">❌ エラー: ' + err.message + '</div>';
    genBtn.disabled = false;
    genBtn.textContent = '🤖 AI下書き生成';
  }
}

// --- Show AI results ---
function showDraftResults(tasks) {
  var genBtn = document.getElementById('dpGenerateBtn');
  genBtn.textContent = '🤖 再生成';
  genBtn.disabled = false;

  var resultContent = document.getElementById('dpResultContent');
  var rh = '';
  rh += '<div style="margin-bottom:8px;font-size:13px;color:#4a5568;">AI提案: ' + tasks.length + '件の作業項目 <span class="dp-select-all" onclick="toggleAllDraftResults()">[全選択/全解除]</span></div>';

  tasks.forEach(function(t, i) {
    rh += '<div class="dp-result-item">';
    rh += '<input type="checkbox" id="dpR_' + i + '" checked>';
    rh += '<label for="dpR_' + i + '">';
    rh += '<strong>' + (t.name || '') + '</strong>';
    rh += ' <span style="color:#718096;">(' + (t.process || '') + ')</span>';
    if (t.hours) rh += ' <span style="color:#3182ce;">' + t.hours + 'h</span>';
    if (t.reason) rh += '<br><span style="font-size:11px;color:#a0aec0;">→ ' + t.reason + '</span>';
    rh += '</label>';
    rh += '</div>';
  });

  rh += '<div style="text-align:center;margin-top:16px;">';
  rh += '<button class="dp-btn dp-btn-primary" onclick="applyDraftResults()" style="background:linear-gradient(135deg,#38a169,#276749);">✅ チェック済みを見積に追加</button>';
  rh += '</div>';

  resultContent.innerHTML = rh;

  // Store tasks for applying
  draftProposalState.aiTasks = tasks;
}

function toggleAllDraftResults() {
  var cbs = document.querySelectorAll('#dpResultContent input[type=checkbox]');
  var allChecked = true;
  cbs.forEach(function(cb) { if (!cb.checked) allChecked = false; });
  cbs.forEach(function(cb) { cb.checked = !allChecked; });
}

// --- Apply to estimate ---
function applyDraftResults() {
  var tasks = draftProposalState.aiTasks || [];
  var cbs = document.querySelectorAll('#dpResultContent input[type=checkbox]');
  var selectedTasks = [];

  cbs.forEach(function(cb, i) {
    if (cb.checked && tasks[i]) selectedTasks.push(tasks[i]);
  });

  if (selectedTasks.length === 0) {
    alert('追加する項目を選択してください');
    return;
  }

  // Build items for addItemsWithDupCheck
  var baseRate = 5500;
  try { baseRate = typeof BASE_RATE !== 'undefined' ? BASE_RATE : 5500; } catch(e) {}

  var candidates = selectedTasks.map(function(t) {
    var isPaint = (t.process || '').indexOf('塗装') >= 0;
    var rate = baseRate;
    try {
      if (isPaint && typeof paintCoeff !== 'undefined') {
        rate = baseRate * paintCoeff;
      } else if (typeof laborCoeff !== 'undefined') {
        rate = baseRate * laborCoeff;
      }
    } catch(e) {}

    var hours = parseFloat(t.hours) || 0;
    return {
      name: t.name || '',
      process: t.process || '',
      tag: t.tag || t.name || '',
      hours: hours,
      cost: Math.round(rate * hours),
      price: 0,
      reason: t.reason || 'AI下書き提案'
    };
  });

  // Use addItemsWithDupCheck
  try {
    addItemsWithDupCheck(candidates);
  } catch(e) {
    alert('項目の追加に失敗しました: ' + e.message);
    return;
  }

  // Close modal and switch to estimate tab
  closeDraftProposal();
  try { ST('estimate', document.querySelector('.tab.active')); } catch(e) {}
  try { autoSave(); } catch(e) {}

  // Notify
  try {
    if (typeof notify === 'function') {
      notify('AI下書き: ' + selectedTasks.length + '件の作業を追加しました', 'success');
    }
  } catch(e) {}
}

// --- Insert button into existing UI (with retry for dynamically created buttons) ---
(function insertDraftButton() {
  var attempts = 0;
  var maxAttempts = 300; // try for up to 5 seconds

  function tryInsert() {
    if (document.getElementById('aiDraftProposalBtn')) return; // already inserted

    var btns = document.querySelectorAll('button');
    var dmgBtn = null;
    btns.forEach(function(b) {
      if (b.textContent.indexOf('損傷伝播チェック') >= 0) dmgBtn = b;
    });

    if (dmgBtn) {
      var newBtn = document.createElement('button');
      newBtn.id = 'aiDraftProposalBtn';
      newBtn.className = dmgBtn.className || '';
      newBtn.style.cssText = 'margin-top:8px;background:linear-gradient(135deg,#e53e3e,#c53030);color:#fff;border:none;padding:10px 16px;border-radius:8px;font-size:14px;font-weight:bold;cursor:pointer;width:100%;';
      newBtn.innerHTML = '🤖 AI下書き提案';
      newBtn.onclick = showDraftProposalModal;
      dmgBtn.parentNode.insertBefore(newBtn, dmgBtn.nextSibling);
      return;
    }

    attempts++;
    if (attempts < maxAttempts) {
      setTimeout(tryInsert, 100);
    }
  }

  // Try immediately, on DOMContentLoaded, and on load
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', tryInsert);
  } else {
    tryInsert();
  }
  window.addEventListener('load', tryInsert);
})();

// MutationObserver fallback for button insertion
(function observeForDraftButton() {
  if (document.getElementById("aiDraftProposalBtn")) return;
  var observer = new MutationObserver(function(mutations) {
    if (document.getElementById("aiDraftProposalBtn")) { observer.disconnect(); return; }
    var btns = document.querySelectorAll("button");
    var dmgBtn = null;
    btns.forEach(function(b) {
      if (b.textContent.indexOf("損傷伝播チェック") >= 0) dmgBtn = b;
    });
    if (dmgBtn) {
      var newBtn = document.createElement("button");
      newBtn.id = "aiDraftProposalBtn";
      newBtn.className = dmgBtn.className || "";
      newBtn.style.cssText = "margin-top:8px;background:linear-gradient(135deg,#e53e3e,#c53030);color:#fff;border:none;padding:10px 16px;border-radius:8px;font-size:14px;font-weight:bold;cursor:pointer;width:100%;";
      newBtn.innerHTML = "\ud83e\udd16 AI下書き提案";
      newBtn.onclick = showDraftProposalModal;
      dmgBtn.parentNode.insertBefore(newBtn, dmgBtn.nextSibling);
      observer.disconnect();
    }
  });
  observer.observe(document.body, {childList: true, subtree: true});
  var _pollId = setInterval(function() { if (document.getElementById("aiDraftProposalBtn")) { clearInterval(_pollId); return; } var _btns = document.querySelectorAll("button"); var _dmg = null; _btns.forEach(function(b) { if (b.textContent.indexOf("損傷伝播チェック") >= 0) _dmg = b; }); if (_dmg) { var _n = document.createElement("button"); _n.id = "aiDraftProposalBtn"; _n.className = _dmg.className || ""; _n.style.cssText = "margin-top:8px;background:linear-gradient(135deg,#e53e3e,#c53030);color:#fff;border:none;padding:10px 16px;border-radius:8px;font-size:14px;font-weight:bold;cursor:pointer;width:100%;"; _n.innerHTML = "🤖 AI下書き提案"; _n.onclick = showDraftProposalModal; _dmg.parentNode.insertBefore(_n, _dmg.nextSibling); clearInterval(_pollId); observer.disconnect(); } }, 1000); setTimeout(function() { observer.disconnect(); clearInterval(_pollId); }, 60000);
})();
