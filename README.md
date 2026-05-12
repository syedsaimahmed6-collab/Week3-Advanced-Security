# Week3-Advanced-Security
Week 3 - Penetration testing, logging, HTTPS, final report
# Week 3 – Advanced Security and Final Reporting

**Intern:** Syed Saim Ahmed
**ID:** DHC-1014

## Overview
Final week covering penetration testing, security logging, HTTPS setup,
and a complete security checklist.

## What Was Done
- Basic penetration testing (Nmap, manual attack simulation)
- All Week 2 fixes verified and passed
- Security logging added using winston
- HTTPS configured on port 8443
- Final security checklist created

## Penetration Test Results
| Attack           | Result |
|------------------|--------|
| SQL Injection    | PASSED |
| XSS              | PASSED |
| No JWT access    | PASSED |
| Fake JWT token   | PASSED |
| Clickjacking     | PASSED |

## Security Checklist
- [x] Input validation
- [x] Password hashing (bcrypt)
- [x] JWT authentication
- [x] Helmet.js headers
- [x] HTTPS configured
- [x] Logging enabled
- [x] SQL injection protected
- [x] XSS protected

## Files
- index.js — final version with all fixes
- middleware/authenticateToken.js
- security.log — sample log output
- Task03_Week3_SyedSaimAhmed_DHC1014.docx — full report

## Related Repositories
- Week 1: https://github.com/syedsaimahmed6-collab/Week1-Security-Assessment?authuser=0
- Week 2: https://github.com/syedsaimahmed6-collab/Week2-Security-Implementation?authuser=0
