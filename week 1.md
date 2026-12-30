# 개인 포트폴리오 웹사이트

순수 HTML, CSS, JavaScript로 만든 반응형 포트폴리오입니다.

## 배포 URL
([https://hongsk0219-commits.github.io/codyssey/week1](https://hongsk0219-commits.github.io/codyssey/)/)
## 사용 기술
HTML5(시맨틱 마크업), CSS3(변수, Flexbox, Grid, 미디어 쿼리), JavaScript(ES6+), GitHub REST API, GitHub Pages

## 폴더 구조
```
├── index.html
├── css/style.css
├── js/config.js      # 이름, GitHub 아이디, Formspree 주소
├── js/main.js        # 동작 로직
└── images/
```

## 실행 방법
1. VS Code에서 폴더를 열고 Live Server 확장을 설치합니다.
2. `js/config.js`의 `githubUsername`을 입력합니다.
3. `index.html` 우클릭 → Open with Live Server

## 주요 기능
- 모바일 퍼스트 반응형 (768px, 1024px)
- 햄버거 메뉴, 부드러운 스크롤, 다크 모드(localStorage 저장)
- 문의 폼 유효성 검사
- GitHub 저장소 목록 표시 (로딩 / 성공 / 에러 / 빈 상태)
- 보너스: 언어별 필터, 타이핑 효과, 시스템 다크 모드 감지, Formspree 전송(주소 설정 시)

## 기준값
| 항목 | 값 |
|---|---|
| 맨 위로 버튼 표시 | 스크롤 300px 이상 |
| 네비게이션 배경 변경 | 스크롤 60px 이상 |
| Intersection Observer threshold | 0.2 |

## 스크린샷
| 데스크톱 | 다크 모드 |
|---|---|
| ![데스크톱 화면](<img width="1468" height="712" alt="image" src="https://github.com/user-attachments/assets/c2746377-a623-46ad-8bfd-3ec3e92b7db0" />
) | ![다크 모드 화면](<img width="1402" height="751" alt="image" src="https://github.com/user-attachments/assets/2b55e1b1-0b8d-4987-8a0d-b0abd6eec18a" />
) |



## 학습 정리

### 1. 시맨틱 태그와 구조 설계
시맨틱 태그는 영역의 의미를 브라우저, 검색 엔진, 스크린 리더에 알려 주고 코드를 읽기 쉽게 합니다.
상단 메뉴는 `header`/`nav`, 핵심 내용은 `main`, 주제별 구역은 `section`, 그 자체로 독립된 내용(자기소개, 저장소 카드)은 `article`, 저작권과 링크는 `footer`로 나눴습니다.

### 2. Flexbox와 Grid
Flexbox는 한 방향(가로 또는 세로) 정렬에, Grid는 행과 열을 함께 다루는 배치에 적합합니다.
로고와 메뉴를 한 줄에 놓는 네비게이션은 Flexbox, 카드 여러 장을 화면 너비에 맞춰 배열하는 Projects는 Grid(`auto-fit`, `minmax`)를 사용했습니다.

### 3. DOM 선택과 이벤트 연결
`querySelector`로 요소를 찾고, `addEventListener(이벤트 이름, 실행할 함수)`로 연결합니다. 예를 들어 `.theme-toggle` 버튼을 찾아 `click` 이벤트에 테마 전환 함수를 연결했습니다.

### 4. ES6+ 문법
- 화살표 함수: 콜백을 짧게 작성합니다.
- 구조분해 할당: `({ name, language }) => ...`처럼 필요한 값만 꺼냅니다.
- `map`: 저장소 데이터를 카드 HTML로 바꿉니다.
- `filter`: 선택한 언어의 저장소만 남깁니다.
- `forEach`: 여러 요소에 같은 작업(이벤트 연결 등)을 합니다.

### 5. 비동기 처리
`fetch`는 응답을 나중에 돌려주므로 `await`로 기다립니다. 요청 전에 상태를 `loading`으로 바꾸고, 결과에 따라 `success`, `empty`, `error`로 바꾼 뒤 `renderProjects()`가 화면을 다시 그립니다.
`fetch`는 403 같은 HTTP 오류를 예외로 던지지 않아서 `response.status`와 `response.ok`를 직접 확인합니다.

### 6. 이벤트 → 상태 → 화면
| 이벤트 | 상태 | 화면 |
|---|---|---|
| 테마 버튼 클릭 | `state.theme` | 전체 색상 변경 |
| API 요청과 응답 | `state.status` | 스피너, 카드, 에러, 빈 메시지 |
| 폼 입력·제출 | `state.errors` | 입력창 아래 에러 표시 |
| 필터 클릭 | `state.filter` | 카드 목록 변경 |

React의 "상태가 바뀌면 다시 렌더링"과 같은 흐름을 직접 구현한 것입니다.




