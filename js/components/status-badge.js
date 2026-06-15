// js/components/status-badge.js
Vue.component('status-badge', {
  template: '#tpl-badge',
  props: {
    qty: { type: Number, required: true },
    safety: { type: Number, required: true }
  },
  computed: {
    status() {
      if (this.qty === 0) return 'kosong';
      if (this.qty < this.safety) return 'menipis';
      return 'aman';
    },
    label() {
      return { aman: 'Aman', menipis: 'Menipis', kosong: 'Kosong' }[this.status];
    },
    icon() {
      return { aman: '✅', menipis: '⚠️', kosong: '🔴' }[this.status];
    },
    cssClass() {
      return { aman: 'badge-safe', menipis: 'badge-warn', kosong: 'badge-danger' }[this.status];
    }
  }
});
