<?php
/**
 * @author Drajat Hasan
 * @email drajathasan20@gmail.com
 * @create date 2021-06-29 08:16:33
 * @modify date 2021-06-29 08:16:33
 * @desc [description]
 */

isDirect();

if (isset($_POST['itemID']) AND !empty($_POST['itemID']) AND isset($_POST['itemAction'])) {
    if (!lbcVerifyCsrf((string)($_POST['lbc_csrf'] ?? $_GET['lbc_csrf'] ?? ''))) {
        utility::jsToastr('Item Barcode', __('Invalid security token! Please reload the page.'), 'error');
        exit();
    }
    if (!is_array($_POST['itemID'])) {
      // make an array without breaking alphanumeric item_code strings
      $_POST['itemID'] = array(trim((string)$_POST['itemID']));
    }
    // loop array
    if (isset($_SESSION['mix_barcodes'])) {
      $print_count = count($_SESSION['mix_barcodes']);
    } else {
      $print_count = 0;
    }
    // create AJAX request
    echo '<script type="text/javascript">';
    // loop array
    foreach ($_POST['itemID'] as $itemID) {
      $itemID = trim((string)$itemID);
      if ($print_count == $max_print) {
        $limit_reach = true;
        break;
      }
      if ($itemID === '' || isset($_SESSION['mix_barcodes'][$itemID])) {
        continue;
      }
      // add to sessions
      $_SESSION['mix_barcodes'][$itemID] = $itemID;
      $print_count++;
    }
    echo 'if (top.document.querySelector(\'#queueCount\')) top.document.querySelector(\'#queueCount\').innerHTML = \''.$print_count.'\';';
    echo '</script>';
    // update print queue count object without blocking PHP worker
    if (isset($limit_reach)) {
      $msg = str_replace('{max_print}', $max_print, __('Selected items NOT ADDED to print queue. Only {max_print} can be printed at once'));
      utility::jsToastr('Item Barcode', $msg, 'warning');
    } else {
      utility::jsToastr('Item Barcode', __('Selected items added to print queue'), 'success');
    }
    exit();
}