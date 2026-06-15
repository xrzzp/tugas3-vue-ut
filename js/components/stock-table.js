// js/components/stock-table.js
Vue.component('ba-stock-table', {
  template: '#tpl-stock',
  props: {
    items:       { type: Array,  required: true },
    upbjjList:   { type: Array,  required: true },
    kategoriList:{ type: Array,  required: true }
  },

  data() {
    return {
      // Filter
      filterUpbjj:    '',
      filterKategori: '',
      filterReorder:  false,
      sortBy:         'judul',
      sortAsc:        true,

      // Form tambah
      showAddForm: false,
      newItem: this.emptyItem(),
      addErrors: {},

      // Edit
      editingKode: null,
      editItem:    {},
      editErrors:  {},

      // Delete confirm
      deleteTarget: null,
      showConfirm:  false,
    };
  },

  computed: {
    // dependent: kategori hanya muncul jika upbjj dipilih
    showKategoriFilter() { return !!this.filterUpbjj; },

    filteredItems() {
      let list = this.items;

      if (this.filterUpbjj)    list = list.filter(i => i.upbjj === this.filterUpbjj);
      if (this.filterKategori) list = list.filter(i => i.kategori === this.filterKategori);
      if (this.filterReorder)  list = list.filter(i => i.qty < i.safety || i.qty === 0);

      list = [...list].sort((a, b) => {
        let va = a[this.sortBy], vb = b[this.sortBy];
        if (typeof va === 'string') va = va.toLowerCase(), vb = vb.toLowerCase();
        return this.sortAsc ? (va > vb ? 1 : -1) : (va < vb ? 1 : -1);
      });
      return list;
    },

    reorderCount() {
      return this.items.filter(i => i.qty < i.safety || i.qty === 0).length;
    }
  },

  // 2 watchers
  watch: {
    filterUpbjj(val) {
      if (!val) this.filterKategori = '';
    },
    filterReorder(val) {
      if (val) { this.filterUpbjj = ''; this.filterKategori = ''; }
    }
  },

  filters: {
    rupiah(v)  { return 'Rp ' + Number(v).toLocaleString('id-ID'); },
    buah(v)    { return v + ' buah'; }
  },

  methods: {
    emptyItem() {
      return { kode:'', judul:'', kategori:'', upbjj:'', lokasiRak:'', harga:0, qty:0, safety:0, catatanHTML:'' };
    },

    setSort(field) {
      if (this.sortBy === field) this.sortAsc = !this.sortAsc;
      else { this.sortBy = field; this.sortAsc = true; }
    },

    sortIcon(field) {
      if (this.sortBy !== field) return '⇅';
      return this.sortAsc ? '↑' : '↓';
    },

    resetFilter() {
      this.filterUpbjj = '';
      this.filterKategori = '';
      this.filterReorder = false;
      this.sortBy = 'judul';
      this.sortAsc = true;
    },

    // ── ADD ──
    validateItem(item, errors) {
      const e = {};
      if (!item.kode.trim())   e.kode   = 'Kode wajib diisi';
      if (!item.judul.trim())  e.judul  = 'Judul wajib diisi';
      if (!item.upbjj)         e.upbjj  = 'UPBJJ wajib dipilih';
      if (!item.kategori)      e.kategori = 'Kategori wajib dipilih';
      if (item.harga < 0)      e.harga  = 'Harga tidak boleh negatif';
      if (item.qty < 0)        e.qty    = 'Qty tidak boleh negatif';
      if (item.safety < 0)     e.safety = 'Safety tidak boleh negatif';
      Object.assign(errors, e);
      // clear keys not in e
      for (const k of Object.keys(errors)) { if (!e[k]) delete errors[k]; }
      return Object.keys(e).length === 0;
    },

    saveNew() {
      this.addErrors = {};
      if (!this.validateItem(this.newItem, this.addErrors)) return;
      if (this.items.find(i => i.kode === this.newItem.kode)) {
        this.$set(this.addErrors, 'kode', 'Kode sudah ada');
        return;
      }
      this.$emit('add-item', { ...this.newItem, harga: +this.newItem.harga, qty: +this.newItem.qty, safety: +this.newItem.safety });
      this.newItem = this.emptyItem();
      this.showAddForm = false;
    },

    handleAddKeydown(e) { if (e.key === 'Enter') this.saveNew(); },

    // ── EDIT ──
    startEdit(item) {
      this.editingKode = item.kode;
      this.editItem = { ...item };
      this.editErrors = {};
    },

    saveEdit() {
      this.editErrors = {};
      if (!this.validateItem(this.editItem, this.editErrors)) return;
      this.$emit('update-item', { ...this.editItem, harga: +this.editItem.harga, qty: +this.editItem.qty, safety: +this.editItem.safety });
      this.editingKode = null;
    },

    cancelEdit() { this.editingKode = null; },

    handleEditKeydown(e) { if (e.key === 'Enter') this.saveEdit(); },

    // ── DELETE ──
    confirmDelete(item) {
      this.deleteTarget = item;
      this.showConfirm = true;
    },

    doDelete() {
      this.$emit('delete-item', this.deleteTarget.kode);
      this.showConfirm = false;
      this.deleteTarget = null;
    },

    cancelDelete() {
      this.showConfirm = false;
      this.deleteTarget = null;
    }
  }
});
