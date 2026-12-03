import { adSlot } from './ads';
import { loginInfo, PROVIDER_NAME } from '../net/api';
import { loginButtons } from './login';
// 사이트 페이지: 공지·패치노트, 게임 소개, 게임 가이드, 개인정보처리방침, 이용약관, 설정 + 공통 푸터
const back = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 6l-6 6 6 6"/></svg>';
export const CONTACT_URL = 'https://github.com/Kkkdddww/star/issues';
export const SITE_NAME = '말뚝';

export type SitePage = 'notice' | 'about' | 'guide' | 'privacy' | 'terms' | 'settings';
export const SITE_PAGES: SitePage[] = ['notice', 'about', 'guide', 'privacy', 'terms', 'settings'];

// ── 공지·패치노트 (위가 최신) ──
export const NOTICES: { id: string; date: string; title: string; items: string[] }[] = [
  { id: '3.6', date: '2026.12.03', title: '이어지는 이야기', items: ['결재가 <b>이야기로 이어져요</b>. 몇 년 전에 내린 결정이 다시 돌아와요. 결재 위에 "2034년 \'상관의 무리한 지시\' / \'밤새 해낸다\'를 골랐어요"처럼 그때 일이 보여요', '<b>내 사람들</b>: 부하 · 상관 · 교관 · 후배 · 동기 · 선배와 관계가 쌓여요. 든든한 사람이 있으면 보직 희망이 조금 유리해요. 홈의 "내 사람들"에서 볼 수 있어요', '<b>평판</b>: 비슷한 선택을 계속하면 원칙주의자 · 해결사 · 승부사 · 요령꾼 같은 평판이 붙고, 평판에 맞는 일이 찾아와요', '전역 화면에 <b>N년의 이야기</b>와 <b>함께한 사람들</b>이 남아요', '오늘의 기수 · 대항전은 사람 이름까지 모두 같은 출발선이에요'] },
  { id: '3.5.2', date: '2026.12.03', title: '로비에 인사과 소식 창', items: ['로비에 들어오면 그동안 바뀐 것을 카드로 한 번 보여 줘요. 오른쪽 위 종 아이콘을 누르면 언제든 다시 볼 수 있어요', '사격 화면 아래에 흰 줄이 보이던 문제를 고쳤어요', '정상으로 쐈는데 "기록이 이상해서 저장하지 않았어요"가 뜨던 문제를 고쳤어요 (표적이 내려가는 순간 맞힌 탄, 미리 겨눠 빠르게 맞힌 탄, 20발을 빨리 다 쏜 판). 사격장 순위를 누르면 인사기록카드가 열리고 호봉도 보여요', '흐린 글씨를 조금 진하게 바꿔 읽기 쉽게 했어요. 진급 발표는 화면을 누르면 바로 볼 수 있어요'] },
  { id: '3.5.1', date: '2026.12.03', title: '진급 난이도를 되돌렸어요', items: ['v3.4 이후 별 달기가 너무 어려워졌다는 의견이 많았어요. 실제 기록을 보니 준장 이상이 15% → 10%, 중장 이상이 1.5% → 0.3%로 줄어 있었어요. 다시 <b>준장 이상 약 15% · 중장 이상 약 1% · 대장 약 0.5%</b>가 되도록 맞췄어요', '다른 기수 경쟁자 점수가 너무 넓게 퍼져서 커트라인이 90점대로 튀던 문제를 줄였어요', '<b>대대장 정원 버그</b>: 병과 대대장 자리는 정원을 같이 쓰는데 화면은 내 병과 지원자만 보여 줬어요. 이제 실제로 경쟁한 인원과 정원을 보여 줘요', '중령 4년차까지 대대장급 보직을 못 했으면 인사과가 <b>우선 배정</b>해요. 대대장을 못 해서 대령 심사를 아예 못 받던 일이 없어져요', '진급 명단에 <b>후배 기수</b>가 같이 선발되던 표시를 고쳤어요. 같은 기수나 재도전하는 선배만 나와요'] },
  { id: '3.5', date: '2026.12.02', title: '사격장이 열렸어요', items: ['로비 맨 위에서 <b>커리어 · 사격장</b>을 바꿀 수 있어요. 사격장에서는 영점을 잡고 표적 20개를 쏘는 측정사격을 해요', '<b>오늘의 사격</b>: 하루 3번, 모두 같은 영점 오차 · 같은 표적 순서. 그날 최고 기록으로 순위가 매겨져요', '<b>일반 사격</b>은 횟수 제한 없이, <b>연속사격</b>은 빗나가면 끝나고 매주 순위가 바뀌어요', '<b>특등사수 시험</b>(3호봉부터, 하루 3번): 20발 중 18발 · 평균 4초 이내면 합격, 약장 도감에 명사수 휘장', '사격 경험치도 말뚝 <b>호봉</b>에 쌓여요 (일반 · 연속사격은 하루 5판까지)', '조작: 화면을 끌어서 조준하고, 발사 버튼을 누르고 있으면 숨을 참아요. 떼면 발사', '<b>호봉 순위</b>가 생겼어요. 로비의 내 호봉 숫자를 누르면 커리어 · 사격장 경험치 순 상위 100명과 내 순위가 나와요'] },
  { id: '3.4.2', date: '2026.11.16', title: '보직마다 다른 사건', items: ['보직 전용 사건 83개가 생겼어요. 소대장 · 중대장 · 포대장 · 부관 · 정훈장교 · 교관 · 파견 장교 · 대대장 · 감찰참모 · 정책부서 · 연대장 · 참모장 · 사단장 · 총장까지, 그 자리에서만 겪는 일이 결재로 올라와요', '결재함은 지금 보직의 사건을 먼저 올려요. 어느 자리에서나 나오던 일반 사건은 한 해 1건까지만 나와요', '결재 화면 위에 "보직 사건 · 포대장"처럼 어디서 생긴 일인지 보여요', '사건 글에 지금 보직 이름과 부대 종류가 들어가요', '진급 직후 인사기록의 "지금 심사를 받는다면"에서 평정이 50으로 보이던 문제를 고쳤어요. 평정이 아직 없으면 "아직 없음"으로, 쌓인 뒤엔 몇 년치 평균인지와 첫 심사 연차가 보여요'] },
  { id: '3.4.1', date: '2026.11.16', title: '진급 심사가 더 긴장감 있어졌어요', items: ['올해 업무에 <b>진급 경쟁 현황</b>이 보여요. 지금 기록으로 계산한 예상 순위 · 선발선 · 안정권/경합/위험을 눌러서 볼 수 있어요', '선발선과 거의 붙어 있으면 7월 결재가 <b>심사 직전, 마지막 승부</b>로 바뀌어요. 큰 과제 · 흠 없는 마무리 · 추천서 부탁 중에 골라요', '<b>지휘관 추천</b>: 지금 임기에서 평정 우수 이상을 한 번 받고 나쁜 일이 없으면 진급 점수 +2점이에요', '중령 · 대령 · 소장이 지휘 보직을 1지망하면 인사명령에 <b>지휘관 선발 심사</b> 결과(지원자 · 정원 · 내 순위)가 함께 나와요', '<b>진급 발표</b>가 봉투로 와요. 열면 선발 인원만큼 빈칸이 하나씩 채워지고(마지막 칸은 한 박자 늦게), 다른 기수 선발자도 이름 · 선후배 기수로 나와요', '마지막 심사에서 떨어지면 <b>정년까지 근무</b>(2년 더, 명예 점수 +5)와 <b>명예 전역</b> 중에 골라요', '추천이 생긴 만큼 다른 기수 평균도 조금 올려서 장군 비율은 그대로예요', '보직 이름에서 S1 · S3 · G1~G4 같은 약칭을 뺐어요 (예: 대대 작전과장)', '진급 심사가 있는 해는 진급 발표를 가장 먼저 보여 줘요. 평정 통지서 · 동기 소식 · 약장이 결과를 먼저 알려 주던 문제를 고쳤어요', '희망 병과 9개가 한 화면에 다 보이게 줄였어요'] },
  { id: '3.4.0', date: '2026.11.16', title: '병과 9개 · 세부 보직 · 부대 종류', items: ['병과가 9개로 늘었어요: 보병 · 포병 · 기갑 · 공병(전투), 정보통신 · 정보 · 군수(기술), 인사 · 재정(행정). 생도 때 희망 병과를 고르고 졸업 석차로 배정돼요', '보직이 31개에서 약 80개로 늘었어요. 보병 소대장 → 중대장 → 대대 작전과장 → 대대장, 포대장 · 전차 중대장 · 통신 대대장처럼 병과마다 진로가 달라요. 직책명은 모두 공개된 일반 명칭이에요', '부대 종류가 생겼어요: 전방 · 후방 · 기계화 · 동원사단, 군단 직할, 군수·지원, 교육기관, 정책부서(육군본부 · 합참 · 국방부), 해외 파병(평화유지 활동). 희망 조사서에서 미리 보여요', '자기 병과와 맞는 보직은 성장 +20%예요. 필수 보직은 병과에 맞는 중대장급 · 대대장급 · 연대·여단장급(또는 정책부서 과장)이에요', '군사교육 과정 이름이 고등군사반 · 합동군사대학 · 안보과정으로 바뀌었어요', '병과별 결재 사건 9개, 칭호 2개(파병 용사 · 교관 출신)가 추가됐어요', '진급 목표 비율을 준장 이상 약 15% · 중장 이상 약 1% · 대장 약 0.5%로 다시 맞췄어요', '진행 중인 판은 지금 계열에 맞는 병과로 이어져요'] },
  { id: '3.3.9', date: '2026.11.16', title: '피드백 반영 수정', items: ['장성은 한 계급에 보직을 하나만 맡아서 보조 경력을 채울 수 없었어요. 이제 장성은 지휘 · 요직 한 곳이면 경력 만점이에요 (보조 보직만이면 75)', '금칙어가 섞인 닉네임은 7일을 기다리지 않고 바로 바꿀 수 있어요', '기수장이 기수 명부에서 동기를 내보낼 수 있어요', '장군이 목표보다 많이 나와서 대령에서 별 다는 심사를 조금 어렵게 했어요. 대신 중장에서 대장 되기는 조금 쉬워졌어요'] },
  { id: '3.3.8', date: '2026.11.15', title: '화면 확대 문제 · 홈 화면 앱 다듬기', items: ['버튼을 빠르게 두 번 누르면 화면이 확대되던 문제를 고쳤어요 (특히 아이폰)', '랭킹 날짜 고르기를 누를 때 화면이 커지던 문제를 고쳤어요', '아이폰 홈 화면 앱에서 아래쪽 버튼이 홈 막대에 가리지 않게 했어요', '홈 화면 앱 오른쪽 위에 새로고침 버튼이 생겼어요. 30분 넘게 안 보다가 다시 열면 알아서 최신 버전으로 새로 불러와요. 진행 중인 판은 그대로예요'] },
  { id: '3.3.7', date: '2026.11.15', title: '닉네임 · 한마디 금칙어 강화', items: ['욕설 · 성적 표현 · 혐오 · 비하 표현, 정치인 이름을 닉네임 · 기수 이름 · 한마디에 쓸 수 없어요. 띄어쓰기나 숫자 · 기호를 섞어도 걸러요', '이미 쓰고 있는 닉네임에 금칙어가 있으면 랭킹에 "익명 장교"로 보이고, 다음 전역 때 새 닉네임을 정하게 돼요', '닉네임에 숫자 + 부대 단위(예: 3대대)를 쓸 수 있게 됐어요'] },
  { id: '3.3.6', date: '2026.11.15', title: '홈 화면에 말뚝 앱을 추가할 수 있어요', items: [
    '말뚝을 휴대폰 홈 화면에 앱처럼 추가할 수 있어요. 아이콘을 누르면 주소창 없이 바로 열려요. 앱스토어 설치가 아니라서 무료이고 저장 공간도 거의 안 써요',
    '<b>안드로이드 (크롬)</b><br>① 크롬으로 malttuk.com에 들어가요<br>② 로비 아래 <b>홈 화면에 말뚝 추가</b>를 누르고 <b>설치</b>를 눌러요<br>③ 그 줄이 안 보이면 오른쪽 위 <b>⋮ 메뉴 → 앱 설치</b>(또는 홈 화면에 추가)를 눌러요',
    '<b>안드로이드 (삼성 인터넷)</b><br>아래쪽 <b>≡ 메뉴 → 현재 페이지 추가 → 홈 화면</b>을 눌러요',
    '<b>아이폰</b><br>① <b>Safari</b>로 malttuk.com에 들어가요. 카카오톡 · 인스타그램 안에서 열었다면 오른쪽 아래 메뉴에서 <b>Safari로 열기</b>를 먼저 눌러요<br>② 아래쪽 가운데 <b>공유 버튼</b>(네모에 위쪽 화살표)을 눌러요<br>③ 목록을 내려서 <b>홈 화면에 추가</b>를 누르고, 오른쪽 위 <b>추가</b>를 눌러요',
    '<b>기록을 이어가려면 로그인이 필요해요</b><br>홈 화면 앱은 브라우저와 저장 공간이 따로일 수 있어요(특히 아이폰). 로그인하지 않으면 앱에서는 처음부터 시작돼요<br>① 지금 쓰던 브라우저에서 <b>설정 → 카카오 또는 구글로 계속하기</b>로 로그인해요<br>② 홈 화면 앱을 열고 <b>같은 계정으로 로그인</b>하면 호봉 · 기수 · 랭킹 기록이 그대로 이어져요<br>진행 중인 판은 기기에 저장돼서 옮겨지지 않아요. 하던 판은 브라우저에서 마무리해 주세요',
  ] },
  { id: '3.3.5', date: '2026.11.14', title: '화면 정리', items: ['복무 화면의 터닝포인트 · 결재함 · 올해 일정을 "올해 업무" 목록 하나로 모았어요. 처리해야 할 일에는 빨간 점이 붙어요', '줄마다 제목과 설명 한 줄만 보여요. 보직 자세한 내용과 터닝포인트 설명은 눌러서 봐요', '희망 조사서 · 인사명령 · 전입 신고의 글을 줄였어요. 부대 설명은 고른 자리만 보여요', '인사기록 탭에 연도별 기록이 한 해 한 줄로 들어왔어요 (약장 탭에서 옮김)', '로비 문구를 줄였어요', '복무 카드에서 이름이 세로로 깨지던 문제를 고쳤어요'] },
  { id: '3.3.4', date: '2026.11.14', title: '진급 심사 개편', items: ['진급 점수에 공적이 들어가요. 최근 4년 동안 받은 표창 1개 +5, 큰 표창 +10, 지휘 보직 무사고 1년 +3, 임기 목표 달성 +6(기본 40, 최대 100). 대위 심사부터 15% 비중이에요', '잠재력 차이를 더 줄였어요. 성장 속도 차이가 작아지고, 잠재력 한계에 가까워져도 성장이 멈추지 않아요. C도 선택을 잘하면 별을 달 수 있어요', '낙천하면 커트라인과 몇 점 차인지, 무엇을 올리면 되는지 알려줘요. 이미 높은 항목은 탓하지 않아요', '장성 심사를 조금 열었어요. 목표는 준장 이상 약 8~10%, 중장 이상 약 1%, 대장 약 0.5%예요'] },
  { id: '3.3', date: '2026.11.14', title: '기수 대항전 · 로그인 · 인사기록카드', items: ['기수 대항전이 11월 16일(월)부터 매주 열려요. 대항전 기수는 계속 가는 팀이고, 이름 · 구호 · 기수 약장(240가지) · 기수 번호가 있어요', '한 사람 한 주 한 판, 그 판이 내가 속한 기수(최대 3곳) 점수에 모두 들어가요. 팀 점수는 상위 10명 평균(10명이 안 되면 빈자리는 300점) + 11번째 동기부터 1명당 +2. 혼자라면 \'아무 기수나 들어가기\'', '1~3위 기수는 표창장을 받고, 기수 약장에 별과 금테가 붙어요. 랭킹에서 닉네임 옆에 대표 기수 약장이 보여요', '구글 · 카카오로 계정을 연결하면 기기를 바꿔도 기록 · 호봉 · 기수가 이어져요. 기수 만들기는 로그인이 필요해요', '랭킹에서 사람을 누르면 인사기록카드가 열려요. 호봉, 소속 기수, 오늘의 기수 최고 순위, 대항전 기록, 약장을 볼 수 있어요', '호봉: 판을 끝낼 때마다 경험치가 쌓여요(자유 플레이는 하루 5판까지). 능력치에는 영향이 없어요', '닉네임은 계정마다 하나로 고정돼요. 바꾸기는 인사기록카드에서 7일에 한 번, 새 이름은 다른 사람과 겹칠 수 없어요', '로비가 바뀌었어요. 매일 · 매주 · 언제나 세 모드를 한눈에 보고, 모드마다 순위를 바로 볼 수 있어요'] },
  { id: '3.2', date: '2026.11.14', title: '공정한 출발선 · 시즌 2', items: ['오늘의 기수 · 우리 기수는 후보 3명 잠재력이 모두 같아요. 난이도는 평일 보통(A), 토요일 쉬움(S), 일요일 어려움(B). 11월 15일 기수부터 적용돼요', '잠재력 차이를 줄였어요. B·C도 선택을 잘하면 대령, 장군까지 갈 수 있어요. 각성도 더 자주 일어나요', '명예의 전당이 시즌 2로 새로 시작해요. 시즌 1 기록은 보관돼 있고, 시즌 전체 순위는 한 사람당 최고 기록 하나만 보여요', '오늘의 기수를 마치면 자유 플레이와 우리 기수로 바로 갈 수 있어요', '내 한마디에 답글이 달리면 로비 한마디 띠에 표시돼요', '운영진으로 보이는 닉네임은 쓸 수 없어요'] },
  { id: '3.1', date: '2026.11.13', title: '우리 기수 · 한마디 · 로비 정리', items: ['우리 기수: 기수를 만들고 링크로 친구를 부르면, 모두 같은 후보·같은 동기·같은 결재함으로 출발해요. 7일 동안 한 사람당 한 판, 최대 30명', '기수 페이지에서 순위, 기수 시상(명예왕·표창왕·말뚝상·행운아 등), 친구와 처음 선택이 갈린 순간을 볼 수 있어요', '개발자한테 한마디: 버그·건의·응원을 남겨 주세요. 개발자가 답글을 달아요', '로비를 정리했어요. 플레이 방식 세 가지를 한곳에 모았고, 아래 버튼은 지금 할 만한 것 하나만 보여줘요', '자유 플레이 랭킹이 "명예의 전당"이 됐어요. 세 모드 모두 계급 → 명예 점수 → 복무 기간 순이에요. 명예 점수가 없는 예전 기록은 같은 계급 안에서 뒤로 가요'] },
  { id: '3.0', date: '2026.11.13', title: '오늘의 기수 · 인사 개편', items: ['오늘의 기수: 하루 한 번, 오늘 입대한 모두가 같은 후보·같은 동기·같은 첫 결재함으로 시작해요. 다시 뽑기 없이 첫 판만 기록돼요', '같은 계급이면 명예 점수(약장·칭호·표창·무사고 등)로 순위를 가려요. 전역하면 남들과 달랐던 선택을 보여줘요', '희망 조사: 자리마다 부대 분위기(훈련 많은·새로 만든·잘나가는·분위기 안 좋은·평가 앞둔)가 달라요. 1지망으로 올 동기 수와 내 순위도 미리 보여줘요', '인사 발표: 봉투를 열면 새 상관(꼼꼼한·성과형·방임형·사람 좋은)이 공개돼요. 상관에 따라 결재 확률과 평정이 달라져요', '임기 목표: 2년 임기 동안 목표를 이루면 평정 가점과 표창', '자유 플레이는 그대로예요'] },
  { id: '2.23', date: '2026.11.13', title: '별의 무게 (밸런스 조정)', items: ['실제 플레이 약 4,800판을 분석해 보니 대령의 73%가 별을 달고, 중장의 76%가 대장이 됐어요. 그래서 장성 심사를 어렵게 바꿨어요', '목표: 준장 이상 약 8%, 중장 약 1%, 대장 약 0.4%', '이미 올라간 랭킹 기록은 그대로 남아요'] },
  { id: '2.20', date: '2026.11.12', title: '새 주소 malttuk.com', items: ['이제 malttuk.com 으로 접속할 수 있어요. 예전 주소로 들어와도 자동으로 넘어와요', '주소가 바뀌어서 이 기기에 저장된 진행 기록·약장 도감은 새로 시작돼요. 랭킹에 올린 기록은 그대로예요'] },
  { id: '2.19', date: '2026.11.12', title: '사이트 단장', items: ['공지·설정 메뉴와 하단 안내(게임 소개, 가이드, 개인정보처리방침, 이용약관)를 만들었어요', '로비 랭킹을 더 가볍게 불러와요'] },
  { id: '2.18', date: '2026.11.11', title: '쓰리스타·포스타 개방', items: ['중장(★★★)은 약 1%, 대장(★★★★)은 약 0.5% 확률로 오를 수 있어요'] },
  { id: '2.17', date: '2026.11.11', title: '후보 3명 중에 고르기', items: ['출신과 능력치 분포가 다른 후보 3명 중 한 명을 골라 시작해요', '후보 다시 뽑기 2회 (무료)', '졸업 때 교관 평가서로 잠재력 범위를 확인할 수 있어요', '다시 뽑기 없이 장성이 되면 칭호 "정공법"'] },
  { id: '2.16', date: '2026.11.11', title: '확률 체감 개선', items: ['확률이 낮을수록 성공 보상이 커져요 (대박 ×1.6, 도전 ×1.3)', '연속 실패 보정: 실패할 때마다 다음 판정 +5%p (최대 +15%p)', '실패하면 이유를 알려줘요', '전역 카드에 운 지수가 나와요'] },
  { id: '2.13', date: '2026.11.11', title: '연출 다듬기', items: ['훈장 수여 연출을 가볍게 바꿨어요', '터닝포인트가 너무 자주 뜨지 않게 했어요'] },
  { id: '2.12', date: '2026.11.11', title: '평정 등급 변경', items: ['수·우·미·양 → 탁월·우수·보통·미흡', '전역 후 랭킹 올리기가 필수가 됐어요'] },
];
const SEEN_KEY = 'malttuk-notice-seen';
export const hasNewNotice = () => { try { return localStorage.getItem(SEEN_KEY) !== NOTICES[0].id; } catch { return false; } };
export const markNoticeSeen = () => { try { localStorage.setItem(SEEN_KEY, NOTICES[0].id); } catch { /* 무시 */ } };
/** v3.5.2 마지막으로 본 공지 뒤의 새 소식들 (못 찾으면 최근 6개) */
export function unseenNotices(): typeof NOTICES {
  let last: string | null = null;
  try { last = localStorage.getItem(SEEN_KEY); } catch { return []; }
  if (last === NOTICES[0].id) return [];
  const i = last ? NOTICES.findIndex((n) => n.id === last) : -1;
  return NOTICES.slice(0, i > 0 ? Math.min(i, 8) : 6);
}
/** 종 아이콘으로 열 때: 새 소식이 없으면 최근 5개 */
export const recentNotices = () => NOTICES.slice(0, 5);
export const noticeSeenBefore = () => { try { return localStorage.getItem(SEEN_KEY) !== null; } catch { return false; } };

// ── 설정 ──
const MOTION_KEY = 'malttuk-reduce-motion';
export const reduceMotion = () => { try { return localStorage.getItem(MOTION_KEY) === '1'; } catch { return false; } };
export function setReduceMotion(on: boolean) {
  try { localStorage.setItem(MOTION_KEY, on ? '1' : '0'); } catch { /* 무시 */ }
  document.documentElement.classList.toggle('calm', on);
}
// ── 홈 화면 앱(PWA) ──
type InstallEvt = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: string }> };
let installEvt: InstallEvt | null = null;
const APP_HIDE = 'malttuk-app-hide';
export const isStandalone = () => { try { return matchMedia('(display-mode: standalone)').matches || (navigator as { standalone?: boolean }).standalone === true; } catch { return false; } };
const isIOS = () => /iPhone|iPad|iPod/.test(navigator.userAgent);
/** 앱 시작 때 한 번: 서비스 워커 등록 + 설치 제안 이벤트 잡기 */
export function initApp(onChange: () => void) {
  if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('/sw.js').catch(() => {});
  window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); installEvt = e as InstallEvt; onChange(); });
  window.addEventListener('appinstalled', () => { installEvt = null; onChange(); });
  // 홈 화면 앱은 새로고침 버튼이 없다: 30분 넘게 다른 앱에 있다 돌아오면 새로 불러와 최신 판으로 (진행은 기기에 저장돼 있어 그대로)
  let hiddenAt = 0;
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { hiddenAt = Date.now(); return; }
    if (isStandalone() && hiddenAt && Date.now() - hiddenAt > 30 * 60 * 1000 && !document.querySelector('input:focus, textarea:focus')) location.reload();
  });
}
/** 설치 버튼: 안드로이드 · PC 크롬은 바로 설치 창, 아이폰은 설정의 안내로 */
export async function installApp(): Promise<'ok' | 'no' | 'guide'> {
  if (!installEvt) return 'guide';
  await installEvt.prompt();
  const r = await installEvt.userChoice.catch(() => ({ outcome: 'dismissed' }));
  installEvt = null;
  return r.outcome === 'accepted' ? 'ok' : 'no';
}
export const hideAppRow = () => { try { localStorage.setItem(APP_HIDE, '1'); } catch { /* 무시 */ } };
/** 로비 한 줄: 설치할 수 있을 때만 (이미 앱이거나 닫았으면 안 보임) */
export function appRow(): string {
  let hidden = false; try { hidden = localStorage.getItem(APP_HIDE) === '1'; } catch { /* 무시 */ }
  if (hidden || isStandalone() || !(installEvt || isIOS())) return '';
  return `<div class="approw"><button class="g" data-act="app-install"><img src="/favicon-192.png" alt="" width="36" height="36"><span><b>홈 화면에 말뚝 추가</b><span>앱처럼 아이콘으로 바로 열려요</span></span></button><button class="x" data-act="app-hide" aria-label="닫기">닫기</button></div>`;
}
function appSection(): string {
  const body = isStandalone() ? '<p class="sub">홈 화면 앱으로 실행 중이에요</p>'
    : installEvt ? '<button class="setrow" data-act="app-install"><span><b>홈 화면에 추가</b><span>앱처럼 아이콘으로 바로 열려요. 저장 공간은 거의 안 써요</span></span></button>'
    : isIOS() ? '<p class="sub">Safari 아래쪽 <b>공유 버튼</b>을 누르고 <b>홈 화면에 추가</b>를 고르면 돼요. 카카오톡 · 인스타그램 안에서 열었다면 먼저 Safari로 열어 주세요</p>'
    : '<p class="sub">브라우저 메뉴(⋮)에서 <b>앱 설치</b> 또는 <b>홈 화면에 추가</b>를 고르면 돼요</p>';
  return `<section class="doc" id="appinst" style="margin:0 0 10px"><div class="hd"><span>홈 화면 앱</span></div><div class="bd">${body}</div></section>`;
}
export const applySettings = () => document.documentElement.classList.toggle('calm', reduceMotion());
export const settingsState = { confirmWipe: false, msg: '', confirmDelete: false, confirmLogout: false, authMsg: '' };

function head(title: string): string {
  return `<header class="top"><button class="iconbtn" style="margin:0 0 0 -8px" data-act="route-home" aria-label="게임으로">${back}</button><span class="t">${title}</span><span class="sp"></span></header>`;
}
const wrap = (title: string, body: string, cta = '게임으로', ad = false) =>
  `<div class="page">${head(title)}<main class="pad tight site" style="padding-top:8px;padding-bottom:130px">${body}${ad ? adSlot('notice') : ''}${footer()}</main><div class="bar"><button class="btn" data-act="route-home">${cta}</button></div></div>`;
const sec = (t: string, inner: string) => `<section class="doc" style="margin:0 0 10px"><div class="hd"><span>${t}</span></div><div class="bd prose">${inner}</div></section>`;

function viewNotice(): string {
  markNoticeSeen();
  return wrap('공지 · 패치노트', NOTICES.map((n) => `<section class="doc" style="margin:0 0 10px"><div class="hd"><span>v${n.id} · ${n.title}</span><em>${n.date}</em></div><div class="bd prose"><ul>${n.items.map((i) => `<li>${i}</li>`).join('')}</ul></div></section>`)
  .join(''), '게임으로', true);
}

function viewAbout(): string {
  return wrap('게임 소개', sec('말뚝은 어떤 게임인가요', `
    <p><b>진급할 것인가, 전역할 것인가.</b> 소위로 임관해서 별까지, 장교 인생을 한 번에 1년씩 보내는 커리어 시뮬레이션이에요.</p>
    <p>출신과 능력치가 다른 후보 세 명 중 한 명을 골라 학교에 들어가고, 동기 30명과 함께 결재하고, 평정을 받고, 진급 심사를 기다려요. 한 판은 10분 정도예요.</p>`) +
    sec('만들면서 지킨 원칙', `<ul>
      <li>실제 부대명, 위치, 무기, 작전·경계 절차는 넣지 않았어요.</li>
      <li>사건의 결과는 표창, 경고, 견책 같은 행정 처분까지만 다뤄요.</li>
      <li>계급장, 약장, 훈장 이름은 이 게임을 위해 새로 만들었어요.</li>
      <li>진급률과 수치는 모두 게임용 가상 값이고, 실제 규정과는 달라요.</li>
      <li>실제 인물·부대·사건과는 관계없는 가상의 이야기예요.</li></ul>`) +
    sec('만든 사람', `<p><b>동우캉</b>이 혼자 기획하고, 그리고, 만들고 있어요. 의견은 <a href="${CONTACT_URL}" target="_blank" rel="noopener">문의</a>로 남겨 주세요.</p>`));
}

function viewGuide(): string {
  return wrap('게임 가이드', sec('한 해의 흐름', `<ol>
      <li><b>결재함</b> · 상반기 결재 한 건. 원칙, 소통, 도전, 편법 중에 골라요.</li>
      <li><b>1년 보내기</b> · 7월에 멈추면 하반기 결재를 한 번 더 해요.</li>
      <li><b>근무평정</b> · 탁월, 우수, 보통, 미흡.</li>
      <li><b>진급 심사</b> · 평정, 경력, 공적(표창·무사고 지휘), 교육, 역량 균형을 동기들과 비교해요.</li>
      <li><b>정기 인사</b> · 1·2지망을 내면 점수 순으로 보직이 정해져요.</li></ol>`) +
    sec('결재 확률과 보상', `<ul>
      <li>확률이 낮을수록 성공 보상이 커요. 35% 이하 ×1.6, 50% 이하 ×1.3, 70% 초과 ×0.8.</li>
      <li>실패할 때마다 다음 판정에 +5%p 보정이 붙어요(최대 +15%p). 60% 이상 선택은 3연속 실패가 없어요.</li>
      <li>편법은 당장 편하지만, 쌓이면 감사에서 드러날 수 있어요.</li></ul>`) +
    sec('진급 팁', `<ul>
      <li><b>필수 보직</b> · 대위는 중대장, 중령은 대대장, 대령은 연대장급을 거쳐야 다음 심사를 받아요.</li>
      <li><b>역량 균형</b> · 가장 약한 능력치 두 개가 진급 점수의 15%예요. 한 우물만 파면 중령에서 멈춰요.</li>
      <li><b>집중 육성</b> · 진급이나 필수 보직 부임 때 바꿔 주면 좋아요.</li>
      <li><b>별 확률</b> · 준장 약 8%, 중장 약 1%, 대장 약 0.4%.</li></ul>`), '게임으로', true);
}

function viewPrivacy(): string {
  return wrap('개인정보처리방침', sec('1. 수집하는 정보', `<ul>
      <li><b>게임 진행 기록</b> · 내 브라우저(로컬 저장소)에만 저장돼요. 서버로 보내지 않아요.</li>
      <li><b>랭킹 기록</b> · 랭킹에 올릴 때만 닉네임, 전역 카드 내용(계급, 보직, 약장 등), 익명 식별자를 서버에 저장해요.</li>
      <li><b>방문 통계</b> · Google Analytics로 방문 페이지, 기기 종류, 대략적 지역, 게임 이벤트(시작, 전역 등)를 수집해요. 쿠키를 사용해요.</li></ul>
      <li><b>로그인(선택)</b> · 구글 · 카카오로 연결하면 로그인 고유번호를 인증 서비스(Supabase)에 저장해요. 회사가 이메일을 함께 주면 인증 서비스에 저장되지만 화면에 보여주거나 다른 용도로 쓰지 않아요.</li>
      <li><b>인사기록카드</b> · 닉네임, 군번(가입 순서), 랭킹 기록으로 계산한 호봉 · 기록, 소속 기수가 다른 이용자에게 보여요.</li>
      <p>실명, 연락처는 받지 않아요. 게임 속 이름은 기기 안에만 저장돼요.</p>`) +
    sec('2. 이용 목적', '<p>랭킹·카드 공유 기능 제공, 게임 개선을 위한 통계 분석, 광고 게재에 써요.</p>') +
    sec('3. 보관과 삭제', `<ul>
      <li>랭킹 기록은 서비스를 운영하는 동안 보관해요. 설정 → 계정 삭제를 누르면 서버의 내 기록, 닉네임, 호봉, 기수 소속, 로그인 정보가 바로 지워져요.</li>
      <li>기기에 저장된 기록은 설정 메뉴나 브라우저 데이터 삭제로 지울 수 있어요.</li></ul>`) +
    sec('4. 외부 서비스', `<ul>
      <li>Supabase · 랭킹 데이터 저장, 로그인 인증</li>
      <li>Google · 카카오 · 로그인(선택)</li>
      <li>Google Analytics · 방문 통계 (<a href="https://policies.google.com/privacy" target="_blank" rel="noopener">구글 개인정보처리방침</a>)</li>
      <li>카카오 애드핏, 구글 애드센스 · 광고 게재. 광고 회사는 광고를 보여주고 성과를 측정하기 위해 쿠키나 기기 식별 정보를 사용할 수 있어요. 맞춤형 광고는 각 회사의 광고 설정에서 끌 수 있어요 (<a href="https://adssettings.google.com" target="_blank" rel="noopener">구글 광고 설정</a>)</li></ul>`) +
    sec('5. 문의', `<p>개인정보 관련 문의는 <a href="${CONTACT_URL}" target="_blank" rel="noopener">문의 페이지</a>로 남겨 주세요.</p><p class="faint">시행일 2026년 11월 14일 (로그인 · 인사기록카드 추가)</p>`));
}

function viewTerms(): string {
  return wrap('이용약관', sec('1. 서비스', '<p>말뚝은 무료로 제공되는 웹 게임이에요. 기능과 내용은 예고 없이 바뀔 수 있어요.</p>') +
    sec('2. 랭킹과 닉네임', `<ul>
      <li>욕설, 비하, 실제 부대 이름, 다른 사람을 사칭하는 닉네임은 쓸 수 없고, 발견되면 기록을 지울 수 있어요.</li>
      <li>비정상적인 방법으로 만든 기록은 랭킹에서 빠질 수 있어요.</li></ul>`) +
    sec('3. 콘텐츠', '<p>게임 속 계급장, 약장, 훈장, 이벤트는 이 게임을 위해 만든 가상의 콘텐츠예요. 실제 군 규정, 인물, 부대, 사건과 관계없어요.</p>') +
    sec('4. 책임', '<p>게임 기록은 기기나 서비스 사정으로 사라질 수 있어요. 고의나 중대한 과실이 없는 한 이에 대한 책임은 지지 않아요.</p><p class="faint">시행일 2026년 11월 12일</p>'));
}

function viewSettings(): string {
  const on = reduceMotion();
  const li = loginInfo();
  const acct = li.linked
    ? `<div class="kv"><span>로그인</span><b class="olive">${PROVIDER_NAME[li.provider!]}로 연결됨</b></div><p class="faint" style="margin-top:6px">기기를 바꿔도 같은 계정으로 로그인하면 기록 · 호봉 · 기수가 이어져요</p>
      <button class="setrow" data-act="auth-logout"><span><b>${settingsState.confirmLogout ? '한 번 더 누르면 로그아웃해요' : '로그아웃'}</b><span>이 기기는 새 익명 계정으로 시작해요. 다시 로그인하면 돌아와요</span></span></button>`
    : `<p class="sub" style="margin-bottom:12px">지금 기록은 이 기기에만 묶여 있어요. 로그인하면 기록 그대로 기기를 바꿔도 이어져요</p>${loginButtons()}`;
  return wrap('설정', `<section class="doc" style="margin:0 0 10px"><div class="hd"><span>계정</span></div><div class="bd">
      ${acct}
      ${settingsState.authMsg ? `<p class="small" style="margin-top:8px;color:var(--red)">${settingsState.authMsg}</p>` : ''}
    </div></section>
    ${appSection()}
    <section class="doc" style="margin:0 0 10px"><div class="bd">
      <button class="setrow" data-act="set-motion"><span><b>움직임 줄이기</b><span>훈장·진급 연출과 애니메이션을 최소로 해요</span></span><i class="tog ${on ? 'on' : ''}"></i></button>
    </div></section>
    <section class="doc" style="margin:0 0 10px"><div class="hd"><span>데이터</span></div><div class="bd">
      <button class="setrow" data-act="set-wipe"><span><b>${settingsState.confirmWipe ? '한 번 더 누르면 지워져요' : '이 기기의 기록 모두 지우기'}</b><span>진행 중인 게임, 약장 도감, 칭호가 지워져요. 랭킹에 올린 기록은 남아요</span></span></button>
      ${settingsState.msg ? `<p class="faint" style="margin-top:8px">${settingsState.msg}</p>` : ''}
      <button class="setrow" data-act="auth-delete"><span><b class="red">${settingsState.confirmDelete ? '한 번 더 누르면 계정이 지워져요' : '계정 삭제'}</b><span>서버의 내 기록 · 닉네임 · 호봉 · 기수 소속이 모두 지워지고 되돌릴 수 없어요</span></span></button>
    </div></section>
    <section class="doc" style="margin:0 0 10px"><div class="bd">
      <div class="kv"><span>버전</span><b>v${NOTICES[0].id}</b></div>
      <a class="setrow" href="${CONTACT_URL}" target="_blank" rel="noopener"><span><b>문의 · 버그 제보</b><span>GitHub Issues로 연결돼요</span></span></a>
    </div></section>`);
}

export function viewSite(p: SitePage): string {
  return p === 'notice' ? viewNotice() : p === 'about' ? viewAbout() : p === 'guide' ? viewGuide() : p === 'privacy' ? viewPrivacy() : p === 'terms' ? viewTerms() : viewSettings();
}

export function footer(): string {
  const L = (h: string, t: string) => `<a href="#/${h}">${t}</a>`;
  return `<footer class="sitefoot">
    <div class="ftop">
      <div><p class="fn">말뚝</p><p class="ft">진급할 것인가, 전역할 것인가. 장교 커리어 시뮬레이션</p></div>
      <a class="fver" href="#/notice">v${NOTICES[0].id}</a>
    </div>
    <div class="fcols">
      <div><p class="fh">플레이</p>${L('rank', '랭킹')}${L('gallery', '커리어 갤러리')}<a href="/notice.html">패치노트</a></div>
      <div><p class="fh">안내</p><a href="/about.html">게임 소개</a><a href="/guide.html">게임 가이드</a><a href="${CONTACT_URL}" target="_blank" rel="noopener">문의</a></div>
      <div><p class="fh">정책</p><a href="/privacy.html">개인정보처리방침</a><a href="/terms.html">이용약관</a></div>
    </div>
    <div class="fbot"><span>made by <b>동우캉</b></span><span>© 2026 말뚝</span></div>
    <p class="cp">실제 인물·부대·사건과 관계없는 가상의 게임이에요.</p>
  </footer>`;
}
