<?php
/**
 * @author Drajat Hasan
 * @email drajathasan20@gmail.com
 * @create date 2021-06-29 08:15:47
 * @modify date 2021-06-29 08:15:47
 * @desc [description]
 */

isDirect();

if (isset($_GET['action']) AND $_GET['action'] == 'clear') {
    if (!lbcVerifyCsrf($_GET['csrf_token'] ?? $_POST['csrf_token'] ?? '')) {
        utility::jsToastr('Item Barcode', __('Invalid security token! Please reload the page.'), 'error');
        exit();
    }
    // update print queue count object
    echo '<script type="text/javascript">if (top.document.querySelector(\'#queueCount\')) top.document.querySelector(\'#queueCount\').innerHTML = 0;</script>';
    utility::jsToastr('Item Barcode', __('Print queue cleared!'), 'success');
    unset($_SESSION['mix_barcodes']);
    exit();
}