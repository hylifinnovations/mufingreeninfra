<?php
/**
 * Mufin Green Infra — website form handler (enquiries + career applications)
 * Runs on your own hosting (PHP 7.4+). No third-party service.
 *
 * SETUP (one time):
 *  1. Upload this file to the website root (same folder as index.html).
 *  2. In cPanel > Email Accounts, make sure info@mufingreeninfra.com exists
 *     (the FROM address below must be a mailbox on your own domain, or mail may go to spam).
 *  3. Test by submitting the Contact form on the live site.
 */

// ---------------- configuration ----------------
const TO_EMAIL       = 'info@mufingreeninfra.com';           // where enquiries arrive
const FROM_EMAIL     = 'info@mufingreeninfra.com';           // must be on your domain
const FROM_NAME      = 'Mufin Green Infra Website';
const ALLOWED_HOSTS  = ['mufingreeninfra.com', 'localhost', '127.0.0.1']; // blocks posts from other sites
const MAX_CV_BYTES   = 5 * 1024 * 1024;                      // 5 MB
const RATE_LIMIT_SEC = 30;                                   // one submission per IP per 30 s

// Zoho Mail SMTP (info@ is hosted on Zoho). Recommended, so mail is not marked as spam.
// Create an App Password in Zoho: Zoho Mail > Settings > Security > App Passwords.
const SMTP_ENABLED   = true;
const SMTP_HOST      = 'smtp.zoho.in';        // India data centre. Use smtp.zoho.com if your Zoho login is zoho.com
const SMTP_PORT      = 465;                   // 465 = SSL, 587 = TLS
const SMTP_SECURE    = 'ssl';                 // 'ssl' (465) or 'tls' (587)
const SMTP_USER      = 'info@mufingreeninfra.com';
const SMTP_PASS      = '155js3R6mNrS';               // Zoho app password: "WebsiteAppPassword"
// If SMTP fails (e.g. hosting blocks the port), the script falls back to PHP mail().
// ------------------------------------------------

header('Content-Type: application/json; charset=utf-8');
header('X-Content-Type-Options: nosniff');

function respond(int $code, bool $ok, string $msg): void {
    http_response_code($code);
    echo json_encode(['ok' => $ok, 'message' => $msg]);
    exit;
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') respond(405, false, 'Method not allowed.');

// Same-site check (Origin or Referer must be our domain)
$origin = $_SERVER['HTTP_ORIGIN'] ?? ($_SERVER['HTTP_REFERER'] ?? '');
if ($origin !== '') {
    $host = strtolower(parse_url($origin, PHP_URL_HOST) ?? '');
    $okHost = false;
    foreach (ALLOWED_HOSTS as $h) { if ($host === $h || substr($host, -strlen('.' . $h)) === '.' . $h) { $okHost = true; break; } }
    if (!$okHost) respond(403, false, 'Forbidden.');
}

// Honeypot: real users never fill the hidden "website" field
if (!empty($_POST['website'])) respond(200, true, 'Thank you.');

// Simple per-IP rate limit using the temp folder
$ip   = $_SERVER['REMOTE_ADDR'] ?? 'unknown';
$lock = sys_get_temp_dir() . '/mgi_form_' . md5($ip);
if (file_exists($lock) && (time() - filemtime($lock)) < RATE_LIMIT_SEC) {
    respond(429, false, 'Please wait a few seconds before submitting again.');
}
@touch($lock);

// Clean helpers
function field(string $key, int $max = 500): string {
    $v = trim((string)($_POST[$key] ?? ''));
    $v = str_replace(["\r", "\0"], '', $v);
    return mb_substr($v, 0, $max);
}
function oneLine(string $v): string { return preg_replace('/[\r\n]+/', ' ', $v); } // header-injection safe

$ft = field('form_type', 20);
$type  = in_array($ft, ['career', 'profile'], true) ? $ft : 'enquiry';
$resource = (isset($_POST['resource']) && $_POST['resource'] === 'guide') ? 'guide' : 'profile';
$resUrl = $resource === 'guide' ? 'https://www.mufingreeninfra.com/assets/docs/mufin-depot-electrification-guide.pdf' : 'https://www.mufingreeninfra.com/assets/docs/mufin-green-infra-company-profile.pdf';
$name  = oneLine(field('name', 120));
$email = oneLine(field('email', 160));
$phone = oneLine(field('phone', 30));

if ($name === '' || $phone === '' || !filter_var($email, FILTER_VALIDATE_EMAIL)) {
    respond(422, false, 'Please enter your name, a valid email and phone number.');
}
if (!preg_match('/^[0-9+\-\s()]{7,20}$/', $phone)) respond(422, false, 'Please enter a valid phone number.');

// Build the message
if ($type === 'career') {
    $subject = 'Career application: ' . $name . ' — ' . oneLine(field('team', 80));
    $rows = [
        'Name' => $name, 'Email' => $email, 'Phone' => $phone,
        'Team of interest' => field('team', 80), 'Experience' => field('exp', 40),
        'Current location' => field('location', 120), 'About' => field('msg', 3000),
    ];
} elseif ($type === 'profile') {
    $resTitle = $resource === 'guide' ? 'Depot electrification guide' : 'Company profile';
    $subject = $resTitle . ' downloaded: ' . $name . ' — ' . oneLine(field('company', 160));
    $rows = [
        'Name' => $name, 'Company' => field('company', 160), 'Designation' => field('designation', 120),
        'Email' => $email, 'Phone' => $phone, 'Note' => 'Downloaded the ' . strtolower($resTitle) . ' from the website.',
    ];
} else {
    $subject = 'Website enquiry: ' . oneLine(field('interest', 80)) . ' — ' . $name;
    $rows = [
        'Name' => $name, 'Company' => field('company', 160), 'Email' => $email, 'Phone' => $phone,
        'Interested in' => field('interest', 80),
        'Vehicles' => field('vehicles', 10), 'Location' => field('location', 160),
        'HT connection' => field('ht', 40), 'Scheme' => field('scheme', 60),
        'Timeline' => (field('timeline', 40) !== '' ? field('timeline', 40) : field('when', 40)),
        'Best time to call' => field('calltime', 40),
        'Project details' => field('msg', 3000),
    ];
}
$rows['Submitted'] = date('d M Y, h:i A') . ' IST';
$rows['IP address'] = $ip;

$text = '';
$html = '<table cellpadding="8" style="border-collapse:collapse;font-family:Arial,sans-serif;font-size:14px">';
foreach ($rows as $k => $v) {
    if ($v === '') continue;
    $text .= "$k: $v\n";
    $html .= '<tr><td style="border:1px solid #ddd;background:#f3f7f5;font-weight:bold;vertical-align:top">' .
             htmlspecialchars($k) . '</td><td style="border:1px solid #ddd">' . nl2br(htmlspecialchars($v)) . '</td></tr>';
}
$html .= '</table>';

// Optional CV attachment (careers)
$attach = null;
if ($type === 'career' && !empty($_FILES['cv']['name']) && $_FILES['cv']['error'] === UPLOAD_ERR_OK) {
    if ($_FILES['cv']['size'] > MAX_CV_BYTES) respond(422, false, 'CV must be under 5 MB.');
    $ext = strtolower(pathinfo($_FILES['cv']['name'], PATHINFO_EXTENSION));
    $okTypes = ['pdf' => 'application/pdf', 'doc' => 'application/msword',
                'docx' => 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];
    if (!isset($okTypes[$ext])) respond(422, false, 'CV must be a PDF or Word file.');
    $attach = [
        'name' => preg_replace('/[^A-Za-z0-9._-]/', '_', $name) . '_CV.' . $ext,
        'type' => $okTypes[$ext],
        'data' => chunk_split(base64_encode(file_get_contents($_FILES['cv']['tmp_name']))),
    ];
}

/** Minimal SMTP client (no libraries). Returns true on success. */
function smtp_send(string $to, string $subject, string $body, string $headers): bool {
    if (!SMTP_ENABLED || SMTP_PASS === 'PASTE_ZOHO_APP_PASSWORD_HERE') return false;
    $remote = (SMTP_SECURE === 'ssl' ? 'ssl://' : 'tcp://') . SMTP_HOST . ':' . SMTP_PORT;
    $fp = @stream_socket_client($remote, $errno, $errstr, 15);
    if (!$fp) return false;
    stream_set_timeout($fp, 15);
    $read = function () use ($fp) { $data = ''; while (($line = fgets($fp, 515)) !== false) { $data .= $line; if (isset($line[3]) && $line[3] === ' ') break; } return $data; };
    $cmd  = function (string $c, array $ok) use ($fp, $read) { fwrite($fp, $c . "\r\n"); $r = $read(); return in_array((int)substr($r, 0, 3), $ok, true); };
    $host = $_SERVER['SERVER_NAME'] ?? 'mufingreeninfra.com';
    if ((int)substr($read(), 0, 3) !== 220) { fclose($fp); return false; }
    if (!$cmd("EHLO $host", [250])) { fclose($fp); return false; }
    if (SMTP_SECURE === 'tls') {
        if (!$cmd('STARTTLS', [220]) || !stream_socket_enable_crypto($fp, true, STREAM_CRYPTO_METHOD_TLS_CLIENT)) { fclose($fp); return false; }
        if (!$cmd("EHLO $host", [250])) { fclose($fp); return false; }
    }
    $ok = $cmd('AUTH LOGIN', [334]) && $cmd(base64_encode(SMTP_USER), [334]) && $cmd(base64_encode(SMTP_PASS), [235])
       && $cmd('MAIL FROM:<' . FROM_EMAIL . '>', [250]) && $cmd('RCPT TO:<' . $to . '>', [250, 251]) && $cmd('DATA', [354]);
    if ($ok) {
        $msg = 'To: ' . $to . "\r\nSubject: " . $subject . "\r\nDate: " . date('r') . "\r\n" . $headers . "\r\n" . $body;
        $msg = preg_replace('/^\./m', '..', str_replace(["\r\n", "\n"], ["\n", "\r\n"], $msg)); // dot-stuffing
        $ok = $cmd($msg . "\r\n.", [250]);
    }
    $cmd('QUIT', [221]); fclose($fp);
    return $ok;
}
function send_mail(string $to, string $subject, string $body, string $headers): bool {
    return smtp_send($to, $subject, $body, $headers) || @mail($to, $subject, $body, rtrim($headers), '-f' . FROM_EMAIL);
}

// MIME email
$b1 = 'b1_' . md5(uniqid('', true));
$b2 = 'b2_' . md5(uniqid('', true));
$headers  = 'From: ' . FROM_NAME . ' <' . FROM_EMAIL . ">\r\n";
$headers .= 'Reply-To: ' . $name . ' <' . $email . ">\r\n";
$headers .= "MIME-Version: 1.0\r\n";
$headers .= "Content-Type: multipart/mixed; boundary=\"$b1\"\r\n";

$body  = "--$b1\r\nContent-Type: multipart/alternative; boundary=\"$b2\"\r\n\r\n";
$body .= "--$b2\r\nContent-Type: text/plain; charset=UTF-8\r\nContent-Transfer-Encoding: base64\r\n\r\n" . chunk_split(base64_encode($text)) . "\r\n";
$body .= "--$b2\r\nContent-Type: text/html; charset=UTF-8\r\nContent-Transfer-Encoding: base64\r\n\r\n" . chunk_split(base64_encode($html)) . "\r\n";
$body .= "--$b2--\r\n";
if ($attach) {
    $body .= "--$b1\r\nContent-Type: {$attach['type']}; name=\"{$attach['name']}\"\r\n";
    $body .= "Content-Transfer-Encoding: base64\r\nContent-Disposition: attachment; filename=\"{$attach['name']}\"\r\n\r\n";
    $body .= $attach['data'] . "\r\n";
}
$body .= "--$b1--";

$sent = send_mail(TO_EMAIL, '=?UTF-8?B?' . base64_encode($subject) . '?=', $body, $headers);

if (!$sent) respond(500, false, 'Sorry, we could not send your message. Please email info@mufingreeninfra.com or call +91 87962 44633.');

// Auto-reply to the visitor (plain, short)
$what   = $type === 'career' ? 'application' : ($type === 'profile' ? 'interest in Mufin Green Infra' : 'enquiry');
$reply  = $type === 'profile'
    ? "Dear $name,\n\nThank you for your interest in Mufin Green Infra. You can download your copy of our " . ($resource === 'guide' ? 'depot electrification guide' : 'company profile') . " any time here:\n$resUrl\n\nOur team will be happy to discuss your EV charging infrastructure requirements.\n\n"
    : "Dear $name,\n\nThank you for contacting Mufin Green Infra. We have received your $what and our team will get back to you shortly.\n\n";
$reply .= "Regards,\nMufin Green Infra Limited\n+91 87962 44633 | www.mufingreeninfra.com\n";
send_mail($email, '=?UTF-8?B?' . base64_encode($type === 'profile' ? ($resource === 'guide' ? 'Your copy of the Mufin Green Infra depot electrification guide' : 'Your copy of the Mufin Green Infra company profile') : 'We have received your ' . ($type === 'career' ? 'application' : 'enquiry') . ' — Mufin Green Infra') . '?=',
      chunk_split(base64_encode($reply)), 'From: ' . FROM_NAME . ' <' . FROM_EMAIL . ">\r\nMIME-Version: 1.0\r\nContent-Type: text/plain; charset=UTF-8\r\nContent-Transfer-Encoding: base64\r\n");

respond(200, true, $type === 'profile' ? 'Thank you! Your download is starting.' : 'Thank you! Your ' . ($type === 'career' ? 'application' : 'enquiry') . ' has been sent. Our team will contact you soon.');
