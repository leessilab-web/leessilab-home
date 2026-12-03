# 이씨연구실 홈페이지 — www.leessilab.com

정적 사이트(HTML/CSS). 기획은 [PLAN.md](PLAN.md).

## 고치는 법

- 문구·프로젝트·연락처: `tools/build.mjs` 위쪽의 `INFO`, `PROJECTS`를 고친 뒤
  ```
  node tools/build.mjs
  ```
- 디자인: `assets/site.css`
- 미리보기: `node tools/serve.mjs` → http://localhost:4173

새 프로젝트 추가 = `PROJECTS`에 항목 하나 추가 → 빌드. 목록·상세 페이지·사이트맵이 함께 생깁니다.

## 배포 (GitHub Pages + www.leessilab.com)

1. GitHub `leessilab-web` 조직에 공개 저장소 `leessilab-home` 생성 → 이 폴더를 push
2. 저장소 Settings → Pages → Source: `Deploy from a branch`, Branch: `main` / `(root)`
3. Custom domain: `www.leessilab.com` (저장소의 `CNAME` 파일과 같음)
4. 도메인 업체(가비아·후이즈·Cloudflare 등) DNS 설정

   | 타입 | 호스트 | 값 |
   |---|---|---|
   | CNAME | www | leessilab-web.github.io |
   | A | @ | 185.199.108.153 |
   | A | @ | 185.199.109.153 |
   | A | @ | 185.199.110.153 |
   | A | @ | 185.199.111.153 |

5. DNS 반영(보통 10분~몇 시간) 후 Pages 설정에서 **Enforce HTTPS** 체크
6. `leessilab.com`(www 없이)으로 들어와도 자동으로 `www.leessilab.com`으로 이동합니다.
