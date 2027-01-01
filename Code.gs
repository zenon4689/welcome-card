// 구글 시트의 확장 프로그램 > Apps Script에 붙여 넣는 코드입니다.
// 아래 따옴표 안에 MC 화면에서 쓸 비밀번호를 직접 정해 주세요. 이 비밀번호는 GitHub에 올리지 마세요.
const MC_PASSWORD = '';

const SHEET = '응답';
const MAX_ROWS = 300;
const FIELDS = ['name', 'mbti', 'home', 'into', 'food', 'song', 'rest', 'good', 'year', 'group', 'talk'];
const TITLES = ['이름', '내 MBTI는', '나는 집이 좋아, 밖이 좋아', '요즘 빠져 있는 것은', '매일 먹을 수 있는 음식은', '요즘 자주 듣는 노래는', '쉬는 날 주로 하는 일은', '은근히 잘하는 것은', '올해 꼭 해 보고 싶은 것은', '청년부에서 해 보고 싶은 것은', '나에게 이 얘기로 말 걸어 주세요'];

function doGet() { return out({ ok: true, ready: true }); }

function doPost(e) {
  try {
    const q = JSON.parse(e.postData.contents);
    if (q.action === 'add') return out(add(q));
    if (q.action === 'list') return out(list(q));
    return out({ ok: false, error: 'action' });
  } catch (err) {
    return out({ ok: false, error: 'bad_request' });
  }
}

function add(q) {
  const id = String(q.id || '');
  if (!/^[0-9a-f]{24}$/.test(id) || !q.data) return { ok: false, error: 'bad_request' };
  const row = FIELDS.map(k => clean(q.data[k]));
  if (!row[0]) return { ok: false, error: 'name' };
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const s = sheet();
    const last = s.getLastRow();
    const ids = last > 1 ? s.getRange(2, 1, last - 1, 1).getValues().map(r => String(r[0])) : [];
    const at = ids.indexOf(id);
    if (at < 0 && ids.length >= MAX_ROWS) return { ok: false, error: 'full' };
    const range = s.getRange(at < 0 ? last + 1 : at + 2, 1, 1, FIELDS.length + 2);
    range.setNumberFormat('@'); // 입력한 글자가 수식으로 실행되지 않게 합니다.
    range.setValues([[id, new Date().toISOString()].concat(row)]);
    SpreadsheetApp.flush();
    return { ok: true };
  } finally {
    lock.releaseLock();
  }
}

function list(q) {
  if (!MC_PASSWORD) return { ok: false, error: 'no_password' };
  if (q.pw !== MC_PASSWORD) { Utilities.sleep(1500); return { ok: false, error: 'password' }; }
  const s = sheet();
  const last = s.getLastRow();
  if (last < 2) return { ok: true, rows: [] };
  const rows = s.getRange(2, 3, last - 1, FIELDS.length).getValues()
    .map(r => r.reduce((o, v, i) => { o[FIELDS[i]] = String(v); return o; }, {}))
    .filter(r => r.name);
  return { ok: true, rows: rows };
}

function sheet() {
  const book = SpreadsheetApp.getActiveSpreadsheet();
  let s = book.getSheetByName(SHEET);
  if (!s) {
    s = book.insertSheet(SHEET);
    s.getRange(1, 1, 1, FIELDS.length + 2).setValues([['번호', '시간'].concat(TITLES)]);
    s.setFrozenRows(1);
  }
  return s;
}

function clean(v) {
  const t = String(v == null ? '' : v).replace(/\s+/g, ' ').trim().slice(0, 40);
  return /^[=+\-@]/.test(t) ? ' ' + t : t;
}

function out(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
