// js/components/app-modal.js
Vue.component('app-modal', {
  template: '#tpl-modal',
  props: {
    show: Boolean,
    title: { type: String, default: 'Konfirmasi' },
    message: { type: String, default: '' }
  },
  methods: {
    confirm() { this.$emit('confirm'); },
    cancel()  { this.$emit('cancel'); }
  }
});
