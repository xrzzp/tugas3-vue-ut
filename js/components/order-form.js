// js/components/order-form.js
Vue.component('order-form', {
  template: '#tpl-order',
  props: {
    paket:         { type: Array, required: true },
    ekspedisiList: { type: Array, required: true },
    trackingData:  { type: Array, default: () => [] }
  },
  data() {
    return {
      form: { nim:'', nama:'', paket:'', ekspedisi:'', alamat:'' },
      errors: {},
      submitted: false,
      submittedDO: null,
      selectedPaket: null
    };
  },

  computed: {
    nextDONumber() {
      const year = new Date().getFullYear();
      const prefix = `DO${year}-`;
      const nums = this.trackingData
        .map(d => Object.keys(d)[0])
        .filter(k => k.startsWith(prefix))
        .map(k => parseInt(k.slice(prefix.length), 10))
        .filter(n => !isNaN(n));
      const max = nums.length ? Math.max(...nums) : 0;
      return prefix + String(max + 1).padStart(3, '0');
    }
  },

  watch: {
    'form.paket'(kode) {
      this.selectedPaket = this.paket.find(p => p.kode === kode) || null;
    }
  },

  filters: {
    rupiah(v) { return 'Rp ' + Number(v).toLocaleString('id-ID'); }
  },

  methods: {
    validate() {
      const e = {};
      if (!this.form.nim.trim())     e.nim       = 'NIM wajib diisi';
      if (!this.form.nama.trim())    e.nama      = 'Nama wajib diisi';
      if (!this.form.paket)          e.paket     = 'Pilih paket';
      if (!this.form.ekspedisi)      e.ekspedisi = 'Pilih ekspedisi';
      if (!this.form.alamat.trim())  e.alamat    = 'Alamat wajib diisi';
      this.errors = e;
      return Object.keys(e).length === 0;
    },

    submit() {
      if (!this.validate()) return;

      const now = new Date();
      const pad = n => String(n).padStart(2, '0');
      const tanggalKirim = `${now.getFullYear()}-${pad(now.getMonth()+1)}-${pad(now.getDate())}`;
      const waktu = `${tanggalKirim} ${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`;

      const doNumber = this.nextDONumber;
      const harga = this.selectedPaket ? this.selectedPaket.harga : 0;

      const entry = {
        [doNumber]: {
          nim: this.form.nim,
          nama: this.form.nama,
          status: 'Dalam Perjalanan',
          ekspedisi: this.form.ekspedisi,
          tanggalKirim,
          paket: this.form.paket,
          total: harga,
          alamat: this.form.alamat,
          perjalanan: [{ waktu, keterangan: 'Pesanan dibuat melalui form pemesanan' }]
        }
      };

      this.$emit('add-do', entry);

      this.submittedDO = { doNumber, ...entry[doNumber] };
      this.submitted = true;
    },

    reset() {
      this.form = { nim:'', nama:'', paket:'', ekspedisi:'', alamat:'' };
      this.errors = {};
      this.submitted = false;
      this.submittedDO = null;
      this.selectedPaket = null;
    },

    handleKey(e) { if (e.key === 'Enter') this.submit(); }
  }
});
