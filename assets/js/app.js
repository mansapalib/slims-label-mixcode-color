/**
 * @author Drajat Hasan / SLiMS Community
 * @desc Label Mixcode Color - Modern Vue Application Shell
 */

// Load modular components (versioned for reliable cache busting on deployment)
import Settings from './../../pages/js/subSettings.js?v=20261209b';
import Rightcode from './../../pages/js/rightCode.js?v=20261209b';
import Leftcode from './../../pages/js/leftCode.js?v=20261209b';
import Bothcode from './../../pages/js/bothCode.js?v=20261209b';
import Selectcolor from './../../pages/js/selectColor.js?v=20261209b';

// Root Vue Application
const app = new Vue({
    el: '#content',
    components: {
        Settings,
        Rightcode,
        Leftcode,
        Bothcode,
        Selectcolor
    },
    data() {
        const storedTab = sessionStorage.getItem('lbc_active_tab') || 'settings';
        const allowedTabs = ['settings', 'rightCode', 'leftCode', 'bothCode', 'selectColor'];
        
        return {
            activeTab: allowedTabs.includes(storedTab) ? storedTab : 'settings',
            config: window.LBC_CONFIG || {
                settings: {},
                rightCode: {},
                leftCode: {},
                bothCode: {},
                colors: {},
                libraryName: 'Perpustakaan',
                librarySubName: '',
                saveUrl: window.location.href
            },
            isSaving: false,
            toast: {
                show: false,
                message: '',
                type: 'success',
                timer: null
            }
        };
    },
    computed: {
        effectiveLibraryName() {
            const custom = (this.config.settings && this.config.settings.libraryName)
                ? String(this.config.settings.libraryName).trim()
                : '';
            return custom || this.config.libraryName || 'Perpustakaan';
        },
        effectiveLibrarySubName() {
            return (this.config.settings && this.config.settings.librarySubName)
                ? String(this.config.settings.librarySubName).trim()
                : '';
        }
    },
    methods: {
        setTab(tab) {
            this.activeTab = tab;
            sessionStorage.setItem('lbc_active_tab', tab);
        },

        showToast(message, type = 'success') {
            if (this.toast.timer) {
                clearTimeout(this.toast.timer);
            }
            this.toast = {
                show: true,
                message,
                type,
                timer: setTimeout(() => {
                    this.toast.show = false;
                }, 3500)
            };

            // Also notify SLiMS parent toastr if available in admin parent window
            try {
                if (window.parent && window.parent.toastr) {
                    if (type === 'success') {
                        window.parent.toastr.success(message, 'Sukses');
                    } else {
                        window.parent.toastr.error(message, 'Gagal');
                    }
                }
            } catch (e) {
                // cross-origin or no parent window
            }
        },

        async saveConfig(type, payload) {
            this.isSaving = true;
            const postData = Object.assign({}, payload, {
                type,
                csrf_token: this.config.csrfToken || ''
            });

            try {
                const response = await fetch(this.config.saveUrl, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'Accept': 'application/json'
                    },
                    body: JSON.stringify(postData)
                });

                const result = await response.json();

                if (result.status) {
                    this.showToast(result.msg || 'Pengaturan berhasil disimpan', 'success');
                    
                    // Update reactive state in root config using $set for Vue reactivity
                    if (type === 'settings') {
                        this.$set(this.config, 'settings', Object.assign({}, this.config.settings, result.data || payload));
                    } else if (type === 'color') {
                        this.$set(this.config, 'colors', Object.assign({}, this.config.colors, result.data || payload));
                    } else {
                        this.$set(this.config, type, Object.assign({}, this.config[type], result.data || payload));
                    }

                    return { success: true, data: result.data };
                } else {
                    this.showToast(result.msg || 'Gagal menyimpan pengaturan', 'error');
                    return { success: false, msg: result.msg };
                }
            } catch (err) {
                console.error('LBC Save Error:', err);
                this.showToast('Terjadi kesalahan jaringan saat menyimpan', 'error');
                return { success: false, error: err };
            } finally {
                this.isSaving = false;
            }
        },

        closeModal() {
            try {
                if (window.parent && window.parent.$.colorbox) {
                    window.parent.$.colorbox.close();
                    return;
                }
            } catch (e) {}
            window.close();
        }
    },
    mounted() {
        // Keyboard shortcut: Ctrl+S or Cmd+S
        window.addEventListener('keydown', (e) => {
            if ((e.ctrlKey || e.metaKey) && (e.key === 's' || e.key === 'S')) {
                e.preventDefault();
                // Trigger save on the currently active tab component
                const activeChild = this.$refs[this.activeTab];
                if (activeChild && typeof activeChild.save === 'function') {
                    activeChild.save();
                }
            }
        });
    }
});