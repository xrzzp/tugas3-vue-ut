// js/components/do-tracking.js
Vue.component('do-tracking', {
  template: '#tpl-tracking',
  props: {
    data:            { type: Array,  required: true },
    paketList:       { type: Array,  required: true },
    pengirimanList:  { type: Array,  required: true }
  },

  data() {
    return {
      searchQuery: '',
      searchResult: null,
      searchDone: false,

      // Form new DO
      showForm: false,
      form: this.emptyForm(),
      formErrors: {},
      selectedPaket: null,

      // Add progress
      showAddProgress: false,
      progressTarget: null,
      keteranganBaru: ''
    };
  },

  computed: {
    nextDONumber() {
      const year = new Date().getFullYear();
      const prefix = `DO${year}-`;
      const nums = this.data
        .map(d => Object.keys(d)[0])
        .filter(k => k.startsWith(prefix))
        .map(k => parseInt(k.slice(prefix.length), 10))
        .filter(n => !isNaN(n));
      const max = nums.length ? Math.max(...nums) : 0;
      return prefix + String(max + 1).padStart(3, '0');
    }
  },

  filters: {
    rupiah(v)       { return 'Rp ' + Number(v).toLocaleString('id-ID'); },
    tanggalLong(v)  {
      if (!v) return '-';
      const [y,m,d] = v.split('-');
      const bulan = ['Januari','Februari','Maret','April','Mei','Juni','Juli','Agustus','September','Oktober','November','Desember'];
      return `${+d} ${bulan[+m-1]} ${y}`;
    }
  },

  watch: {
    'form.paket'(kode) {
      this.selectedPaket = this.paketList.find(p => p.kode === kode) || null;
      if (this.selectedPaket) this.form.total = this.selectedPaket.harga;
    }
  },

  methods: {
    emptyForm() {
      const today = new Date();
      const pad = n => String(n).padStart(2,'0');
      const tanggal = `${today.getFullYear()}-${pad(today.getMonth()+1)}-${pad(today.getDate())}`;
      return { nim:'', nama:'', ekspedisi:'', paket:'', tanggalKirim: tanggal, total: 0 };
    },

    doSearch() {
      const q = this.searchQuery.trim().toLowerCase();
      if (!q) return;
      const found = this.data.find(d => {
        const key = Object.keys(d)[0];
        const val = d[key];
        return key.toLowerCase().includes(q) || val.nim.includes(q);
      });
      this.searchResult = found || null;
      this.searchDone = true;
    },

    clearSearch() { this.searchQuery = ''; this.searchResult = null; this.searchDone = false; },

    handleSearchKey(e) {
      if (e.key === 'Enter') this.doSearch();
      if (e.key === 'Escape') this.clearSearch();
    },

    // ── FORM ──
    validateForm() {
      const e = {};
      if (!this.form.nim.trim())   e.nim  = 'NIM wajib diisi';
      if (!this.form.nama.trim())  e.nama = 'Nama wajib diisi';
      if (!this.form.ekspedisi)    e.ekspedisi = 'Pilih ekspedisi';
      if (!this.form.paket)        e.paket = 'Pilih paket';
      if (!this.form.tanggalKirim) e.tanggalKirim = 'Tanggal kirim wajib diisi';
      this.formErrors = e;
      return Object.keys(e).length === 0;
    },

    saveNewDO() {
      if (!this.validateForm()) return;
      const now = new Date();
      const pad = n => String(n).padStart(2,'0');
      const waktu = `${now.getFullYear()}-${pad(now.getMonth()+1)}-${pad(now.getDate())} ${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`;
      const entry = {
        [this.nextDONumber]: {
          nim: this.form.nim,
          nama: this.form.nama,
          status: 'Dalam Perjalanan',
          ekspedisi: this.form.ekspedisi,
          tanggalKirim: this.form.tanggalKirim,
          paket: this.form.paket,
          total: this.form.total,
          perjalanan: [{ waktu, keterangan: 'DO dibuat & diterima di loket' }]
        }
      };
      this.$emit('add-do', entry);
      this.form = this.emptyForm();
      this.selectedPaket = null;
      this.formErrors = {};
      this.showForm = false;
    },

    handleFormKey(e) { if (e.key === 'Enter') this.saveNewDO(); },

    // ── PROGRESS ──
    openProgress(doEntry) {
      this.progressTarget = doEntry;
      this.keteranganBaru = '';
      this.showAddProgress = true;
    },

    saveProgress() {
      if (!this.keteranganBaru.trim()) return;
      const now = new Date();
      const pad = n => String(n).padStart(2,'0');
      const waktu = `${now.getFullYear()}-${pad(now.getMonth()+1)}-${pad(now.getDate())} ${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`;
      const key = Object.keys(this.progressTarget)[0];
      this.$emit('add-progress', { key, waktu, keterangan: this.keteranganBaru });
      this.showAddProgress = false;
      this.keteranganBaru = '';
    }
  }
});
