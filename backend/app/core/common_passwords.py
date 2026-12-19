"""A small local list of very common passwords rejected at sign-up.

Compared case-insensitively. This is a baseline, not an exhaustive breach list.
"""

COMMON_PASSWORDS: frozenset[str] = frozenset(
    p.lower()
    for p in """
password1 password12 password123 password1234 password12345 password123456
passw0rd123 p@ssword123 p@ssw0rd123 qwerty1234 qwerty12345 qwerty123456 qwertyuiop1
1qaz2wsx3e 1q2w3e4r5t 1q2w3e4r5t6y 123456789a 1234567890a a123456789 a1234567890
abc1234567 abcd123456 abcde12345 abc123456789 letmein1234 letmein12345 welcome1234
welcome12345 welcome123456 admin12345 admin123456 administrator1 iloveyou123
iloveyou1234 monkey1234 dragon1234 master1234 sunshine123 football123 baseball123
princess123 trustno1234 changeme123 changeme1234 default1234 test123456 test1234567
testing1234 letmein123 login12345 hello12345 hello123456 football1234 superman123
michael1234 jordan23456 shadow12345 whatever123 computer123 internet123 freedom123
secret12345 zaq12wsx123 qazwsx12345 asdfghjkl1 asdfgh12345 zxcvbnm1234 zxcvbnm123
mypassword1 mypassword12 mypassword123 password0123 password2024 password2025
password2026 welcome2024 welcome2025 welcome2026 summer2024 summer2025 winter2025
""".split()
)
