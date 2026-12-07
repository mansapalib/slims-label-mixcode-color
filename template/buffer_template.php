<?php
isDirect();

// set path
$assetPath = SWB . 'plugins/' . pluginDirName();
$assetVersion = '20261207d';
?>
<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title><?= lbcEsc($title ?? 'Pengaturan Label Mixcode Color') ?></title>
    <link href="<?= lbcEsc($assetPath . '/assets/css/tailwind.min.css') ?>" rel="stylesheet"/>
    <link href="<?= lbcEsc($assetPath . '/assets/css/settings.css?v=' . $assetVersion) ?>" rel="stylesheet"/>
</head>
<body class="lbc-shell antialiased min-h-screen">
    <div id="content">
        <?= $content; ?>
    </div>
    <script src="<?= lbcEsc($assetPath . '/assets/js/vue.min.js') ?>"></script>
    <script src="<?= lbcEsc($assetPath . '/assets/js/JsBarcode.all.min.js') ?>"></script>
    <script src="<?= lbcEsc($assetPath . '/assets/js/qrcode.min.js') ?>"></script>
    <script type="module" src="<?= lbcEsc($assetPath . '/assets/js/app.js?ver=' . $assetVersion) ?>"></script>
</body>
</html>
