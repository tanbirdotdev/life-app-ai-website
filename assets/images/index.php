<?php
if (!isset($_SERVER['HTTP_REFERER'])){
    
				echo'<script>';
				//echo 'alert("Sign In First");';
				echo 'window.location.href="http://life-app.ai/";';
				echo '</script>';
    
}
?>