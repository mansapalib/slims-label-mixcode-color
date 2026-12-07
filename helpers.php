<?php
/**
 * @author Drajat Hasan, MANSAPA Iqra' Labs
 * @desc Helpers, Configuration Defaults & Sanitizers for Label Mixcode Color
 */

function httpQuery(array $query = [], array $exclude = [])
{
    $merged = array_merge($_GET, $query);
    foreach ($exclude as $key) {
        unset($merged[$key]);
    }
    foreach ($merged as $key => $val) {
        if ($val === null) {
            unset($merged[$key]);
        }
    }
    return http_build_query($merged);
}

function lbcEsc($value)
{
    return htmlspecialchars((string)($value ?? ''), ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
}

function lbcDefaultSettings(): array
{
    return [
        'chunk'          => 2,
        'template'       => 'right',
        'codeType'       => 'Barcode',
        'marginPage'     => '5mm 5mm 5mm 5mm',
        'pageBreakAt'    => 6,
        'autoprint'      => 1,
        'libraryName'    => '',
        'librarySubName' => '',
    ];
}

function lbcDefaultCode(string $side = 'right'): array
{
    $itemCodeMap = [
        'left'  => 'B00017',
        'right' => 'B00018',
        'both'  => 'B00019',
    ];
    return [
        'itemCode'           => $itemCodeMap[$side] ?? 'B00018',
        'callNumberFontSize' => 'text-sm',
        'callNumber'         => '796.555 919 Har n',
        'widthBox'           => ($side === 'both') ? 22 : 20,
        'heightBox'          => 10,
        'widthBarcode'       => 8,
        'heightBarcode'      => 4,
        'topBarcode'         => 3.5,
        'leftBarcode'        => -5,
        'widthBarcodeBox'    => ($side === 'both') ? 110 : 120,
    ];
}

function lbcDefaultColors(): array
{
    return [
        '0XX' => '#ffffff',
        '1XX' => '#ffffff',
        '2XX' => '#ffffff',
        '3XX' => '#ffffff',
        '4XX' => '#ffffff',
        '5XX' => '#ffffff',
        '6XX' => '#ffffff',
        '7XX' => '#ffffff',
        '8XX' => '#ffffff',
        '9XX' => '#ffffff',
    ];
}

function lbcSafeColor($hex, string $default = '#ffffff'): string
{
    $raw = trim((string)($hex ?? ''));
    if (!preg_match('/^#?([a-fA-F0-9]{3}|[a-fA-F0-9]{6})$/', $raw, $m)) {
        return $default;
    }
    return '#' . strtolower($m[1]);
}

function lbcFormatTitle($title, $limit = 40)
{
    $clean = trim(preg_replace('/[\r\n]+/', ' ', (string)($title ?? '')));
    if (mb_strlen($clean, 'UTF-8') > $limit) {
        $clean = mb_substr($clean, 0, $limit, 'UTF-8') . '...';
    }
    return lbcEsc($clean);
}

function lbcSafeCssMargin($margin, $default = '5mm 5mm 5mm 5mm')
{
    $clean = trim((string)($margin ?? ''));
    if ($clean === '') {
        return $default;
    }
    $parts = preg_split('/\s+/', $clean);
    if (!$parts || count($parts) > 4) {
        return $default;
    }
    foreach ($parts as $part) {
        if (!preg_match('/^(?:0|-?\d+(?:\.\d+)?(?:mm|cm|px|em|rem|pt|in|%))$/i', $part)) {
            return $default;
        }
    }
    return implode(' ', $parts);
}

function lbcSafeFontSize($class, $default = 'text-sm')
{
    $allowed = ['text-xs', 'text-sm', 'text-base', 'text-lg', 'text-xl'];
    if ($class === 'text-md') {
        return 'text-base';
    }
    return in_array($class, $allowed, true) ? $class : $default;
}

function lbcCsrfToken()
{
    if (empty($_SESSION['lbc_csrf_token'])) {
        $_SESSION['lbc_csrf_token'] = bin2hex(random_bytes(32));
    }
    return $_SESSION['lbc_csrf_token'];
}

function lbcVerifyCsrf($token)
{
    if (empty($_SESSION['lbc_csrf_token']) || !is_string($token) || $token === '') {
        return false;
    }
    return hash_equals($_SESSION['lbc_csrf_token'], $token);
}

function isDirect()
{
    defined('INDEX_AUTH') OR die('Direct access not allowed!');
}

function pluginDirName()
{
    $dir = explode(DIRECTORY_SEPARATOR, trim(dirname(__FILE__), DIRECTORY_SEPARATOR));
    return $dir[array_key_last($dir)];
}

function commaToDot($string)
{
    return str_replace(',', '.', (string)$string);
}

function loadFile($fileToLoad, $type = 'require')
{
    global $dbs, $max_print, $sysconf, $content, $settingsTemplate, $chunked_barcode_arrays;

    if (file_exists(__DIR__ . '/' . $fileToLoad . '.php')) {
        switch ($type) {
            case 'include':
                include __DIR__ . '/' . $fileToLoad . '.php';
                break;

            default:
                require __DIR__ . '/' . $fileToLoad . '.php';
                break;
        }
    } else {
        die('File tidak ada');
    }
}

function jsonResponse($mix)
{
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode($mix);
    exit;
}

function sliceCallNumber($string)
{
    $clean = trim((string)($string ?? ''));
    if ($clean === '') {
        return '<span style="color:#b91c1c;font-weight:500;font-size:11px">Tanpa nomor<br/>panggil</span>';
    }

    $split = preg_split('/(?<=\w)\s+(?=[A-Za-z])/m', $clean);
    $lines = [];

    foreach ($split as $index => $stringSplit) {
        $stringSplit = trim($stringSplit);
        if ($stringSplit === '') {
            continue;
        }
        if ($index === 0 && preg_match('/^[A-Za-z]/', $stringSplit)) {
            $parts = preg_split('/\s+/', $stringSplit, 2);
            foreach ($parts as $part) {
                $lines[] = lbcEsc($part);
            }
        } else {
            $lines[] = lbcEsc($stringSplit);
        }
    }

    return implode('<br/>', $lines);
}

function callNumberColor($string, $arrayColor)
{
    $clean = trim((string)($string ?? ''));
    if ($clean === '') {
        return '#ffffff';
    }

    $callNumber = substr($clean, 0, 1);

    if (!preg_match('/^[0-9]$/', $callNumber)) {
        $explodeCallnumber = preg_split('/\s+/', $clean);
        $code = isset($explodeCallnumber[1]) ? substr($explodeCallnumber[1], 0, 1) : '?';
    } else {
        $code = $callNumber;
    }

    if (is_array($arrayColor) && isset($arrayColor[$code . 'XX'])) {
        return lbcSafeColor($arrayColor[$code . 'XX'], '#ffffff');
    }
    return '#ffffff';
}
