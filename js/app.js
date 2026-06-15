// js/app.js
new Vue({
  el: '#app',
  data: {
    tab: 'stok',
    state: {
      stok: [],
      tracking: [],
      paket: [],
      upbjjList: [],
      kategoriList: [],
      pengirimanList: []
    },
    loading: true,
    error: null
  },

  async created() {
    try {
      const data = await ApiService.fetchData();
      this.state.stok          = data.stok;
      this.state.tracking      = data.tracking;
      this.state.paket         = data.paket;
      this.state.upbjjList     = data.upbjjList;
      this.state.kategoriList  = data.kategoriList;
      this.state.pengirimanList = data.pengirimanList;
    } catch (err) {
      this.error = err.message;
    } finally {
      this.loading = false;
    }
  },

  methods: {
    // ── STOK ──
    addItem(item) {
      this.state.stok.push(item);
    },
    updateItem(updated) {
      const idx = this.state.stok.findIndex(i => i.kode === updated.kode);
      if (idx !== -1) Vue.set(this.state.stok, idx, updated);
    },
    deleteItem(kode) {
      this.state.stok = this.state.stok.filter(i => i.kode !== kode);
    },

    // ── TRACKING ──
    addDO(entry) {
      this.state.tracking.push(entry);
    },
    addProgress({ key, waktu, keterangan }) {
      const doEntry = this.state.tracking.find(d => Object.keys(d)[0] === key);
      if (doEntry) {
        doEntry[key].perjalanan.push({ waktu, keterangan });
      }
    }
  }
});
