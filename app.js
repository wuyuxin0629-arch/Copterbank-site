```javascript
// ==============================
// Copterbank 网站主程序 app.js
// ==============================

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

let map;
let markers = [];
let records = [];
let events = [];

let activeFilter = 'Copterbank';
let activeEvent = '';
let lang = 'zh';

// ==============================
// 多语言文字
// ==============================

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
    addressZh: '上传地址',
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
    addressZh: 'Upload address',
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
    addressZh: 'ที่อยู่',
    submit: 'เผยแพร่เช็กอิน ↗',
    expiryNote: 'เช็กอินทั้งหมดในกิจกรรมจะถูกลบพร้อมกันเวลา 00:00 น. ตามเวลากรุงเทพฯ ในวันถัดจากวันสิ้นสุดกิจกรรม'
  }
};

function tr(key) {
  return (copy[lang] || copy.zh)[key] || key;
}

// ==============================
// 页面语言切换
// ==============================

function setLang(language) {
  lang = language;

  document.querySelectorAll('[data-i18n]').forEach((el) => {
    const key = el.dataset.i18n;
    el.textContent = tr(key);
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

// ==============================
// 隐藏不再需要的旧表单和时间线
// ==============================

function hideOldField(selector) {
  const input = $(selector);

  if (!input) return;

  const wrapper =
    input.closest('.form-group') ||
    input.closest('.form-field') ||
    input.closest('.field') ||
    input.closest('label') ||
    input.parentElement;

  if (wrapper) {
    wrapper.style.display = 'none';
  } else {
    input.style.display = 'none';
  }
}

function removeOldFields() {
  // 只保留一个地址输入框：沿用原来的 addressZh
  hideOldField('#addressEn');
  hideOldField('#addressTh');

  // 隐藏原来的实际打卡时间输入框
  hideOldField('#visitTime');

  // 将中文地址框改成唯一地址框
  const addressLabel = $('[data-i18n="addressZh"]');

  if (addressLabel) {
    addressLabel.textContent = '上传地址';
  }

  const addressInput = $('#addressZh');

  if (addressInput) {
    addressInput.placeholder = '请输入打卡地点地址';
  }

  // 删除应援时间线显示区域
  const timeline = $('#timeline');

  if (timeline) {
    const section = timeline.closest('section');

    if (section) {
      section.style.display = 'none';
    } else {
      timeline.style.display = 'none';
    }
  }

  // 隐藏时间线标题（如果有）
  document.querySelectorAll('[data-i18n="timelineTitle"]').forEach((el) => {
    const section = el.closest('section');

    if (section) {
      section.style.display = 'none';
    } else {
      el.style.display = 'none';
    }
  });
}

removeOldFields();

// ==============================
// 人物分类窗口
// ==============================

document.querySelectorAll('.person').forEach((button) => {
  button.addEventListener('click', () => {
    activeFilter = button.dataset.filter;

    const personTag = $('#personTag');

    if (personTag) {
      personTag.value = activeFilter;
    }

    document.querySelectorAll('.person').forEach((item) => {
      item.classList.toggle('selected', item === button);
    });

    render();
  });
});

// ==============================
// 地图
// ==============================

function initMap() {
  if (!window.L || !$('#map')) {
    console.error('地图初始化失败：请检查 Leaflet 和 #map。');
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

// ==============================
// 安全处理文字
// ==============================

function escapeHtml(value = '') {
  return String(value).replace(/[&<>"']/g, (char) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  }[char]));
}

// ==============================
// 地址显示
// ==============================

function address(record) {
  return (
    record.address_zh ||
    record.address_en ||
    record.address_th ||
    ''
  );
}

// ==============================
// 根据人物和活动筛选地图内容
// ==============================

function filtered() {
  return records.filter((record) => {
    const personMatch =
      activeFilter === 'all' ||
      record.person_tag === activeFilter;

    const eventMatch =
      !activeEvent ||
      record.event_id === activeEvent;

    return personMatch && eventMatch;
  });
}

// ==============================
// 照片墙：始终显示所有已上传照片
// 地图：按照人物和活动筛选
// ==============================

function render() {
  const allRows = records.slice().sort((a, b) => {
    return new Date(b.visit_at) - new Date(a.visit_at);
  });

  const mapRows = filtered();

  // 照片墙始终显示所有照片，不受人物窗口筛选影响
  const wall = $('#wall');

  if (wall) {
    const photoHtml = allRows.map((record) => {
      const urls = record.photo_urls || [];

      return urls.map((url) => {
        return `
          <article class="post">
            <img
              src="${escapeHtml(url)}"
              data-full="${escapeHtml(url)}"
              alt="Support photo"
              loading="lazy"
            >
            <div class="post-info">
              <span class="tag">
                ${escapeHtml(record.person_tag || '')}
              </span>

              <p>${escapeHtml(address(record))}</p>

              <small>
                ${new Date(record.visit_at).toLocaleString()}
                ·
                ${escapeHtml(record.event_name || '')}
              </small>
            </div>
          </article>
        `;
      }).join('');
    }).join('');

    wall.innerHTML = photoHtml || `
      <div class="empty">${tr('empty')}</div>
    `;
  }

  // 照片墙数量
  const count = $('#count');

  if (count) {
    const totalPhotos = allRows.reduce((total, record) => {
      return total + (record.photo_urls || []).length;
    }, 0);

    count.textContent = `${totalPhotos} POSTS`;
  }

  // 不再生成应援时间线
  const timeline = $('#timeline');

  if (timeline) {
    timeline.innerHTML = '';
  }

  // 更新地图标记
  if (map) {
    markers.forEach((marker) => {
      map.removeLayer(marker);
    });

    markers = [];

    mapRows.forEach((record) => {
      if (
        record.latitude !== null &&
        record.longitude !== null &&
        record.latitude !== undefined &&
        record.longitude !== undefined
      ) {
        const marker = L.marker([
          Number(record.latitude),
          Number(record.longitude)
        ])
          .addTo(map)
          .bindPopup(`
            <b>${escapeHtml(record.person_tag || '')}</b>
            <br>
            ${escapeHtml(address(record))}
            <br>
            ${new Date(record.visit_at).toLocaleString()}
          `);

        markers.push(marker);
      }
    });
  }

  // 点击照片放大
  document.querySelectorAll('.post img').forEach((img) => {
    img.addEventListener('click', () => {
      const lightbox = $('#lightbox');
      const lightboxImg = $('#lightboxImg');

      if (lightbox && lightboxImg) {
        lightboxImg.src = img.dataset.full;
        lightbox.hidden = false;
      }
    });
  });
}

// ==============================
// 照片放大窗口
// ==============================

if ($('#closeLightbox')) {
  $('#closeLightbox').onclick = () => {
    $('#lightbox').hidden = true;
  };
}

if ($('#lightbox')) {
  $('#lightbox').onclick = (event) => {
    if (event.target.id === 'lightbox') {
      $('#lightbox').hidden = true;
    }
  };
}

// ==============================
// 显示全部打卡
// ==============================

if ($('#showAll')) {
  $('#showAll').onclick = () => {
    activeFilter = 'all';

    document.querySelectorAll('.person').forEach((item) => {
      item.classList.remove('selected');
    });

    render();
  };
}

// ==============================
// 活动筛选
// ==============================

if ($('#eventSelect')) {
  $('#eventSelect').onchange = (event) => {
    activeEvent = event.target.value;
    render();
  };
}

// ==============================
// 从 Supabase 读取活动和打卡
// ==============================

async function load() {
  if (!client) {
    if ($('#formStatus')) {
      $('#formStatus').textContent = 'Supabase 配置未加载';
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
      select.innerHTML = `
        <option value="">${tr('allEvents')}</option>
      ` + events.map((event) => `
        <option value="${event.id}">
          ${escapeHtml(event.name)}
          (${event.start_date}–${event.end_date})
        </option>
      `).join('');
    }

    render();

  } catch (error) {
    console.error('读取数据失败：', error);

    if ($('#formStatus')) {
      $('#formStatus').textContent =
        '读取失败：' + (error.message || '请检查 Supabase 设置。');
    }
  }
}

// ==============================
// 上传打卡
// ==============================

if ($('#checkinForm')) {
  $('#checkinForm').addEventListener('submit', async (event) => {
    event.preventDefault();

    if (!client) {
      alert('Supabase 未配置，请检查 config.js。');
      return;
    }

    const button = $('#submitBtn');
    const status = $('#formStatus');
    const files = [...($('#photos')?.files || [])];

    if (!files.length) {
      if (status) status.textContent = '请先选择要上传的照片。';
      return;
    }

    if (files.some((file) => file.size > 8 * 1024 * 1024)) {
      if (status) status.textContent = '有照片超过 8MB，请缩小后再上传。';
      return;
    }

    if (files.some((file) => {
      return !['image/jpeg', 'image/png', 'image/webp'].includes(file.type);
    })) {
      if (status) status.textContent = '仅支持 JPG、PNG、WebP。';
      return;
    }

    const eventName = $('#eventName')?.value.trim();
    const startDate = $('#startDate')?.value;
    const endDate = $('#endDate')?.value;

    const personTag = $('#personTag')?.value;

    // 只读取一个地址框
    const uploadedAddress = $('#addressZh')?.value.trim();

    if (!eventName) {
      if (status) status.textContent = '请填写活动名称。';
      return;
    }

    if (!startDate || !endDate) {
      if (status) status.textContent = '请选择活动开始和结束日期。';
      return;
    }

    if (endDate < startDate) {
      if (status) status.textContent = '活动结束日期不能早于开始日期。';
      return;
    }

    if (!personTag || !['Copterbank', 'Bank', 'Copter'].includes(personTag)) {
      if (status) status.textContent = '请选择照片人物。';
      return;
    }

    if (!uploadedAddress) {
      if (status) status.textContent = '请填写打卡地址。';
      return;
    }

    if (button) button.disabled = true;
    if (status) status.textContent = '正在上传照片…';

    try {
      // 查找已有活动，避免重复创建
      let currentEvent = events.find((item) => {
        return (
          item.name === eventName &&
          item.start_date === startDate &&
          item.end_date === endDate
        );
      });

      // 没有活动时创建新活动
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

      // 上传照片到 Supabase Storage
      const paths = [];

      for (const file of files) {
        const safeName = file.name.replace(
          /[^a-zA-Z0-9._-]/g,
          '_'
        );

        const uniqueId = (
          window.crypto && crypto.randomUUID
        )
          ? crypto.randomUUID()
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

      const photoUrls = paths.map((path) => {
        return client
          .storage
          .from('checkin-photos')
          .getPublicUrl(path).data.publicUrl;
      });

      // 自动记录发布时的时间，不再让用户手动填写
      const uploadTime = new Date().toISOString();

      // 地址尝试转换为地图坐标
      let latitude = null;
      let longitude = null;

      try {
        const query = encodeURIComponent(
          uploadedAddress + ', Bangkok, Thailand'
        );

        const response = await fetch(
          `https://nominatim.openstreetmap.org/search?format=jsonv2&limit=1&q=${query}`,
          {
            headers: {
              'Accept-Language': 'en'
            }
          }
        );

        const hits = await response.json();

        if (hits && hits[0]) {
          latitude = Number(hits[0].lat);
          longitude = Number(hits[0].lon);
        }
      } catch (geoError) {
        console.warn('地址定位失败，将保存地址和照片：', geoError);
      }

      // 保存打卡记录
      // 继续沿用原数据库字段，避免旧数据结构不兼容
      const { error: insertError } = await client
        .from('checkins')
        .insert({
          event_id: currentEvent.id,
          event_name: currentEvent.name,

          // 按人物分类
          person_tag: personTag,

          photo_paths: paths,
          photo_urls: photoUrls,

          // 只使用一个地址框
          address_zh: uploadedAddress,
          address_en: '',
          address_th: '',

          latitude,
          longitude,

          // 自动保存上传时间
          visit_at: uploadTime
        });

      if (insertError) throw insertError;

      // 保留上传时选择的人物分类
      const uploadedCategory = personTag;

      if (status) {
        status.textContent = '发布成功！正在更新照片墙和地图…';
      }

      // 清空表单，但恢复人物分类
      event.target.reset();

      if ($('#personTag')) {
        $('#personTag').value = uploadedCategory;
      }

      // 上传后切换到刚刚上传的人物分类
      activeFilter = uploadedCategory;

      document.querySelectorAll('.person').forEach((item) => {
        item.classList.toggle(
          'selected',
          item.dataset.filter === uploadedCategory
        );
      });

      // 重新读取所有数据
      await load();

      if (status) {
        status.textContent = '发布成功！照片、地址和时间已保存。';
      }

    } catch (error) {
      console.error('上传失败：', error);

      if (status) {
        status.textContent =
          '发布失败：' + (error.message || '请检查 Supabase 设置。');
      }

    } finally {
      if (button) button.disabled = false;
    }
  });
}

// ==============================
// 启动网站
// ==============================

initMap();
load();
```
