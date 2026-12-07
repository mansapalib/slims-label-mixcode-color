<?php
/**
 * Shared Print Layout Renderer for Label Mixcode Color
 * Unifies Right, Left, and Both-sides templates with consistent escaping,
 * responsive box sizing, and deterministic QR/Barcode print readiness.
 */

isDirect();

$side = $side ?? 'right';
if (!in_array($side, ['right', 'left', 'both'], true)) {
    $side = 'right';
}

$assetPath = SWB . 'plugins/' . pluginDirName();
$titleMap = [
    'right' => 'Cetak Label Kanan',
    'left'  => 'Cetak Label Kiri',
    'both'  => 'Cetak Label Dua Sisi'
];
$pageTitle = $title ?? ($titleMap[$side] ?? 'Cetak Label');
$safeMargin = lbcSafeCssMargin($globalSettings['marginPage'] ?? '5mm 5mm 5mm 5mm');

$defaultBoxWidth = ($side === 'both') ? 110 : 120;
$widthBarcodeBox = isset($settingsTemplate['widthBarcodeBox']) ? (float)$settingsTemplate['widthBarcodeBox'] : $defaultBoxWidth;
$widthBox = commaToDot((float)($settingsTemplate['widthBox'] ?? 20));
$heightBox = commaToDot((float)($settingsTemplate['heightBox'] ?? 10));
$widthBarcode = (float)($settingsTemplate['widthBarcode'] ?? 8);
$heightBarcode = (float)($settingsTemplate['heightBarcode'] ?? 4);
$topBarcode = (float)($settingsTemplate['topBarcode'] ?? 3.5);
$leftBarcode = (float)($settingsTemplate['leftBarcode'] ?? -5);
$fontSizeClass = lbcSafeFontSize($settingsTemplate['callNumberFontSize'] ?? 'text-sm');
$customLibName = trim((string)($globalSettings['libraryName'] ?? ''));
$effectiveLibName = ($customLibName !== '') ? $customLibName : (string)($sysconf['library_name'] ?? 'Perpustakaan');
$safeLibName = lbcEsc($effectiveLibName);
$customSubName = trim((string)($globalSettings['librarySubName'] ?? ''));
$safeLibSubName = lbcEsc($customSubName);
$codeType = ($globalSettings['codeType'] ?? 'Barcode') === 'Qrcode' ? 'Qrcode' : 'Barcode';
$pageBreakAt = max(1, (int)($globalSettings['pageBreakAt'] ?? 6));
$autoprint = !empty($globalSettings['autoprint']);
$titleLimit = ($side === 'both') ? 36 : 40;
$titleMaxWidth = ($side === 'both') ? 30 : 32;
$innerSpacer = ($side === 'both') ? 26 : 28;
$totalItems = isset($allData) ? (int)$allData : 0;

/**
 * Render one barcode or QR side panel.
 */
$renderCodePanel = function (
    string $position,
    string $rowKey,
    string $safeItemCode,
    string $safeTitleFull,
    string $titleSlice,
    float $widthBarcodeBox,
    int $innerSpacer,
    string $codeType,
    array $metrics
): string {
    $borderCss = ($position === 'left') ? 'border-right: 1px solid black;' : (($position === 'right') ? 'border-left: 1px solid black;' : '');
    $titleClass = ($position === 'right-single') ? 'barcode-title-vertical barcode-title-flipped' : 'barcode-title-vertical';
    $titleHtml = '<div class="' . $titleClass . '" title="' . $safeTitleFull . '">' . $titleSlice . '</div>';

    if ($codeType === 'Barcode') {
        $mediaHtml = '<div style="width: calc(100% - ' . $innerSpacer . 'px); height: 100%; position: relative;">'
            . '<img class="inline-block rot270 barcode" jsbarcode-format="CODE128" jsbarcode-value="' . $safeItemCode . '"'
            . ' style="width: ' . $metrics['wBar'] . 'em; height: ' . $metrics['hBar'] . 'em; margin-top: ' . $metrics['tBar'] . 'em; margin-left: ' . $metrics['lBar'] . 'em; position: absolute;"/>'
            . '</div>';
    } else {
        $mediaHtml = '<div style="width: calc(100% - ' . $innerSpacer . 'px); height: 100%; position: relative;">'
            . '<img id="img_' . $rowKey . '" data-code="' . $safeItemCode . '" class="inline-block qrcode"'
            . ' style="width: ' . $metrics['wQr'] . 'em; height: ' . $metrics['hQr'] . 'em; margin-top: ' . $metrics['tQr'] . 'em; margin-left: ' . $metrics['lQr'] . 'em; position: absolute;"/>'
            . '<div id="qrcode_' . $rowKey . '" class="lbc-qr-staging" data-target="img_' . $rowKey . '" data-code="' . $safeItemCode . '"></div>'
            . '</div>';
    }

    // Left panel puts code first then vertical title; right panel puts title first then code
    $contentHtml = ($position === 'left') ? ($mediaHtml . $titleHtml) : ($titleHtml . $mediaHtml);

    return '<div style="width: ' . $widthBarcodeBox . 'px; height: 100%; ' . $borderCss . ' flex-shrink: 0; position: relative; display: flex; align-items: center; justify-content: space-between; padding: 2px 4px; box-sizing: border-box; overflow: hidden;">'
        . $contentHtml
        . '</div>';
};

ob_start();
?>
<!DOCTYPE html>
<html lang="id">
    <head>
        <meta charset="UTF-8">
        <title><?= lbcEsc($pageTitle) ?></title>
        <style>
            *, *::before, *::after { box-sizing: border-box; }
            body {
                margin: 0;
                background-color: #ffffff;
                color: #111827;
                font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
            }
            .bg-white { background-color: #ffffff; }
            .w-full { width: 100%; }
            .h-screen { min-height: 100vh; }
            .flex { display: flex; }
            .flex-wrap { flex-wrap: wrap; }
            .block { display: block; }
            .inline-block { display: inline-block; }
            .hidden { display: none; }
            .text-center { text-align: center; }
            .font-bold { font-weight: 700; }
            .leading-tight { line-height: 1.25; }
            .select-none { user-select: none; }
            .py-0\.5 { padding-top: 2px; padding-bottom: 2px; }
            .px-1 { padding-left: 4px; padding-right: 4px; }
            .mt-4 { margin-top: 16px; }
            .mt-6 { margin-top: 24px; }
            .text-xs { font-size: 12px; line-height: 1.35; }
            .text-sm { font-size: 14px; line-height: 1.4; }
            .text-base { font-size: 16px; line-height: 1.5; }
            .text-lg { font-size: 18px; line-height: 1.5; }
            .text-xl { font-size: 20px; line-height: 1.4; }
            .rot90 { transform: rotate(90deg) !important; }
            .rot270 { transform: rotate(270deg) !important; }

            .barcode-title-vertical {
                writing-mode: vertical-rl;
                text-orientation: mixed;
                white-space: normal;
                word-break: break-word;
                overflow: hidden;
                font-size: 10px;
                font-weight: 600;
                color: #111;
                height: 94%;
                max-width: <?= $titleMaxWidth ?>px;
                line-height: 1.15;
                letter-spacing: 0.2px;
                user-select: none;
                display: flex;
                flex-direction: column;
                justify-content: center;
            }

            .barcode-title-vertical.barcode-title-flipped {
                transform: rotate(180deg);
            }

            .lbc-qr-staging {
                position: absolute;
                left: -9999px;
                top: -9999px;
                visibility: hidden;
            }

            .lbc-print-bar {
                display: flex;
                align-items: center;
                justify-content: space-between;
                gap: 12px;
                padding: 12px 16px;
                margin-bottom: 12px;
                background: #f7f6f3;
                border-bottom: 1px solid rgba(24, 24, 27, 0.1);
                font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
            }
            .lbc-print-meta {
                display: flex;
                align-items: center;
                gap: 10px;
                font-size: 13px;
                color: #52525b;
            }
            .lbc-print-meta strong {
                color: #18181b;
                font-weight: 600;
            }
            .lbc-print-count {
                font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
                font-variant-numeric: tabular-nums;
                font-size: 12px;
                padding: 2px 8px;
                border-radius: 6px;
                background: #ffffff;
                border: 1px solid rgba(24, 24, 27, 0.12);
                color: #18181b;
            }
            .lbc-print-btn {
                display: inline-flex;
                align-items: center;
                gap: 8px;
                height: 36px;
                padding: 0 16px;
                border-radius: 8px;
                border: 0;
                background: #18181b;
                color: #ffffff;
                font-size: 13px;
                font-weight: 500;
                cursor: pointer;
            }
            .lbc-print-btn:hover {
                background: #27272a;
            }

            @media print {
                .lbc-print-bar, button { display: none !important; }
                .pagebreak {
                    clear: both;
                    page-break-after: always;
                }
            }

            @page {
                size: auto;
                margin: <?= lbcEsc($safeMargin) ?>;
            }
        </style>
    </head>
    <body class="bg-white">
        <div class="w-full h-screen">
            <div class="lbc-print-bar">
                <div class="lbc-print-meta">
                    <strong><?= lbcEsc($pageTitle) ?></strong>
                    <span class="lbc-print-count"><?= $totalItems ?> label</span>
                </div>
                <button type="button" class="lbc-print-btn" onclick="self.print()">
                    <svg width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24" aria-hidden="true">
                        <polyline points="6 9 6 2 18 2 18 9"/>
                        <path d="M6 18H4a2 2 0 01-2-2v-5a2 2 0 012-2h16a2 2 0 012 2v5a2 2 0 01-2 2h-2"/>
                        <rect x="6" y="14" width="12" height="8"/>
                    </svg>
                    <span>Cetak label</span>
                </button>
            </div>
            <?php
            $row = 0;
            $rowData = 0;

            foreach ($chunked_barcode_arrays as $barcode_array):
                echo '<div class="flex flex-wrap">';
                foreach ($barcode_array as $barcode):
                    $callNumber = sliceCallNumber($barcode['call_number'] ?? '');
                    $safeTitleFull = lbcEsc(trim(preg_replace('/[\r\n]+/', ' ', (string)($barcode['title'] ?? ''))));
                    $titleSlice = lbcFormatTitle($barcode['title'] ?? '', $titleLimit);
                    $safeItemCode = lbcEsc($barcode['item_code'] ?? '');
                    $rawColor = callNumberColor($barcode['call_number'] ?? '', $palletColor);
                    $color = lbcSafeColor($rawColor, '#ffffff');
                    $rowId = $rowData + 1;

                    // QR metric adjustments matching legacy positioning per template side
                    $metricsBase = [
                        'wBar' => commaToDot($widthBarcode),
                        'hBar' => commaToDot($heightBarcode),
                        'tBar' => commaToDot($topBarcode),
                        'lBar' => commaToDot($leftBarcode),
                        'wQr'  => commaToDot($widthBarcode - ($side === 'both' ? 2 : 1)),
                        'hQr'  => commaToDot($heightBarcode + 2),
                        'tQr'  => commaToDot($topBarcode - 1)
                    ];

                    $numRight = ($rowId === $totalItems) ? 0.2 : -0.4;
                    $numLeft  = ($rowId === $totalItems) ? 2.61 : 2.10;

                    $leftMetrics = array_merge($metricsBase, [
                        'lQr' => commaToDot($leftBarcode + ($side === 'both' ? 2.5 : $numLeft))
                    ]);
                    $rightMetrics = array_merge($metricsBase, [
                        'lQr' => commaToDot($leftBarcode + ($side === 'both' ? 2.0 : $numRight))
                    ]);

                    $callNumberBorderCss = ($side === 'right') ? 'border-right: 1px solid black;' : '';
                    $subNameHtml = ($safeLibSubName !== '')
                        ? '<div style="font-size: 10px; line-height: 1.15; font-weight: 500; margin-top: 1px; word-break: break-word;">' . $safeLibSubName . '</div>'
                        : '';
                    $callNumberMarginClass = ($safeLibSubName !== '') ? 'mt-4' : 'mt-6';
                    $callNumberBox = '<div style="flex: 1; height: 100%; ' . $callNumberBorderCss . ' display: flex; flex-direction: column; box-sizing: border-box;">'
                        . '<div class="w-full block text-center py-0.5 px-1 select-none" style="border-bottom: 1px solid black; background-color:' . $color . '">'
                        . '<div class="text-sm font-bold leading-tight" style="word-break: break-word;">' . $safeLibName . '</div>'
                        . $subNameHtml
                        . '</div>'
                        . '<span class="w-full block text-center ' . $callNumberMarginClass . ' font-bold ' . $fontSizeClass . '"> ' . $callNumber . '</span>'
                        . '</div>';

                    $leftPanelHtml = ($side === 'left' || $side === 'both')
                        ? $renderCodePanel('left', 'L_' . $rowId, $safeItemCode, $safeTitleFull, $titleSlice, $widthBarcodeBox, $innerSpacer, $codeType, $leftMetrics)
                        : '';
                    $rightPanelHtml = ($side === 'right' || $side === 'both')
                        ? $renderCodePanel($side === 'both' ? 'right' : 'right-single', 'R_' . $rowId, $safeItemCode, $safeTitleFull, $titleSlice, $widthBarcodeBox, $innerSpacer, $codeType, $rightMetrics)
                        : '';

                    // For rightCode, note no outer left border on code box because callNumberBox carries border-right
                    if ($side === 'right') {
                        $rightPanelHtml = str_replace('border-left: 1px solid black;', '', $rightPanelHtml);
                    }
                    ?>
                    <div style="width:<?= $widthBox ?>em; height: <?= $heightBox ?>em; border: 1px solid black; margin-left: 8px; margin-top: 10px; display: flex; box-sizing: border-box; overflow: hidden; background: #fff;">
                        <?= $leftPanelHtml ?>
                        <?= $callNumberBox ?>
                        <?= $rightPanelHtml ?>
                    </div>
                    <?php
                    $rowData++;
                endforeach;
                $row++;
                echo '</div>';
                echo (($row % $pageBreakAt) === 0) ? '<div class="pagebreak"></div>' : '';
            endforeach;
            ?>
        </div>

        <?php if ($codeType === 'Barcode'): ?>
            <script src="<?= lbcEsc($assetPath . '/assets/js/JsBarcode.all.min.js') ?>"></script>
            <script>
                JsBarcode(".barcode").init();
                <?php if ($autoprint): ?>
                window.addEventListener('load', function () {
                    setTimeout(function () { self.print(); }, 80);
                });
                <?php endif; ?>
            </script>
        <?php else: ?>
            <script src="<?= lbcEsc($assetPath . '/assets/js/qrcode.min.js') ?>"></script>
            <script>
                (function () {
                    var stagingEls = Array.prototype.slice.call(document.querySelectorAll('.lbc-qr-staging'));
                    var pending = stagingEls.map(function (divEl) {
                        return new Promise(function (resolve) {
                            var imgId = divEl.getAttribute('data-target');
                            var code = divEl.getAttribute('data-code') || '';
                            var imgEl = document.getElementById(imgId);
                            if (!imgEl || !code) {
                                resolve();
                                return;
                            }

                            new QRCode(divEl, {
                                text: code,
                                render: "canvas"
                            });

                            var tries = 0;
                            function syncCanvas() {
                                var canvas = divEl.querySelector('canvas');
                                if (canvas) {
                                    var dataUrl = canvas.toDataURL("image/png");
                                    imgEl.onload = resolve;
                                    imgEl.onerror = resolve;
                                    imgEl.setAttribute('src', dataUrl);
                                    divEl.classList.add('hidden');
                                    if (imgEl.complete) resolve();
                                } else if (tries < 30) {
                                    tries++;
                                    requestAnimationFrame(syncCanvas);
                                } else {
                                    resolve();
                                }
                            }
                            syncCanvas();
                        });
                    });

                    <?php if ($autoprint): ?>
                    Promise.all(pending).then(function () {
                        requestAnimationFrame(function () { self.print(); });
                    });
                    <?php endif; ?>
                })();
            </script>
        <?php endif; ?>
    </body>
</html>
<?php
$html_str = ob_get_clean();

