import { controlSizes } from '../js/control-size.js';
import { currentLocale } from '../js/config.js';
import { createSelect } from './Input.js';
import { createButton } from './Button.js';
import { createMenu } from './Menu.js';
import { createDataTable } from './Table.js';

export default {
  title: 'Data Display/Table/Data Table',
  id: 'components-table',
  parameters: { previewWidth: 'table' },
};

const facultyData = [
  { id: 1, title: 'Prof. Dr.', name: 'Ahmet Yılmaz', faculty: 'Mühendislik ve Doğa Bilimleri', department: 'Bilgisayar Mühendisliği', office: 'B-305', ext: 5832, year: 2015 },
  { id: 2, title: 'Doç. Dr.', name: 'Mehmet Demir', faculty: 'Mühendislik ve Doğa Bilimleri', department: 'Bilgisayar Mühendisliği', office: 'B-312', ext: 5841, year: 2018 },
  { id: 3, title: 'Dr. Öğr. Üyesi', name: 'Ayşe Kaya', faculty: 'Mühendislik ve Doğa Bilimleri', department: 'Bilgisayar Mühendisliği', office: 'B-208', ext: 5829, year: 2020 },
  { id: 4, title: 'Prof. Dr.', name: 'Hasan Şahin', faculty: 'Mühendislik ve Doğa Bilimleri', department: 'Elektrik-Elektronik Mühendisliği', office: 'C-410', ext: 5901, year: 2014 },
  { id: 5, title: 'Dr. Öğr. Üyesi', name: 'Ali Çelik', faculty: 'Mühendislik ve Doğa Bilimleri', department: 'Elektrik-Elektronik Mühendisliği', office: 'C-405', ext: 5912, year: 2021 },
  { id: 6, title: 'Doç. Dr.', name: 'Fatma Arslan', faculty: 'Mühendislik ve Doğa Bilimleri', department: 'Endüstri Mühendisliği', office: 'D-201', ext: 5950, year: 2017 },
  { id: 7, title: 'Prof. Dr.', name: 'Mustafa Kara', faculty: 'Tıp Fakültesi', department: 'Dahili Tıp Bilimleri', office: 'TF-102', ext: 6101, year: 2010 },
  { id: 8, title: 'Doç. Dr.', name: 'Elif Öztürk', faculty: 'Tıp Fakültesi', department: 'Dahili Tıp Bilimleri', office: 'TF-115', ext: 6112, year: 2016 },
  { id: 9, title: 'Prof. Dr.', name: 'Kerem Yıldız', faculty: 'Tıp Fakültesi', department: 'Cerrahi Tıp Bilimleri', office: 'TF-201', ext: 6201, year: 2012 },
  { id: 10, title: 'Dr. Öğr. Üyesi', name: 'Selin Aydın', faculty: 'Tıp Fakültesi', department: 'Cerrahi Tıp Bilimleri', office: 'TF-208', ext: 6215, year: 2022 },
  { id: 11, title: 'Prof. Dr.', name: 'Burak Polat', faculty: 'İşletme Fakültesi', department: 'İşletme', office: 'İF-301', ext: 6301, year: 2013 },
  { id: 12, title: 'Doç. Dr.', name: 'Deniz Akar', faculty: 'İşletme Fakültesi', department: 'İşletme', office: 'İF-310', ext: 6322, year: 2019 },
  { id: 13, title: 'Dr. Öğr. Üyesi', name: 'Gamze Çetin', faculty: 'İşletme Fakültesi', department: 'Uluslararası Ticaret', office: 'İF-405', ext: 6340, year: 2021 },
  { id: 14, title: 'Prof. Dr.', name: 'Onur Erdoğan', faculty: 'İşletme Fakültesi', department: 'Ekonomi', office: 'İF-220', ext: 6312, year: 2011 },
  { id: 15, title: 'Doç. Dr.', name: 'Pınar Güneş', faculty: 'Sanat ve Tasarım Fakültesi', department: 'Görsel İletişim Tasarımı', office: 'ST-101', ext: 6401, year: 2017 },
  { id: 16, title: 'Dr. Öğr. Üyesi', name: 'Cem Tunç', faculty: 'Sanat ve Tasarım Fakültesi', department: 'Endüstriyel Tasarım', office: 'ST-115', ext: 6420, year: 2022 },
  { id: 17, title: 'Prof. Dr.', name: 'Tuğba Kılıç', faculty: 'Tıp Fakültesi', department: 'Temel Tıp Bilimleri', office: 'TF-301', ext: 6230, year: 2010 },
  { id: 18, title: 'Doç. Dr.', name: 'Serkan Aksoy', faculty: 'Mühendislik ve Doğa Bilimleri', department: 'İnşaat Mühendisliği', office: 'E-110', ext: 5970, year: 2018 },
  { id: 19, title: 'Dr. Öğr. Üyesi', name: 'Esra Doğan', faculty: 'Mühendislik ve Doğa Bilimleri', department: 'İnşaat Mühendisliği', office: 'E-118', ext: 5982, year: 2020 },
  { id: 20, title: 'Prof. Dr.', name: 'Murat Şen', faculty: 'İşletme Fakültesi', department: 'Ekonomi', office: 'İF-225', ext: 6318, year: 2009 },
  { id: 21, title: 'Doç. Dr.', name: 'Nazlı Bulut', faculty: 'İşletme Fakültesi', department: 'Uluslararası Ticaret', office: 'İF-410', ext: 6348, year: 2019 },
  { id: 22, title: 'Arş. Gör.', name: 'Zeynep Aydın', faculty: 'Mühendislik ve Doğa Bilimleri', department: 'Bilgisayar Mühendisliği', office: 'B-401', ext: 5860, year: 2023 },
  { id: 23, title: 'Arş. Gör.', name: 'Emre Bilir', faculty: 'Mühendislik ve Doğa Bilimleri', department: 'Endüstri Mühendisliği', office: 'D-205', ext: 5955, year: 2023 },
  { id: 24, title: 'Dr. Öğr. Üyesi', name: 'Berk Aksu', faculty: 'Sanat ve Tasarım Fakültesi', department: 'Görsel İletişim Tasarımı', office: 'ST-108', ext: 6410, year: 2021 },
];

const facultyColumns = [
  { key: 'title', label: 'Unvan', sortable: true, width: '110px' },
  { key: 'name', label: 'Ad Soyad', sortable: true },
  { key: 'department', label: 'Bölüm', sortable: true },
  { key: 'faculty', label: 'Fakülte', sortable: true },
  { key: 'office', label: 'Ofis', align: 'center', width: '80px' },
  { key: 'ext', label: 'Dahili', align: 'right', width: '80px', sortable: true },
  { key: 'year', label: 'Başlama', align: 'right', width: '90px', sortable: true },
];

export const DataTable_AllFeatures = () => {
  const wrap = document.createElement('div');
  wrap.style.cssText = 'height: 480px; display: flex; flex-direction: column;';
  wrap.appendChild(
    createDataTable({
      columns: [
        { key: 'title', label: 'Unvan', sortable: true, width: '110px', minWidth: 90 },
        { key: 'name', label: 'Ad Soyad', sortable: true, width: '170px' },
        { key: 'department', label: 'Bölüm', sortable: true, width: '230px' },
        { key: 'faculty', label: 'Fakülte', sortable: true, width: '280px' },
        { key: 'office', label: 'Ofis', align: 'center', width: '90px', resizable: false },
        { key: 'ext', label: 'Dahili', align: 'right', width: '90px', sortable: true, resizable: false },
        { key: 'year', label: 'Başlama', align: 'right', width: '100px', sortable: true },
      ],
      rows: facultyData,
      rowKey: 'id',
      sortable: true,
      searchable: true,
      pageSize: 50,
      pageSizeOptions: [10, 25, 50],
      selectable: 'multiple',
      stickyHeader: true,
      resizable: true,
      density: 'comfortable',
      defaultSort: { key: 'faculty', dir: 'asc' },
      onSelectionChange: (rows) =>
        console.log('seçili kayıt:', rows.length, rows.map((r) => r.name)),
      onSort: (s) => console.log('sıralama:', s),
      onColumnResize: (key, w) => console.log(`${key} → ${w}px`),
    })
  );
  return wrap;
};
DataTable_AllFeatures.storyName = 'Default';
DataTable_AllFeatures.parameters = {
  docs: {
    description: {
      story:
        'Tüm özellikler bir arada: sıralama, arama, sayfalama (10/25/50), çoklu seçim, sticky thead, kolon ' +
        'yeniden boyutlandırma. Sticky\'nin görünmesi için dış container 480px yükseklik ile sınırlanmış. ' +
        '"Ofis" ve "Dahili" kolonları `resizable: false` ile sabit; diğerleri sürüklenebilir (Excel mantığı: ' +
        'bir kolonu büyütünce diğerleri aynı kalır, tablo eni artar, yatay scroll açılır). ' +
        'Mevcut `createTable`\'a hiç dokunmaz, `.isu-data-table-*` ayrı namespace.',
    },
  },
};

export const DataTable_SortOnly = () =>
  createDataTable({
    columns: facultyColumns,
    rows: facultyData.slice(0, 10),
    sortable: true,
  });
DataTable_SortOnly.storyName = 'Sorting';

export const DataTable_Searchable = () =>
  createDataTable({
    columns: facultyColumns,
    rows: facultyData,
    sortable: true,
    searchable: true,
  });
DataTable_Searchable.storyName = 'Search';

export const DataTable_Paginated = () =>
  createDataTable({
    columns: facultyColumns,
    rows: facultyData,
    sortable: true,
    pageSize: 5,
    pageSizeOptions: [5, 10, 20],
  });
DataTable_Paginated.storyName = 'Pagination';

export const DataTable_SelectableSingle = () =>
  createDataTable({
    columns: facultyColumns,
    rows: facultyData.slice(0, 8),
    selectable: 'single',
    defaultSelected: [3],
    onSelectionChange: (rows) => console.log('selected:', rows),
  });
DataTable_SelectableSingle.storyName = 'Single Selection';

export const DataTable_SelectableMultiple = () =>
  createDataTable({
    columns: facultyColumns,
    rows: facultyData.slice(0, 8),
    selectable: 'multiple',
    defaultSelected: [1, 3],
  });
DataTable_SelectableMultiple.storyName = 'Multiple Selection';

export const DataTable_StickyHeader = () => {
  const box = document.createElement('div');
  box.style.maxHeight = '320px';
  box.style.display = 'flex';
  box.appendChild(
    createDataTable({
      columns: facultyColumns,
      rows: facultyData,
      sortable: true,
      stickyHeader: true,
    })
  );
  return box;
};
DataTable_StickyHeader.storyName = 'Sticky Header';

export const DataTable_Compact = () =>
  createDataTable({
    columns: facultyColumns,
    rows: facultyData.slice(0, 10),
    density: 'compact',
    sortable: true,
  });
DataTable_Compact.storyName = 'Compact';

export const DataTable_WithRenderCell = () => {
  const statusBadge = (year) => {
    const span = document.createElement('span');
    const isNew = year >= 2022;
    span.textContent = isNew ? 'Yeni' : 'Mevcut';
    span.style.cssText = `
      display: inline-block;
      padding: 0.125rem 0.5rem;
      border-radius: 9999px;
      background: ${isNew ? '#10b981' : '#e5e5e5'};
      color: ${isNew ? 'white' : '#525252'};
      font-size: 0.75rem;
      font-weight: 500;
    `;
    return span;
  };
  return createDataTable({
    columns: [
      { key: 'title', label: 'Unvan', sortable: true, width: '110px' },
      { key: 'name', label: 'Ad Soyad', sortable: true },
      { key: 'department', label: 'Bölüm', sortable: true },
      {
        key: 'year',
        label: 'Durum',
        align: 'center',
        width: '100px',
        render: (row) => statusBadge(row.year),
      },
    ],
    rows: facultyData.slice(0, 10),
    sortable: true,
  });
};
DataTable_WithRenderCell.storyName = 'Custom Cells';

export const DataTable_EmptyState = () =>
  createDataTable({
    columns: facultyColumns,
    rows: [],
    searchable: true,
    emptyState: {
      icon: '👥',
      title: 'Henüz öğretim üyesi eklenmedi',
      description: 'Yeni üye ekleyerek bu listeyi doldurabilirsiniz.',
    },
  });
DataTable_EmptyState.storyName = 'Empty';

export const DataTable_Resizable = () =>
  createDataTable({
    columns: [
      { key: 'title', label: 'Unvan', sortable: true, width: '110px', minWidth: 80 },
      { key: 'name', label: 'Ad Soyad', sortable: true, width: '160px' },
      { key: 'department', label: 'Bölüm', sortable: true, width: '220px' },
      { key: 'faculty', label: 'Fakülte', sortable: true, width: '280px' },
      { key: 'office', label: 'Ofis', align: 'center', width: '80px', resizable: false },
      { key: 'ext', label: 'Dahili', align: 'right', width: '80px', sortable: true, resizable: false },
      { key: 'year', label: 'Başlama', align: 'right', width: '90px', sortable: true },
    ],
    rows: facultyData,
    sortable: true,
    searchable: true,
    pageSize: 10,
    resizable: true,
    onColumnResize: (key, width) =>
      console.log(`column ${key} resized to ${width}px`),
  });
DataTable_Resizable.storyName = 'Resizable Columns';
DataTable_Resizable.parameters = {
  docs: {
    description: {
      story:
        'Header sağ kenarındaki ince çubuğu sürükleyerek (veya dokunarak) kolon genişliklerini değiştirin. ' +
        'Ofis ve Dahili kolonları `resizable: false` ile sabit. `column.minWidth` ile alt sınır (default 60px), ' +
        '`onColumnResize(key, width)` callback\'i ile değişimi yakalayabilirsiniz. ' +
        'Resizable mod `table-layout: fixed` kullandığı için hücrelerde otomatik ellipsis aktif.',
    },
  },
};

export const RequestActions = () => {
  const host = document.createElement('div');
  const table = createDataTable({
    ariaLabel: 'Talepler', selectable: 'multiple', stickyHeader: true, searchable: true, striped: true,
    columns: [
      { key: 'name', label: 'Talep', sortable: true },
      { key: 'amount', label: 'Tutar', align: 'right' },
      { key: 'actions', label: 'İşlemler', render: () => createMenu({
        trigger: 'İşlemler', placement: 'bottom-end', items: [{ label: 'İncele' }, { label: 'Arşivle' }],
      }) },
    ],
    rows: [{ id: 1, name: 'Laboratuvar sarf malzemesi', amount: '1.250 ₺' }, { id: 2, name: 'Yazılım lisansı', amount: '500 ₺' }],
  });
  host.append(createButton({
    label: 'Tutar sütununu göster/gizle', variant: 'outline',
    onClick: () => table.setColumnVisibility('amount', !table.getVisibleColumns().includes('amount')),
  }), table);
  return host;
};

export const LoadingRows = () => createDataTable({ loading: true, ariaLabel: 'Talepler' });

export const BulkActions = () => {
  const en = currentLocale('tr') === 'en';
  const units = en ? ['IT', 'Purchasing', 'Library'] : ['Bilgi İşlem', 'Satın Alma', 'Kütüphane'];
  const requests = en
    ? ['Lab equipment', 'Journal subscription', 'Network access', 'Projector', 'Software licence', 'Course books']
    : ['Laboratuvar malzemesi', 'Dergi aboneliği', 'Ağ erişimi', 'Projeksiyon cihazı', 'Yazılım lisansı', 'Ders kitapları'];
  const rows = requests.map((title, i) => ({ id: i + 1, title, unit: units[(i + 1) % units.length] }));
  const bar = document.createElement('div');
  bar.className = 'isu-filter-toolbar-bar';
  bar.setAttribute('role', 'group');
  bar.setAttribute('aria-label', en ? 'Bulk assignment' : 'Toplu atama');
  const summary = document.createElement('span');
  summary.className = 'isu-body-sm';
  summary.setAttribute('role', 'status');
  const destination = createSelect({
    options: [
      { value: '', label: en ? 'Select a destination' : 'Hedef birim seçin' },
      ...units.map(label => ({ value: label, label })),
    ],
  });
  destination.setAttribute('aria-label', en ? 'Destination unit' : 'Hedef birim');
  const clear = createButton({
    label: en ? 'Clear selection' : 'Seçimi temizle', variant: 'outline',
    onClick: () => reset(),
  });
  const assign = createButton({
    label: en ? 'Assign' : 'Ata',
    onClick() {
      const selected = table.getSelectedRows();
      const unit = destination.value;
      selected.forEach(row => { row.unit = unit; });
      table.setPage(1);
      reset();
      summary.textContent = en ? `${selected.length} assigned to ${unit}.` : `${selected.length} talep atandı · ${unit}`;
    },
  });
  function update(selected) {
    const count = selected.length;
    summary.textContent = en ? `${count} selected across all pages` : `Tüm sayfalarda ${count} talep seçili`;
    clear.disabled = !count;
    assign.disabled = !count || !destination.value;
  }
  function reset() {
    table.clearSelection();
    destination.value = '';
    update([]);
    table.querySelector('thead input').focus();
  }
  const table = createDataTable({
    ariaLabel: en ? 'Service requests' : 'Hizmet talepleri',
    columns: [
      { key: 'title', label: en ? 'Request' : 'Talep', sortable: true },
      { key: 'unit', label: en ? 'Unit' : 'Birim', sortable: true },
    ],
    rows, rowKey: 'id', selectable: 'multiple', pageSize: 3, pageSizeOptions: [3],
    onSelectionChange: update,
  });
  destination.addEventListener('change', () => update(table.getSelectedRows()));
  bar.append(summary, destination, clear, assign);
  table.prepend(bar);
  update([]);
  return table;
};
BulkActions.storyName = 'Bulk Actions';
RequestActions.storyName = 'Row Actions & Column Visibility';
LoadingRows.storyName = 'Loading';

export const RowContextMenu = () => {
  const en = currentLocale('tr') === 'en';
  const actions = new Map();
  const label = en ? 'Actions' : 'İşlemler';
  return createDataTable({
    rows: [{ id: '1', name: 'Ada' }, { id: '2', name: 'Deniz' }],
    columns: [
      { key: 'name', label: en ? 'Name' : 'Ad', sortable: true },
      { key: 'actions', label, render(row) {
        const trigger = createButton({ label, ariaLabel: row.name + ' — ' + label });
        const menu = createMenu({ trigger, items: [{ label: (en ? 'Review ' : 'İncele · ') + row.name }] });
        actions.set(row.id, { trigger, menu });
        return menu;
      } },
    ],
    onRowContextMenu(row, id, event) {
      const action = actions.get(id);
      event.preventDefault();
      action.trigger.focus();
      action.menu.open();
    },
  });
};

export const PaginationSizes = () => {
  const en = currentLocale('tr') === 'en';
  const host = document.createElement('div');
  const label = document.createElement('label');
  label.textContent = en ? 'Pagination size' : 'Sayfalama boyutu';
  const size = createSelect({
    options: controlSizes.map(value => ({ label: value.toUpperCase(), value })),
    value: 'sm',
  });
  const table = createDataTable({
    rows: facultyData, pageSize: 5, pageSizeOptions: [5, 10, 20],
    columns: [
      { key: 'name', label: en ? 'Name' : 'Ad soyad' },
      { key: 'department', label: en ? 'Department' : 'Bölüm' },
    ],
  });
  let current = 'isu-control-sm';
  table.classList.add(current);
  size.addEventListener('change', () => {
    const next = 'isu-control-' + size.value;
    table.classList.replace(current, next);
    current = next;
  });
  label.append(size);
  host.append(label, table);
  return host;
};
