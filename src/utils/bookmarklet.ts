import type { MaimaiWrappedData } from '../types/maimai';

export function getRawBookmarkletScript(): string {
  return `(async function(){
  if (!location.host.includes('maimaidx-eng.com') && !location.host.includes('maimaidx.jp')) {
    alert('Please open maimai DX NET (maimaidx-eng.com or maimaidx.jp), log in, and then run this!');
    return;
  }
  const region = location.host.includes('eng') ? 'INTL' : 'JP';
  const targetYear = 2026;
  const box = document.createElement('div');
  box.style.cssText = 'position:fixed;inset:0;z-index:999999;background:rgba(2,6,23,0.92);color:#f8fafc;display:flex;align-items:center;justify-content:center;font-family:system-ui,sans-serif;padding:16px;';
  const card = document.createElement('div');
  card.style.cssText = 'max-width:440px;width:100%;background:#0f172a;border:1px solid #38bdf8;border-radius:16px;padding:24px;text-align:center;box-shadow:0 20px 50px rgba(0,0,0,0.6);';
  const h2 = document.createElement('h2');
  h2.style.cssText = 'margin:0 0 8px;font-size:20px;color:#38bdf8;';
  h2.textContent = 'maimai DX Wrapped ' + targetYear + ' Exporter';
  const statusEl = document.createElement('p');
  statusEl.style.cssText = 'margin:0 0 16px;font-size:14px;color:#cbd5e1;';
  statusEl.textContent = 'Fetching profile & play data...';
  const actionsEl = document.createElement('div');
  actionsEl.style.cssText = 'display:none;gap:10px;justify-content:center;flex-wrap:wrap;';
  card.append(h2, statusEl, actionsEl);
  box.appendChild(card);
  document.body.appendChild(box);

  const fetchDoc = async (path) => {
    const res = await fetch(path, { credentials: 'include' });
    const html = await res.text();
    return new DOMParser().parseFromString(html, 'text/html');
  };

  try {
    const homeDoc = await fetchDoc('/maimai-mobile/home/');
    const name = homeDoc.querySelector('.name_block')?.textContent?.trim() || 'Player';
    const rating = parseInt(homeDoc.querySelector('.rating_block')?.textContent?.replace(/[^0-9]/g, '') || '0', 10);
    const title = homeDoc.querySelector('.trophy_inner_block')?.textContent?.trim() || 'maimai Player';

    statusEl.textContent = 'Fetching player play counts...';
    const pdDoc = await fetchDoc('/maimai-mobile/playerData/');
    const pdText = pdDoc.body.textContent || '';
    const allPlayMatches = Array.from(pdText.matchAll(/(?:Play Count|プレイ回数)\\D*(\\d+)/gi)).map((m) => parseInt(m[1], 10));
    const currentVersionPlays = allPlayMatches[0] || 0;
    const totalPlayCount = allPlayMatches.length > 1 ? Math.max(...allPlayMatches) : currentVersionPlays;

    statusEl.textContent = 'Fetching 2026 recent play history...';
    const recDoc = await fetchDoc('/maimai-mobile/record/');
    const recentPlays = [];
    const recBlocks = recDoc.querySelectorAll('.p_10.t_l.f_0.v_b');
    recBlocks.forEach((b) => {
      const dateEl = b.querySelector('.sub_title .v_b') || b.querySelector('.playlog_date');
      const dateStr = dateEl ? dateEl.textContent.trim() : '';
      if (!dateStr.includes(String(targetYear))) return;
      const titleEl = b.querySelector('.basic_block.break') || b.querySelector('.basic_block');
      const achEl = b.querySelector('.playlog_achievement_txt');
      if (!titleEl || !achEl) return;
      const ach = parseFloat(achEl.textContent.replace('%', '').trim());
      if (isNaN(ach)) return;
      const diffImg = b.querySelector('.playlog_diff')?.getAttribute('src') || '';
      let difficulty = 'Master';
      if (diffImg.includes('remaster')) difficulty = 'Re:MASTER';
      else if (diffImg.includes('master')) difficulty = 'Master';
      else if (diffImg.includes('expert')) difficulty = 'Expert';
      else if (diffImg.includes('advanced')) difficulty = 'Advanced';
      else if (diffImg.includes('basic')) difficulty = 'Basic';
      recentPlays.push({
        title: titleEl.textContent.trim(),
        difficulty,
        level: '?',
        chartType: 'DX',
        achievement: ach,
        comboStatus: 'None',
        syncStatus: 'None',
        isRecent: true,
        playDate: dateStr
      });
    });

    const diffs = [
      { id: 2, name: 'Expert' },
      { id: 3, name: 'Master' },
      { id: 4, name: 'Re:MASTER' }
    ];
    const scores = [];

    for (const d of diffs) {
      statusEl.textContent = 'Fetching ' + d.name + ' scores...';
      const doc = await fetchDoc('/maimai-mobile/record/musicGenre/search/?genre=99&diff=' + d.id);
      const blocks = doc.querySelectorAll('.w_450.m_15.p_r.f_0');
      blocks.forEach((b) => {
        const titleEl = b.querySelector('.music_name_block');
        const lvEl = b.querySelector('.music_lv_block');
        const scoreEl = b.querySelector('.music_score_block');
        if (!titleEl || !scoreEl) return;
        const ach = parseFloat(scoreEl.textContent.replace('%', '').trim());
        if (isNaN(ach)) return;
        const imgs = Array.from(b.querySelectorAll('img')).map((i) => i.getAttribute('src') || '');
        const chartType = imgs.some((s) => s.includes('music_dx')) ? 'DX' : 'STD';
        let comboStatus = 'None';
        if (imgs.some((s) => s.includes('icon_app'))) comboStatus = 'AP+';
        else if (imgs.some((s) => s.includes('icon_ap'))) comboStatus = 'AP';
        else if (imgs.some((s) => s.includes('icon_fcp'))) comboStatus = 'FC+';
        else if (imgs.some((s) => s.includes('icon_fc'))) comboStatus = 'FC';
        let syncStatus = 'None';
        if (imgs.some((s) => s.includes('icon_fdxp'))) syncStatus = 'FDX+';
        else if (imgs.some((s) => s.includes('icon_fdx'))) syncStatus = 'FDX';
        else if (imgs.some((s) => s.includes('icon_fsp'))) syncStatus = 'FS+';
        else if (imgs.some((s) => s.includes('icon_fs'))) syncStatus = 'FS';

        scores.push({
          title: titleEl.textContent.trim(),
          difficulty: d.name,
          level: lvEl ? lvEl.textContent.trim() : '?',
          chartType,
          achievement: ach,
          comboStatus,
          syncStatus
        });
      });
    }

    const payload = {
      version: '1.1',
      year: targetYear,
      exportedAt: new Date().toISOString(),
      profile: {
        name,
        rating,
        title,
        totalPlayCount: totalPlayCount || scores.length,
        currentVersionPlays,
        region
      },
      scores,
      recentPlays
    };
    const jsonStr = JSON.stringify(payload, null, 2);

    statusEl.textContent = 'Exported ' + scores.length + ' charts & ' + recentPlays.length + ' dated 2026 plays for ' + name + '!';
    actionsEl.style.display = 'flex';

    const copyBtn = document.createElement('button');
    copyBtn.textContent = 'Copy JSON';
    copyBtn.style.cssText = 'padding:10px 16px;border-radius:10px;border:none;background:#38bdf8;color:#020617;font-weight:700;cursor:pointer;';
    copyBtn.onclick = async () => {
      await navigator.clipboard.writeText(jsonStr);
      copyBtn.textContent = 'Copied!';
    };

    const dlBtn = document.createElement('button');
    dlBtn.textContent = 'Download .json';
    dlBtn.style.cssText = 'padding:10px 16px;border-radius:10px;border:1px solid #475569;background:#1e293b;color:#f8fafc;font-weight:600;cursor:pointer;';
    dlBtn.onclick = () => {
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([jsonStr], { type: 'application/json' }));
      a.download = 'maimai-wrapped-' + targetYear + '-' + name + '.json';
      a.click();
    };

    const closeBtn = document.createElement('button');
    closeBtn.textContent = 'Close';
    closeBtn.style.cssText = 'padding:10px 14px;border-radius:10px;border:none;background:transparent;color:#94a3b8;cursor:pointer;';
    closeBtn.onclick = () => box.remove();

    actionsEl.append(copyBtn, dlBtn, closeBtn);
  } catch (err) {
    statusEl.textContent = 'Error: ' + (err && err.message ? err.message : String(err));
  }
})()`;
}

export function getBookmarkletCode(): string {
  const singleLine = getRawBookmarkletScript().replace(/\n\s*/g, ' ');
  return `javascript:void(${encodeURIComponent(singleLine)})`;
}

export function parseImportedJson(raw: string): { data?: MaimaiWrappedData; error?: string } {
  try {
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') {
      return { error: 'Invalid JSON object.' };
    }
    if (!parsed.profile || typeof parsed.profile.name !== 'string') {
      return { error: 'Missing "profile.name" field in JSON.' };
    }
    if (!Array.isArray(parsed.scores)) {
      return { error: 'Missing "scores" array in JSON.' };
    }
    return {
      data: {
        version: parsed.version || '1.0',
        year: Number(parsed.year) || new Date().getFullYear(),
        exportedAt: parsed.exportedAt || new Date().toISOString(),
        profile: {
          name: parsed.profile.name,
          rating: Number(parsed.profile.rating) || 0,
          title: parsed.profile.title || 'maimai Player',
          courseRank: parsed.profile.courseRank,
          classRank: parsed.profile.classRank,
          totalPlayCount: Number(parsed.profile.totalPlayCount) || parsed.scores.length,
          currentVersionPlays: parsed.profile.currentVersionPlays,
          region: parsed.profile.region || 'INTL',
        },
        scores: parsed.scores,
        recentPlays: Array.isArray(parsed.recentPlays) ? parsed.recentPlays : [],
      },
    };
  } catch {
    return { error: 'Could not parse JSON. Make sure you pasted the full JSON output.' };
  }
}
