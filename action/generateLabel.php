<?php
/**
 * @author Drajat Hasan
 * @email drajathasan20@gmail.com
 * @create date 2021-06-29 08:15:59
 * @modify date 2024-05-19 20:00:27
 * @desc [description]
 */

isDirect();

if (isset($_GET['action']) AND $_GET['action'] == 'print') {
  if (!lbcVerifyCsrf($_GET['csrf_token'] ?? $_POST['csrf_token'] ?? '')) {
    utility::jsToastr('Item Barcode', __('Invalid security token! Please reload the page.'), 'error');
    exit();
  }
  // check if label session array is available
  if (!isset($_SESSION['mix_barcodes'])) {
    utility::jsToastr('Item Barcode', __('There is no data to print!'), 'error');
    die();
  }
  if (count($_SESSION['mix_barcodes']) < 1) {
    utility::jsToastr('Item Barcode', __('There is no data to print!'), 'error');
    die();
  }

  // global settings (merged safely with canonical defaults)
  $globalSettings = array_merge(lbcDefaultSettings(), is_array($sysconf['lbc_settings'] ?? null) ? $sysconf['lbc_settings'] : []);
  $templateKey = strtolower((string)($globalSettings['template'] ?? 'right'));
  if (!in_array($templateKey, ['right', 'left', 'both'], true)) {
    $templateKey = 'right';
  }
  $globalSettings['template'] = $templateKey;
  $globalSettings['chunk'] = max(1, min(6, (int)($globalSettings['chunk'] ?? 2)));
  $globalSettings['pageBreakAt'] = max(1, (int)($globalSettings['pageBreakAt'] ?? 6));
  $globalSettings['marginPage'] = lbcSafeCssMargin($globalSettings['marginPage'] ?? '5mm 5mm 5mm 5mm');

  // set settings per Template
  $rawTpl = $sysconf['lbc_' . $templateKey . 'Code'] ?? [];
  $settingsTemplate = array_merge(lbcDefaultCode($templateKey), is_array($rawTpl) ? $rawTpl : []);
  // color pallet
  $palletColor = array_merge(lbcDefaultColors(), is_array($sysconf['lbc_color'] ?? null) ? $sysconf['lbc_color'] : []);
  // set Template dir
  $templateDir = __DIR__ . '/../template/' . $templateKey . 'Code_template.php';

  if (!file_exists($templateDir))
  {
    utility::jsToastr('Item Barcode', 'File template tidak tersedia!', 'error');
    die();
  }

  // sanitize all item codes from session queue
  $cleanIds = [];
  foreach ($_SESSION['mix_barcodes'] as $id) {
    $cleanId = trim((string)$id);
    if ($cleanId !== '' && !in_array($cleanId, $cleanIds, true)) {
      $cleanIds[] = $cleanId;
    }
  }
  if (empty($cleanIds)) {
    utility::jsToastr('Item Barcode', __('There is no data to print!'), 'error');
    die();
  }

  // query database using prepared statement with ?,?,? placeholders
  $placeholders = implode(',', array_fill(0, count($cleanIds), '?'));
  $sql = 'SELECT b.title, i.item_code, i.call_number, b.biblio_id FROM item AS i
    LEFT JOIN biblio AS b ON i.biblio_id = b.biblio_id
    WHERE i.item_code IN (' . $placeholders . ')';
  $stmt = $dbs->prepare($sql);
  $item_data_array = [];
  if ($stmt) {
    $types = str_repeat('s', count($cleanIds));
    $stmt->bind_param($types, ...$cleanIds);
    if ($stmt->execute()) {
      if (method_exists($stmt, 'get_result')) {
        $item_q = $stmt->get_result();
        if ($item_q) {
          while ($item_d = $item_q->fetch_assoc()) {
            if (!empty($item_d['item_code'])) {
              $item_data_array[] = $item_d;
            }
          }
        }
      } else {
        $stmt->bind_result($rTitle, $rItemCode, $rCallNumber, $rBiblioId);
        while ($stmt->fetch()) {
          if (!empty($rItemCode)) {
            $item_data_array[] = [
              'title'       => $rTitle,
              'item_code'   => $rItemCode,
              'call_number' => $rCallNumber,
              'biblio_id'   => $rBiblioId,
            ];
          }
        }
      }
    }
    $stmt->close();
  }

  if (empty($item_data_array)) {
    utility::jsToastr('Item Barcode', __('There is no data to print!'), 'error');
    die();
  }

  // all data
  $allData = count($item_data_array);

  // chunk barcode array
  $chunked_barcode_arrays = array_chunk($item_data_array, $globalSettings['chunk']);

  // include main template
  include $templateDir;

  // write to file (sanitize username for filename)
  $safeUname = preg_replace('/[^a-z0-9_-]/', '_', strtolower((string)($_SESSION['uname'] ?? 'user')));
  $print_file_name = 'label_mixcode_warna_gen_print_result_' . $safeUname . '.html';
  $file_write = @file_put_contents(UPLOAD . $print_file_name, $html_str);
  if ($file_write !== false) {
    // unset queue only after successful write
    unset($_SESSION['mix_barcodes']);
    // update print queue count object
    echo '<script type="text/javascript">if (top.document.querySelector(\'#queueCount\')) top.document.querySelector(\'#queueCount\').innerHTML = 0;</script>';
    // open result in responsive colorbox window
    $printUrl = json_encode(SWB . FLS . '/' . $print_file_name . '?v=' . time());
    echo '<script type="text/javascript">(function(){ var w = Math.min(1341, Math.max(720, (top.innerWidth || 1200) - 48)); var h = Math.min(680, Math.max(460, (top.innerHeight || 720) - 48)); top.$.colorbox({href: ' . $printUrl . ', iframe: true, width: w, height: h, title: "Label Barcode Warna"}); })();</script>';
  } else {
    utility::jsToastr('Item Barcode', str_replace('{directory}', SB . FLS, __('ERROR! Item barcodes failed to generate, possibly because {directory} directory is not writable')), 'error');
  }
  exit();
}