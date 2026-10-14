MUFIN GREEN INFRA WEBSITE - LAUNCH CHECKLIST
=============================================
Hosting: GoDaddy (account managed by Mufin Green Finance)
Email:   info@mufingreeninfra.com on Zoho Mail

STEP 1 - GET ACCESS
  Ask Mufin Green Finance for GoDaddy cPanel access (or ask them to upload the files).

STEP 2 - CREATE A ZOHO APP PASSWORD (so website forms can send mail)
  a) Log in to Zoho Mail as info@mufingreeninfra.com
  b) Go to: My Account (accounts.zoho.in) > Security > App Passwords > Generate New Password
     Name it "Website forms". Copy the password shown.
  c) DONE - app password "WebsiteAppPassword" is already in send-enquiry.php.
     (If you regenerate it in Zoho, paste the new one here:)
        const SMTP_PASS = 'PASTE_ZOHO_APP_PASSWORD_HERE';
  d) If your Zoho login page is zoho.com (not zoho.in), change SMTP_HOST to 'smtp.zoho.com'.

STEP 3 - UPLOAD
  Upload EVERYTHING in this folder to GoDaddy's public_html,
  including the hidden file ".htaccess" (enable "show hidden files" in File Manager).

STEP 4 - TEST THE FORMS
  a) Contact page: submit a test enquiry -> it should arrive in the info@ inbox on Zoho.
  b) Careers page: submit with a small PDF -> the CV should arrive as an attachment.
  c) You (as the visitor) should receive the automatic "we received your enquiry" email.

  If nothing arrives:
   - GoDaddy sometimes blocks outgoing SMTP. Try port 587 instead:
        SMTP_PORT = 587;  SMTP_SECURE = 'tls';
   - If still blocked, the script automatically falls back to GoDaddy's own mail.
     Then add GoDaddy to your SPF record so it is not marked spam (Step 5).

STEP 5 - DNS CHECK (in GoDaddy DNS, by whoever manages the domain)
  The SPF record for mufingreeninfra.com should include Zoho:
     v=spf1 include:zoho.in ~all
  (only if using the GoDaddy mail fallback, also add: include:secureserver.net)
  Zoho's DKIM record should also be set (Zoho Mail Admin > Domains > Email Authentication).

STEP 6 - SPEED CHECK
  Test at https://pagespeed.web.dev after upload.

FORM SETTINGS (top of send-enquiry.php)
  TO_EMAIL  - where enquiries arrive (info@mufingreeninfra.com)
  Spam protection: hidden honeypot field, same-site check, 30-second rate limit.
  CV upload: PDF/DOC/DOCX, max 5 MB.

------------------------------------------------------------
UPDATE — 6 October 2026: new pages and features
------------------------------------------------------------
New pages: e-bus-depots.html, e-truck-charging.html, government-stu.html,
faq.html, resources.html (all already in sitemap.xml).

New downloads: assets/docs/mufin-depot-electrification-guide.pdf
(gated on resources.html; the form sends a "Depot electrification guide
downloaded" email to info@ and an auto-reply with the link).

New script: assets/js/experience.js (depot explorer + scroll story; only
loaded on the Home and What We Do pages). Upload it with the rest.

Upload ALL files again (HTML pages changed because the menu now has
"Solutions", and styles.css / main.js / send-enquiry.php were updated).
