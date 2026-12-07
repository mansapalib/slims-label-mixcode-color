<?php
/**
 * @author Drajat Hasan / SLiMS Community
 * @desc Label Mixcode Color - Modern Settings Controller
 */

isDirect();

// Handle AJAX POST requests for saving settings
if (($_SERVER['REQUEST_METHOD'] ?? '') === 'POST') {
    $rawInput = file_get_contents('php://input');
    $json = json_decode((string)$rawInput, true);
    if (is_array($json)) {
        $_POST = array_merge($_POST, $json);
    }
}

if (($_SERVER['REQUEST_METHOD'] ?? '') === 'POST' && isset($_POST['type']))
{
    // Privilege & CSRF check - require active admin session with bibliography write access
    $can_access = !empty($_SESSION['uid']) && utility::havePrivilege('bibliography', 'w');
    if (!$can_access) {
        jsonResponse(['status' => false, 'msg' => 'Akses ditolak: Anda tidak memiliki hak akses tulis (write) pada modul bibliografi.']);
    }

    if (!lbcVerifyCsrf($_POST['csrf_token'] ?? '')) {
        jsonResponse(['status' => false, 'msg' => 'Token keamanan tidak valid atau sesi kedaluwarsa. Muat ulang jendela pengaturan']);
    }

    $key = trim((string)$_POST['type']);
    $allowedTypes = ['leftCode', 'rightCode', 'bothCode', 'settings', 'color'];

    if (!in_array($key, $allowedTypes, true)) {
        jsonResponse(['status' => false, 'msg' => 'Tipe konfigurasi tidak valid: ' . lbcEsc($key)]);
    }

    $raw = $_POST;
    $cleanData = [];

    // Whitelisted, type-specific validation and sanitization
    if ($key === 'settings') {
        $libNameRaw = str_replace('\\', '', trim((string)($raw['libraryName'] ?? '')));
        $libNameRaw = preg_replace('/[\x00-\x1F\x7F]/u', ' ', $libNameRaw);
        $libSubRaw  = str_replace('\\', '', trim((string)($raw['librarySubName'] ?? '')));
        $libSubRaw  = preg_replace('/[\x00-\x1F\x7F]/u', ' ', $libSubRaw);

        $cleanData = [
            'chunk'          => isset($raw['chunk']) ? max(1, min(6, (int)$raw['chunk'])) : 2,
            'template'       => in_array($raw['template'] ?? '', ['right', 'left', 'both'], true) ? $raw['template'] : 'right',
            'codeType'       => in_array($raw['codeType'] ?? '', ['Barcode', 'Qrcode'], true) ? $raw['codeType'] : 'Barcode',
            'pageBreakAt'    => isset($raw['pageBreakAt']) ? max(1, (int)$raw['pageBreakAt']) : 6,
            'autoprint'      => isset($raw['autoprint']) ? ((int)$raw['autoprint'] ? 1 : 0) : 1,
            'marginPage'     => lbcSafeCssMargin($raw['marginPage'] ?? '5mm 5mm 5mm 5mm'),
            'libraryName'    => mb_substr((string)$libNameRaw, 0, 80, 'UTF-8'),
            'librarySubName' => mb_substr((string)$libSubRaw, 0, 80, 'UTF-8'),
        ];
    } elseif (in_array($key, ['rightCode', 'leftCode', 'bothCode'], true)) {
        $side = str_replace('Code', '', $key);
        $defCode = lbcDefaultCode($side);
        $itemCode = str_replace('\\', '', trim((string)($raw['itemCode'] ?? $defCode['itemCode'])));
        if ($itemCode === '') {
            $itemCode = $defCode['itemCode'];
        }
        $callNumber = str_replace('\\', '', trim((string)($raw['callNumber'] ?? '')));

        $cleanData = [
            'itemCode'           => mb_substr($itemCode, 0, 64, 'UTF-8'),
            'callNumber'         => mb_substr($callNumber, 0, 128, 'UTF-8'),
            'callNumberFontSize' => lbcSafeFontSize($raw['callNumberFontSize'] ?? 'text-sm'),
            'widthBox'           => isset($raw['widthBox']) && is_numeric($raw['widthBox']) ? max(10, min(45, (float)$raw['widthBox'])) : (float)$defCode['widthBox'],
            'heightBox'          => isset($raw['heightBox']) && is_numeric($raw['heightBox']) ? max(5, min(30, (float)$raw['heightBox'])) : (float)$defCode['heightBox'],
            'widthBarcode'       => isset($raw['widthBarcode']) && is_numeric($raw['widthBarcode']) ? max(2, min(25, (float)$raw['widthBarcode'])) : (float)$defCode['widthBarcode'],
            'heightBarcode'      => isset($raw['heightBarcode']) && is_numeric($raw['heightBarcode']) ? max(1, min(20, (float)$raw['heightBarcode'])) : (float)$defCode['heightBarcode'],
            'topBarcode'         => isset($raw['topBarcode']) && is_numeric($raw['topBarcode']) ? max(-20, min(20, (float)$raw['topBarcode'])) : (float)$defCode['topBarcode'],
            'leftBarcode'        => isset($raw['leftBarcode']) && is_numeric($raw['leftBarcode']) ? max(-25, min(25, (float)$raw['leftBarcode'])) : (float)$defCode['leftBarcode'],
            'widthBarcodeBox'    => isset($raw['widthBarcodeBox']) && is_numeric($raw['widthBarcodeBox']) ? max(80, min(240, (float)$raw['widthBarcodeBox'])) : (float)$defCode['widthBarcodeBox'],
        ];
    } elseif ($key === 'color') {
        foreach (array_keys(lbcDefaultColors()) as $class) {
            $cleanData[$class] = lbcSafeColor($raw[$class] ?? '', '#ffffff');
        }
    }

    $settingName = 'lbc_' . $key;
    $serializeData = serialize($cleanData);

    $dbs = SLiMS\DB::getInstance();
    $process = $dbs
        ->prepare('INSERT INTO `setting` (setting_name, setting_value) VALUES (?, ?) ON DUPLICATE KEY UPDATE setting_value = ?')
        ->execute([$settingName, $serializeData, $serializeData]);

    // Also update global $sysconf in memory for current execution
    $sysconf[$settingName] = $cleanData;

    if ($process) {
        jsonResponse([
            'status' => true,
            'msg' => 'Pengaturan ' . ucfirst($key) . ' berhasil disimpan',
            'data' => $cleanData
        ]);
    } else {
        jsonResponse(['status' => false, 'msg' => 'Gagal menyimpan data ke basis data.']);
    }
}

// Render settings page inside popup
if (isset($_GET['action']) && $_GET['action'] === 'settings'):
    if (!headers_sent()) {
        header('Cache-Control: no-store, no-cache, must-revalidate, max-age=0');
        header('Pragma: no-cache');
        header('Expires: 0');
    }

    $defaultSettings = lbcDefaultSettings();
    $defaultRight    = lbcDefaultCode('right');
    $defaultLeft     = lbcDefaultCode('left');
    $defaultBoth     = lbcDefaultCode('both');
    $defaultColors   = lbcDefaultColors();

    // Load latest data directly from database to ensure fresh state
    $dbs = SLiMS\DB::getInstance();
    $stmt = $dbs->query("SELECT setting_name, setting_value FROM setting WHERE setting_name LIKE 'lbc_%'");
    $dbSaved = [];
    while ($stmt && ($row = $stmt->fetch(PDO::FETCH_ASSOC))) {
        $val = @unserialize((string)$row['setting_value'], ['allowed_classes' => false]);
        if (!is_array($val)) {
            $val = @unserialize(stripslashes((string)$row['setting_value']), ['allowed_classes' => false]);
        }
        if (is_array($val)) {
            $dbSaved[str_replace('lbc_', '', $row['setting_name'])] = $val;
        }
    }

    $cfgSettings  = array_merge($defaultSettings, $dbSaved['settings'] ?? $sysconf['lbc_settings'] ?? []);
    $cfgRightCode = array_merge($defaultRight, $dbSaved['rightCode'] ?? $sysconf['lbc_rightCode'] ?? []);
    $cfgLeftCode  = array_merge($defaultLeft, $dbSaved['leftCode'] ?? $sysconf['lbc_leftCode'] ?? []);
    $cfgBothCode  = array_merge($defaultBoth, $dbSaved['bothCode'] ?? $sysconf['lbc_bothCode'] ?? []);
    $cfgColors    = array_merge($defaultColors, $dbSaved['color'] ?? $sysconf['lbc_color'] ?? []);

    $configJson = json_encode([
        'settings' => $cfgSettings,
        'rightCode' => $cfgRightCode,
        'leftCode' => $cfgLeftCode,
        'bothCode' => $cfgBothCode,
        'colors' => $cfgColors,
        'libraryName' => $sysconf['library_name'] ?? 'Perpustakaan',
        'librarySubName' => $sysconf['library_subname'] ?? '',
        'saveUrl' => $_SERVER['PHP_SELF'] . '?' . httpQuery(['action' => 'settings']),
        'csrfToken' => lbcCsrfToken()
    ], JSON_HEX_TAG | JSON_HEX_APOS | JSON_HEX_QUOT | JSON_HEX_AMP);

    ob_start();
    ?>
    <script>
        window.LBC_CONFIG = <?= $configJson ?>;
    </script>

    <div class="min-h-screen flex flex-col">
        <!-- Top Navbar -->
        <header class="lbc-navbar px-6 py-3">
            <div class="max-w-7xl mx-auto flex items-center justify-between flex-wrap gap-4">
                <!-- Branding -->
                <div class="flex items-center gap-3">
                    <div class="lbc-brand-mark" aria-hidden="true">
                        <svg width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24">
                            <path d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z"/>
                        </svg>
                    </div>
                    <div>
                        <h1 class="text-base font-semibold text-primary leading-tight m-0">Label Mixcode Color</h1>
                        <p class="text-xs text-muted m-0">Kalibrasi tata letak label dan warna klasifikasi DDC</p>
                    </div>
                </div>

                <!-- Navigation Tabs -->
                <nav class="lbc-tab-group" aria-label="Navigasi pengaturan label">
                    <button type="button" @click="setTab('settings')" :class="['lbc-tab-btn', activeTab === 'settings' ? 'active' : '']">
                        <svg width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24" aria-hidden="true">
                            <path d="M12.22 2h-.44a2 2 0 00-2 2v.18a2 2 0 01-1 1.73l-.43.25a2 2 0 01-2 0l-.15-.08a2 2 0 00-2.73.73l-.22.38a2 2 0 00.73 2.73l.15.1a2 2 0 011 1.72v.51a2 2 0 01-1 1.74l-.15.09a2 2 0 00-.73 2.73l.22.38a2 2 0 002.73.73l.15-.08a2 2 0 012 0l.43.25a2 2 0 011 1.73V20a2 2 0 002 2h.44a2 2 0 002-2v-.18a2 2 0 011-1.73l.43-.25a2 2 0 012 0l.15.08a2 2 0 002.73-.73l.22-.39a2 2 0 00-.73-2.73l-.15-.08a2 2 0 01-1-1.74v-.5a2 2 0 011-1.74l.15-.09a2 2 0 00.73-2.73l-.22-.38a2 2 0 00-2.73-.73l-.15.08a2 2 0 01-2 0l-.43-.25a2 2 0 01-1-1.73V4a2 2 0 00-2-2z"/>
                            <circle cx="12" cy="12" r="3"/>
                        </svg>
                        <span>Utama</span>
                    </button>
                    <button type="button" @click="setTab('rightCode')" :class="['lbc-tab-btn', activeTab === 'rightCode' ? 'active' : '']">
                        <svg width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24" aria-hidden="true">
                            <rect x="3" y="4" width="18" height="16" rx="2"/>
                            <line x1="15" y1="4" x2="15" y2="20"/>
                        </svg>
                        <span>Label kanan</span>
                    </button>
                    <button type="button" @click="setTab('leftCode')" :class="['lbc-tab-btn', activeTab === 'leftCode' ? 'active' : '']">
                        <svg width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24" aria-hidden="true">
                            <rect x="3" y="4" width="18" height="16" rx="2"/>
                            <line x1="9" y1="4" x2="9" y2="20"/>
                        </svg>
                        <span>Label kiri</span>
                    </button>
                    <button type="button" @click="setTab('bothCode')" :class="['lbc-tab-btn', activeTab === 'bothCode' ? 'active' : '']">
                        <svg width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24" aria-hidden="true">
                            <rect x="3" y="4" width="18" height="16" rx="2"/>
                            <line x1="8" y1="4" x2="8" y2="20"/>
                            <line x1="16" y1="4" x2="16" y2="20"/>
                        </svg>
                        <span>Label dua sisi</span>
                    </button>
                    <button type="button" @click="setTab('selectColor')" :class="['lbc-tab-btn', activeTab === 'selectColor' ? 'active' : '']">
                        <svg width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24" aria-hidden="true">
                            <circle cx="13.5" cy="6.5" r="0.5" fill="currentColor"/>
                            <circle cx="17.5" cy="10.5" r="0.5" fill="currentColor"/>
                            <circle cx="8.5" cy="7.5" r="0.5" fill="currentColor"/>
                            <circle cx="6.5" cy="12.5" r="0.5" fill="currentColor"/>
                            <path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.926 0 1.648-.746 1.648-1.688 0-.437-.18-.835-.437-1.125-.29-.289-.438-.652-.438-1.125a1.64 1.64 0 011.668-1.668h1.996c3.051 0 5.555-2.503 5.555-5.554C21.965 6.012 17.461 2 12 2z"/>
                        </svg>
                        <span>Warna DDC</span>
                    </button>
                </nav>

                <!-- Actions -->
                <div class="flex items-center gap-2">
                    <button type="button" @click="closeModal" class="lbc-btn lbc-btn-secondary lbc-btn-sm" title="Tutup jendela">
                        <svg width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24" aria-hidden="true">
                            <path d="M18 6L6 18M6 6l12 12"/>
                        </svg>
                        <span>Tutup</span>
                    </button>
                </div>
            </div>
        </header>

        <!-- Main Content Area -->
        <main class="flex-1 max-w-7xl w-full mx-auto p-6">
            <!-- Active Tab View Components using v-show to preserve form state -->
            <Settings ref="settings" v-show="activeTab === 'settings'" :initial-data="config.settings" :default-library-name="config.libraryName" :default-library-sub-name="config.librarySubName"></Settings>
            <Rightcode ref="rightCode" v-show="activeTab === 'rightCode'" :initial-data="config.rightCode" :code-type="config.settings.codeType" :library-name="effectiveLibraryName" :library-sub-name="effectiveLibrarySubName" :pallet-color="config.colors"></Rightcode>
            <Leftcode ref="leftCode" v-show="activeTab === 'leftCode'" :initial-data="config.leftCode" :code-type="config.settings.codeType" :library-name="effectiveLibraryName" :library-sub-name="effectiveLibrarySubName" :pallet-color="config.colors"></Leftcode>
            <Bothcode ref="bothCode" v-show="activeTab === 'bothCode'" :initial-data="config.bothCode" :code-type="config.settings.codeType" :library-name="effectiveLibraryName" :library-sub-name="effectiveLibrarySubName" :pallet-color="config.colors"></Bothcode>
            <Selectcolor ref="selectColor" v-show="activeTab === 'selectColor'" :initial-colors="config.colors"></Selectcolor>
        </main>

        <!-- Floating Toast Notification -->
        <div v-if="toast.show" :class="['lbc-toast', toast.type === 'success' ? 'lbc-toast-success' : 'lbc-toast-error']" role="status">
            <svg v-if="toast.type === 'success'" width="16" height="16" style="color:#4ade80" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M5 13l4 4L19 7"/>
            </svg>
            <svg v-else width="16" height="16" style="color:#f87171" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24" aria-hidden="true">
                <circle cx="12" cy="12" r="10"/>
                <line x1="12" y1="8" x2="12" y2="12"/>
                <line x1="12" y1="16" x2="12.01" y2="16"/>
            </svg>
            <span>{{ toast.message }}</span>
        </div>
    </div>
    <?php
    $content = ob_get_clean();
    loadFile('template/buffer_template', 'include');
    exit;
endif;
?>
