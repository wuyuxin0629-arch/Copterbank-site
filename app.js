```javascript
// ==========================================
// COPTERBANK - 网站主程序
// ==========================================

const cfg = window.COPTERBANK_CONFIG || {};

const client = (
  window.supabase &&
  cfg.SUPABASE_URL &&
  cfg.SUPABASE_PUBLISHABLE_KEY
)
  ? window.supabase.createClient(
      cfg.SUPABASE_URL,
      cfg.SUPABASE_PUBLISHABLE_KEY
    )
  : null;

const $ = (selector) => document.querySelector(selector);

let map = null;
let markers = [];
let records = [];
let events = [];

let activeFilter = 'Copterbank';
let activeEvent = '';
let lang = 'zh';

// ==========================================
// 页面文字
// ==========================================

const copy = {
  zh: {
    heroSub: '把每一份应援心意，留在曼谷地图上。',
    couple: '双人合照 · 一起的回忆',
    bank: 'Bank 的每一个瞬间',
    copter: 'Copter 的每一个瞬间',
    mapEyebrow: 'OUR SUPPORT JOURNEY',
    mapTitle: '曼谷应援地图',
    mapDesc: '每一个地点，都是一份值得收藏的心意。',
    activity: '活动',
    allEvents: '所有活动',
    showAll: '显示全部打卡',
    wallTitle: '打卡照片墙',
    empty: '还没有打卡内容，来添加第一份回忆吧。',
    addTitle: '把你的打卡\n放进地图里。',
    addDesc: '任何人都可以分享照片和地点。上传后，大家都能即时看到。',
    newPost: '新增打卡',
    eventName: '活动名称',
    startDate: '活动开始日期',
    endDate: '活动结束日期',
    personTag: '照片人物',
    photos: '照片（可多选）',
    photoLimit: '每张照片最多 8MB，支持 JPG、PNG、WebP。',
    address: '上传地址',
    submit: '发布打卡 ↗',
    expiryNote: '活动内所有打卡会在活动结束日的次日 00:00（曼谷时间）统一清除。'
  },

  en: {
    heroSub: 'Every little support memory, saved on the Bangkok map.',
    couple: 'Together · Shared memories',
    bank: 'Every moment of Bank',
    copter: 'Every moment of Copter',
    mapEyebrow: 'OUR SUPPORT JOURNEY',
    mapTitle: 'Bangkok Support Map',
    mapDesc: 'Every place holds a memory worth keeping.',
    activity: 'Activity',
    allEvents: 'All activities',
    showAll: 'Show all check-ins',
    wallTitle: 'Photo Wall',
    empty: 'No check-ins yet. Add the first memory.',
    addTitle: 'Put your check-in\non the map.',
    addDesc: 'Everyone can share photos and places. New posts appear for everyone.',
    newPost: 'Add a check-in',
    eventName: 'Activity name',
    startDate: 'Activity start date',
    endDate: 'Activity end date',
    personTag: 'Photo tag',
    photos: 'Photos (multiple allowed)',
    photoLimit: 'Up to 8MB each. JPG, PNG and WebP.',
    address: 'Upload address',
    submit: 'Publish check-in ↗',
    expiryNote: 'All check-ins in an activity are cleared together at 00:00 Bangkok time on the day after its end date.'
  },

  th: {
    heroSub: 'เก็บทุกความทรงจำแห่งการซัพพอร์ตไว้บนแผนที่กรุงเทพฯ',
    couple: 'ภาพคู่ · ความทรงจำร่วมกัน',
    bank: 'ทุกช่วงเวลาของ Bank',
    copter: 'ทุกช่วงเวลาของ Copter',
    mapEyebrow: 'OUR SUPPORT JOURNEY',
    mapTitle: 'แผนที่ซัพพอร์ตกรุงเทพฯ',
    mapDesc: 'ทุกสถานที่คือความทรงจำที่ควรค่าแก่การเก็บไว้',
    activity: 'กิจกรรม',
    allEvents: 'ทุกกิจกรรม',
    showAll: 'แสดงทุกเช็กอิน',
    wallTitle: 'แกลเลอรีภาพ',
    empty: 'ยังไม่มีเช็กอิน มาเพิ่มความทรงจำแรกกัน',
    addTitle: 'เพิ่มเช็กอิน\nลงบนแผนที่',
    addDesc: 'ทุกคนสามารถแชร์รูปภาพและสถานที่ได้ ทุกคนจะเห็นโพสต์ใหม่ทันที',
    newPost: 'เพิ่มเช็กอิน',
    eventName: 'ชื่อกิจกรรม',
    startDate: 'วันเริ่มกิจกรรม',
    endDate: 'วันสิ้นสุดกิจกรรม',
    personTag: 'แท็กบุคคลในภาพ',
    photos: 'รูปภาพ (เลือกได้หลายรูป)',
    photoLimit: 'ไม่เกิน 8MB ต่อรูป รองรับ JPG, PNG และ WebP',
    address: 'ที่อยู่',
    submit: 'เผยแพร่เช็กอิน ↗',
    expiryNote: 'เช็กอินทั้งหมดในกิจกรรมจะถูกลบพร้อมกันเวลา 00:00 น. ตามเวลากรุงเทพฯ ในวันถัดจากวันสิ้นสุดกิจกรรม'
  }
};

function tr(key) {
  return (copy[lang] || copy.zh)[key] || key;
}

function setLang(language) {
  lang = language;

  document.querySelectorAll('[data-i18n]').forEach((element) => {
    element.textContent = tr(element.dataset.i18n);
  });

  document.querySelectorAll('[data-lang]').forEach((button) => {
    button.classList.toggle(
      'active',
      button.dataset.lang === language
    );
  });

  render();
}

document.querySelectorAll('[data-lang]').forEach((button) => {
  button.addEventListener('click', () => {
    setLang(button.dataset.lang);
  });
});

// ==========================================
// 安全处理文字
// ==========================================

function escapeHtml(value = '') {
  return String(value).replace(/[&<>"']/g, (char) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  }[char]));
}

// ==========================================
// 地址兼容旧数据
// ==========================================

function getAddress(record) {
  return (
    record.address_zh ||
    record.address_en ||
    record.address_th ||
    ''
  );
}

// ==========================================
// 时间显示
// ==========================================

function formatTime(value) {
  if (!value) return '';

  return new Date(value).toLocaleString(
    lang === 'zh' ? 'zh-CN' : lang === 'th' ? 'th-TH' : 'en-US',
    { timeZone: 'Asia/Bangkok' }
  );
}

// ==========================================
// 地图初始化
// ==========================================

function initMap() {
  if (!window.L || !$('#map')) {
    console.error('Leaflet 地图没有加载成功。');
    return;
  }

  map = L.map('map').setView([13.7563, 100.5018], 11);

  L.tileLayer(
    'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
    {
      maxZoom: 19,
      attribution: '© OpenStreetMap'
    }
  ).addTo(map);
}

// ==========================================
// 当前地图筛选
// ==========================================

function getFilteredRecords() {
  return records.filter((record) => {
    const personMatches =
      activeFilter === 'all' ||
      record.person_tag === activeFilter;

    const eventMatches =
      !activeEvent ||
      record.event_id === activeEvent;

    return personMatches && eventMatches;
  });
}

// ==========================================
// 三个人物窗口：显示对应分类照片
// ==========================================

function renderPersonWindows() {
  const people = ['Copterbank', 'Bank', 'Copter'];

  people.forEach((person) => {
    const container = $(`#posts-${person}`);

    if (!container) return;

    const personRecords = records
      .filter((record) => {
        const personMatches = record.person_tag === person;
        const eventMatches =
          !activeEvent || record.event_id === activeEvent;

        return personMatches && eventMatches;
      })
      .sort((a, b) => {
        return new Date(b.visit_at) - new Date(a.visit_at);
      });

    const memories = personRecords.flatMap((record) => {
      return (record.photo_urls || []).map((url) => ({
        url,
        address: getAddress(record),
        time: record.visit_at,
        eventName: record.event_name || ''
      }));
    });

    if (!memories.length) {
      container.innerHTML = `
        <span class="person-empty">
          ${tr('empty')}
        </span>
      `;
      return;
    }

    // 每个人物窗口显示最新的四张照片
    container.innerHTML = memories.slice(0, 4).map((memory) => {
      return `
        <div class="person-memory">
          <img
            src="${escapeHtml(memory.url)}"
            data-full="${escapeHtml(memory.url)}"
            alt="${escapeHtml(person)} support photo"
            loading="lazy"
          >

          <p>${escapeHtml(memory.address)}</p>

          <small>
            ${escapeHtml(formatTime(memory.time))}
          </small>

          <small>
            ${escapeHtml(memory.eventName)}
          </small>
        </div>
      `;
    }).join('');
  });
}

// ==========================================
// 照片墙：显示全部人物的所有照片
// 不受人物窗口筛选影响
// ==========================================

function renderPhotoWall() {
  const wall = $('#wall');

  if (!wall) return;

  const allPhotos = records
    .slice()
    .sort((a, b) => {
      return new Date(b.visit_at) - new Date(a.visit_at);
    })
    .flatMap((record) => {
      return (record.photo_urls || []).map((url) => ({
        url,
        person: record.person_tag || '',
        address: getAddress(record),
        time: record.visit_at,
        eventName: record.event_name || ''
      }));
    });

  const count = $('#count');

  if (count) {
    count.textContent = `${allPhotos.length} POSTS`;
  }

  if (!allPhotos.length) {
    wall.innerHTML = `
      <div class="empty">${tr('empty')}</div>
    `;
    return;
  }

  wall.innerHTML = allPhotos.map((photo) => {
    return `
      <article class="post">
        <img
          src="${escapeHtml(photo.url)}"
          data-full="${escapeHtml(photo.url)}"
          alt="Support photo"
          loading="lazy"
        >

        <div class="post-info">
          <span class="tag">
            ${escapeHtml(photo.person)}
          </span>

          <p>${escapeHtml(photo.address)}</p>

          <small>
            ${escapeHtml(formatTime(photo.time))}
            ·
            ${escapeHtml(photo.eventName)}
          </small>
        </div>
      </article>
    `;
  }).join('');
}

// ==========================================
// 地图标记：按人物窗口和活动筛选
// ==========================================

function renderMapMarkers() {
  if (!map) return;

  markers.forEach((marker) => {
    map.removeLayer(marker);
  });

  markers = [];

  const rows = getFilteredRecords();

  rows.forEach((record) => {
    const latitude = Number(record.latitude);
    const longitude = Number(record.longitude);

    if (
      !Number.isFinite(latitude) ||
      !Number.isFinite(longitude)
    ) {
      return;
    }

    const marker = L.marker([latitude, longitude])
      .addTo(map)
      .bindPopup(`
        <b>${escapeHtml(record.person_tag || '')}</b>
        <br>
        ${escapeHtml(getAddress(record))}
        <br>
        ${escapeHtml(formatTime(record.visit_at))}
      `);

    markers.push(marker);
  });
}

// ==========================================
// 点击照片放大
// ==========================================

function bindPhotoClicks() {
  document.querySelectorAll('img[data-full]').forEach((img) => {
    if (img.dataset.bound === 'true') return;

    img.dataset.bound = 'true';

    img.addEventListener('click', (event) => {
      event.stopPropagation();

      const lightbox = $('#lightbox');
      const lightboxImg = $('#lightboxImg');

      if (!lightbox || !lightboxImg) return;

      lightboxImg.src = img.dataset.full;
      lightbox.hidden = false;
    });
  });
}

// ==========================================
// 刷新所有显示内容
// ==========================================

function render() {
  renderPersonWindows();
  renderPhotoWall();
  renderMapMarkers();
  bindPhotoClicks();

  document.querySelectorAll('.person').forEach((button) => {
    button.classList.toggle(
      'selected',
      button.dataset.filter === activeFilter
    );
  });
}

// ==========================================
// 人物窗口点击
// ==========================================

document.querySelectorAll('.person').forEach((button) => {
  button.addEventListener('click', () => {
    activeFilter = button.dataset.filter;

    const personTag = $('#personTag');

    if (personTag) {
      personTag.value = activeFilter;
    }

    render();
  });
});

// ==========================================
// 显示全部打卡
// ==========================================

if ($('#showAll')) {
  $('#showAll').addEventListener('click', () => {
    activeFilter = 'all';

    document.querySelectorAll('.person').forEach((button) => {
      button.classList.remove('selected');
    });

    render();
  });
}

// ==========================================
// 活动筛选
// ==========================================

if ($('#eventSelect')) {
  $('#eventSelect').addEventListener('change', (event) => {
    activeEvent = event.target.value;
    render();
  });
}

// ==========================================
// 照片放大窗口关闭
// ==========================================

if ($('#closeLightbox')) {
  $('#closeLightbox').addEventListener('click', () => {
    $('#lightbox').hidden = true;
  });
}

if ($('#lightbox')) {
  $('#lightbox').addEventListener('click', (event) => {
    if (event.target.id === 'lightbox') {
      $('#lightbox').hidden = true;
    }
  });
}

// ==========================================
// 读取 Supabase 数据
// ==========================================

async function load() {
  if (!client) {
    if ($('#formStatus')) {
      $('#formStatus').textContent =
        'Supabase 配置未加载，请检查 config.js。';
    }

    return;
  }

  try {
    const [
      { data: eventData, error: eventError },
      { data: postData, error: postError }
    ] = await Promise.all([
      client
        .from('events')
        .select('*')
        .order('start_date', { ascending: false }),

      client
        .from('checkins')
        .select('*')
        .order('visit_at', { ascending: false })
    ]);

    if (eventError) throw eventError;
    if (postError) throw postError;

    events = eventData || [];
    records = postData || [];

    const select = $('#eventSelect');

    if (select) {
      const previousValue = activeEvent;

      select.innerHTML = `
        <option value="">${tr('allEvents')}</option>
      ` + events.map((event) => `
        <option value="${escapeHtml(event.id)}">
          ${escapeHtml(event.name)}
          (${escapeHtml(event.start_date)}–${escapeHtml(event.end_date)})
        </option>
      `).join('');

      if (events.some((event) => event.id === previousValue)) {
        select.value = previousValue;
      } else {
        activeEvent = '';
        select.value = '';
      }
    }

    render();

  } catch (error) {
    console.error('读取 Supabase 数据失败：', error);

    if ($('#formStatus')) {
      $('#formStatus').textContent =
        '读取失败：' + (error.message || '请检查数据库设置。');
    }
  }
}

// ==========================================
// 上传打卡
// ==========================================

const checkinForm = $('#checkinForm');

if (checkinForm) {
  checkinForm.addEventListener('submit', async (event) => {
    event.preventDefault();

    if (!client) {
      alert('Supabase 未配置，请检查 config.js。');
      return;
    }

    const submitButton = $('#submitBtn');
    const status = $('#formStatus');
    const files = [...($('#photos')?.files || [])];

    const eventName = $('#eventName')?.value.trim();
    const startDate = $('#startDate')?.value;
    const endDate = $('#endDate')?.value;
    const personTag = $('#personTag')?.value;
    const address = $('#addressInput')?.value.trim();

    // 基本检查
    if (!eventName) {
      status.textContent = '请填写活动名称。';
      return;
    }

    if (!startDate || !endDate) {
      status.textContent = '请选择活动开始和结束日期。';
      return;
    }

    if (endDate < startDate) {
      status.textContent = '活动结束日期不能早于开始日期。';
      return;
    }

    if (!['Copterbank', 'Bank', 'Copter'].includes(personTag)) {
      status.textContent = '请选择照片人物。';
      return;
    }

    if (!address) {
      status.textContent = '请填写打卡地址。';
      return;
    }

    if (!files.length) {
      status.textContent = '请先选择要上传的照片。';
      return;
    }

    if (files.some((file) => file.size > 8 * 1024 * 1024)) {
      status.textContent = '有照片超过 8MB，请缩小后再上传。';
      return;
    }

    if (files.some((file) => {
      return !['image/jpeg', 'image/png', 'image/webp'].includes(file.type);
    })) {
      status.textContent = '仅支持 JPG、PNG、WebP。';
      return;
    }

    submitButton.disabled = true;
    status.textContent = '正在上传照片，请稍等…';

    try {
      // 查找同名称、同日期的活动
      let currentEvent = events.find((item) => {
        return (
          item.name === eventName &&
          item.start_date === startDate &&
          item.end_date === endDate
        );
      });

      // 不存在时创建活动
      if (!currentEvent) {
        const { data, error } = await client
          .from('events')
          .insert({
            name: eventName,
            start_date: startDate,
            end_date: endDate
          })
          .select()
          .single();

        if (error) throw error;

        currentEvent = data;
        events.push(data);
      }

      // 上传照片文件
      const paths = [];

      for (const file of files) {
        const safeName = file.name.replace(
          /[^a-zA-Z0-9._-]/g,
          '_'
        );

        const uniqueId = (
          window.crypto &&
          typeof window.crypto.randomUUID === 'function'
        )
          ? window.crypto.randomUUID()
          : `${Date.now()}-${Math.random().toString(36).slice(2)}`;

        const path = `${currentEvent.id}/${uniqueId}-${safeName}`;

        const { error } = await client
          .storage
          .from('checkin-photos')
          .upload(path, file, {
            contentType: file.type,
            upsert: false
          });

        if (error) throw error;

        paths.push(path);
      }

      // 获取照片公开地址
      const photoUrls = paths.map((path) => {
        return client
          .storage
          .from('checkin-photos')
          .getPublicUrl(path)
          .data.publicUrl;
      });

      // 自动记录上传时间，不需要访客手动填写
      const uploadTime = new Date().toISOString();

      // 将地址转换为地图坐标
      let latitude = null;
      let longitude = null;

      try {
        const query = encodeURIComponent(
          address + ', Bangkok, Thailand'
        );

        const response = await fetch(
          `https://nominatim.openstreetmap.org/search?format=jsonv2&limit=1&q=${query}`,
          {
            headers: {
              'Accept-Language': 'en'
            }
          }
        );

        if (response.ok) {
          const hits = await response.json();

          if (hits && hits[0]) {
            latitude = Number(hits[0].lat);
            longitude = Number(hits[0].lon);
          }
        }
      } catch (geoError) {
        console.warn('地址定位失败：', geoError);
      }

      // 写入打卡数据库
      // 使用原有数据库字段，不需要修改 Supabase 表结构
      const { error: insertError } = await client
        .from('checkins')
        .insert({
          event_id: currentEvent.id,
          event_name: currentEvent.name,

          person_tag: personTag,

          photo_paths: paths,
          photo_urls: photoUrls,

          address_zh: address,
          address_en: '',
          address_th: '',

          latitude,
          longitude,

          visit_at: uploadTime
        });

      if (insertError) throw insertError;

      // 保存当前选择的人物分类
      activeFilter = personTag;

      // 清空表单
      checkinForm.reset();

      // 恢复刚刚选择的人物分类
      $('#personTag').value = personTag;

      // 更新人物窗口选中状态
      document.querySelectorAll('.person').forEach((button) => {
        button.classList.toggle(
          'selected',
          button.dataset.filter === personTag
        );
      });

      status.textContent = '发布成功！正在更新照片墙和地图…';

      // 重新读取数据库，更新所有窗口
      await load();

      status.textContent =
        '发布成功！照片已进入对应人物窗口和照片墙。';

    } catch (error) {
      console.error('上传失败：', error);

      status.textContent =
        '发布失败：' + (error.message || '请检查 Supabase 设置。');

    } finally {
      submitButton.disabled = false;
    }
  });
}

// ==========================================
// 启动
// ==========================================

initMap();
load();
```
