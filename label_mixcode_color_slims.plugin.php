<?php
/**
 * Plugin Name: Label Mixcode Color Slims
 * Plugin URI: https://github.com/mansapalib/slims-label-mixcode-color
 * Description: Plugin pencetakan label nomor panggil berwarna DDC dengan Barcode 1D / QR Code 2D, identitas nama & sub-nama perpustakaan, serta studio kalibrasi untuk SLiMS 9
 * Version: 2.0.0
 * Author: Drajat Hasan, MANSAPA Iqra' Labs
 * Author URI: https://github.com/mansapalib/slims-label-mixcode-color
 */

defined('INDEX_AUTH') OR die('Direct access not allowed!');

// get plugin instance
$plugin = \SLiMS\Plugins::getInstance();

// registering menus
$plugin->registerMenu('bibliography', 'Label Mixcode Color', __DIR__ . '/index.php');
