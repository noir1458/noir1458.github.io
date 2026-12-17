---
eyebrow: Developer Profile
---

<!--
About의 CV 아래에 나오는 개발 취업용 프로필입니다. 인쇄 버튼을 누르면 이 섹션만 A4로 인쇄됩니다.
CV(config/profile.md)와 같은 항목을 개발 직무 기준 순서로 두었고, 내용은 이 파일에서 따로 고칩니다.
config/about/ 아래 파일은 이름 순서대로 About에 붙습니다. 앞의 번호(01-)는 순서용이고,
뒤의 이름(developer)은 섹션 id입니다. eyebrow는 섹션 제목, subtitle은 선택 항목입니다.
프로젝트의 기술 스택은 설명 아래에 한 줄을 `백틱`으로 감싸서 적으면 강조색으로 나옵니다.
-->

## Technical Skills

- **Languages:** Python, C++, TypeScript, Dart
- **Tools & Platforms:** Linux, Docker, AWS, PostgreSQL

## Projects

### [SnapSpot](https://github.com/CAU-2026-2-capstone-5-team-8/snapspot) *Oct 2026 - Dec 2026*

Capstone Design, Chung-Ang University. Android app that reminds you of saved places and gift coupons when you walk near them.

`Kotlin, Jetpack Compose, Geofencing API, Foreground Service, Kakao Local API`

- Role: Team Leader, Android Developer (walking alerts, route planning, QR sharing).
- Found in field walks that geofence alerts arrived 80 seconds to 10 minutes late. Changed the design so that geofences only wake the app and a foreground service checks the location every 5 seconds.
- After the change, all 7 alerts in a 1.1 km test walk fired 193-199 m before the shop. Two bus rides entered the alert radius 13 times without a false alert.
- Added place and route sharing by QR code with no server or login, and a web page that opens the route from an ordinary camera.

### [Non-PQC Detection Tool](https://github.com/BOB14th-project/DynamicAnalysis) *Sep 2025 - Dec 2025*

Best of the Best (BoB) 14th, Security Product Development Track. Scanner that finds quantum-vulnerable cryptography in software.

`C++, CMake, LD_PRELOAD, Microsoft Detours, OpenSSL`

- Role: Project Manager of a five-person team, Dynamic Analysis Developer.
- Built a library that hooks cryptographic calls while a program runs and records the algorithm and key length, which static analysis often cannot tell for symmetric ciphers.
- Wrote the Linux hooks with LD_PRELOAD (OpenSSL, libsodium, PyCryptodome, and the kernel's AF_ALG sockets) and the Windows OpenSSL hooks with Detours DLL injection.
- Coordinated project planning, task allocation, and integration across the static, dynamic, and LLM analysis modules.
- Led to two CISC-W '25 posters and the KISIA Excellence Award.

### [ext4 Directory Name Lookup](https://github.com/noir1458/lsa-2026-team8-ext4-name-compare) *Nov 2026 - Dec 2026*

Linux System Application Design team project, Chung-Ang University. Kernel patch and measurement.

`C, Linux 5.4 and 6.18, ftrace, Python`

- Added one condition to the ext4 lookup path that compares the last 8 bytes of equal-length file names first.
- Name lookup took 20-28% less time in directories whose names share a prefix, and `ls -l` ran 5-6% faster (Linux 5.4, four boots per kernel).
- Measured the cost as well: looking up missing names was 5% slower when every name ends the same way.

### [SafePlate](https://github.com/GDGoC-CAU-Team-9) *Jan 2026 - Apr 2026*

GDGoC Chung-Ang University team project. App that reads a menu photo and points out ingredients a person or group avoids.

`Flutter, Dart, Riverpod, Spring Boot, Spring Security, MySQL, Next.js`

- Built the Flutter app: sign-up and auto-login, avoided ingredients, teams, menu photo analysis, and history, in six languages.
- On the Spring Boot server, implemented JWT login, the avoided-ingredient API, and daily analysis limits.
- Built the landing page with Next.js.

## Training & Activities

- **Best of the Best (BoB) 14th** (Jul 2025 - Feb 2026): Security Product Development Track. Completion certificate: KISA.
- **GDG on Campus, CAU** (Aug 2025 - Aug 2026): studies, one presentation, one team project.
- **CHAOS Algorithm Club** (Mar - Dec 2024): algorithm study and two programming competitions.
- **ROK Army, Sergeant** (Nov 2020 - May 2022): tactical C4I and wire communications operation/maintenance.

## Awards & Honors

### Excellence Award, 3rd Information Security Policy Proposal Competition *Nov 2025*

Korea Information Security Industry Association (KISIA)

- Topic: Non-Post-Quantum Cryptography Detection Tool.

## Certifications

- **ADsP** (데이터분석 준전문가), Aug 2026
- **AWS Certified Cloud Practitioner** (CLF-C02), Aug 2026 (valid through Aug 2029)
- **SQLD** (SQL 개발자), Mar 2026
- **Engineer Information Processing** (정보처리기사), Dec 2025
- **Computer Specialist in Spreadsheet & Database, Level 2** (컴퓨터활용능력 2급), Oct 2022
- **Network Administrator Level 2** (네트워크관리사 2급), Jul 2019 (valid through Jul 2029)

## Test Scores

- JLPT N2: 126/180 ([CEFR B2](https://www.jlpt.jp/e/about/cefr_reference.html)), Aug 2026
- PCCE (Python): 1000/1000, Programmers, Jul 2026
- TOEIC Speaking: IM3 (130), May 2026
- TOPCIT: 635/1000, Level 3, May 2026
- TOEIC: 800, Mar 2026

## Education

### Chung-Ang University *Mar 2024 - Feb 2027 (Expected)*

B.S. in Computer Software Engineering (Transfer Student) · GPA: 4.04/4.5

### Academic Credit Bank System (학점은행제) *Mar 2018 - Aug 2023*

B.S. in Computer Engineering · GPA: 4.13/4.5

## Publications

- [**A Study on the Development of a Non-PQC Detection Tool through Static and Dynamic Analysis.**](https://zinh00.github.io/papers/2025_%ED%95%9C%EA%B5%AD%EC%A0%95%EB%B3%B4%EB%B3%B4%ED%98%B8%ED%95%99%ED%9A%8C_%EB%8F%99%EA%B3%84%ED%95%99%EC%88%A0%EB%8C%80%ED%9A%8C01.pdf)

  Jinho Jung, **Jungmin Seo**, Chanhee Shin, Junsu Ha, Moonjae Hyun, and Kisoon Yoon.

  CISC-W '25, Korea Institute of Information Security and Cryptology, Nov 27, 2025. Poster presentation.
- [**A Study on a Multi-Agent LLM Framework for PQC Transition.**](https://zinh00.github.io/papers/2025_%ED%95%9C%EA%B5%AD%EC%A0%95%EB%B3%B4%EB%B3%B4%ED%98%B8%ED%95%99%ED%9A%8C_%EB%8F%99%EA%B3%84%ED%95%99%EC%88%A0%EB%8C%80%ED%9A%8C02.pdf)

  Junsu Ha, Jinho Jung, **Jungmin Seo**, Chanhee Shin, Moonjae Hyun, and Kisoon Yoon.

  CISC-W '25, Korea Institute of Information Security and Cryptology, Nov 27, 2025. Poster presentation.
