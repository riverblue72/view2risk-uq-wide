'use strict';
const slides=[
 ['9조 · 김민재 · 권도현 · 추현아','카메라로 본 보행자가 신호 안에 다 건널 수 있을까?','모두 같은 속도로 걷는다는 가정을 넘어, 보행자와 상황에 맞는 보행 신호를 목표로 한다.'],
 ['접근','카메라 위치 오차와 보행 움직임을 서로 다른 자료에서 가져와 하나의 가상 횡단보도에 결합했다.','두 가지를 함께 담은 자료가 없어, 카메라 위치 오차는 V2X-SPD에서, 실제 보행 움직임은 IMPTC에서 가져왔다.'],
 ['방법','카메라 위치 오차를 보정한 뒤, 위치와 완료 시간을 확률로 예측한다.','칼만 필터 · 가우시안 혼합 · 생존분석(AFT) · 몬테카를로 — 각 단계와 사용한 식'],
 ['결과 1 · 위치','카메라 오차를 보정하자 향후 4초간 평균 위치 예측오차(ADE)가 81% 줄었다.','같은 예측 모델에 오차 없음, 카메라 오차, 보정 후 관측을 각각 넣어 비교했다.'],
 ['결과 2 · 신뢰도','보정 후 위치는 정확해졌지만, 예측 범위의 신뢰도는 회복되지 않았다.','모델이 "95% 확률로 이 안에 있다"고 제시한 범위에 실제 위치가 들어간 비율은 보정 후 79%였다. 오차 없음에서는 96%였다.'],
 ['결과 3 · 완료확률','몇 초 안에 다 건널지에 대한 확률 예측도 개선됐다.','DD-MDN의 경로 표본에서 기한별 Exit 통과율을 구하고, 관측 보정 전후의 4초 완료확률 오차를 비교했다.'],
 ['결과 4 · XGBoost AFT','횡단 완료시간의 불확실성을 직접 학습하고, 학습 데이터 구성을 개선했다.','출구에 가까운 학습 시점을 보강하자 1초 완료확률 예측이 가장 크게 개선됐다. 잔여시간 분포는 향후 신호 연장 판단에 활용할 수 있다.'],
 ['한국 적용','국내 보행속도로 계산하면 현행 신호 시간이 부족한 곳이 있다.','독일 자료로 방법을 검증하고, 속도는 국내 실측값과 고령인구 비율로 바꿔 계산했다.'],
 ['개선 제안','설계 속도를 횡단보도와 날씨에 맞춰 다르게 정할 수 있다.','현행 고정 속도 운영과 영상 기반 스마트 횡단시스템에 이번 결과를 연결한 제안이다.'],
 ['3D 시연','관측부터 예측, 횡단 완료까지 하나의 화면에서 확인한다.','실제 보행 기록을 재생하며 카메라 오차, 보정, 예측 범위, 완료확률, 실제 결과를 비교한다.'],
 ['결론','횡단 완료확률을 만들고 검증했으며, 한국 신호 시간에 적용할 방법을 제시했다.','남은 과제는 예측 범위의 신뢰도 회복과 국내 자료·현장에서의 검증이다.']
];
const notes=[
 '횡단보도에서 신호가 깜빡여 뛰어 본 적 있으시죠. 지금 보행 신호는 모두가 초속 1미터로 걷는다고 가정하고 정해집니다. 하지만 걷는 속도는 제각각이고, 카메라로 보행자를 본다면 위치에도 오차가 생깁니다. 저희 최종 목표는 보행자 구성과 날씨에 맞춘 상황 적응형 보행 신호이고, 이번 학기에는 그 전제인 횡단 완료확률을 예측·검증하고 한국 조건으로 신호 시간을 계산했습니다.',
 '불확실성은 두 가지입니다. 카메라가 위치를 잘못 보는 것, 그리고 같은 과거에서도 다음 움직임이 달라지는 것입니다. 둘을 함께 담은 자료가 없어, 카메라 오차는 카메라와 LiDAR로 같은 사람을 기록한 V2X-SPD에서 추정하고, 보행 움직임은 IMPTC에서 가져와 하나의 가상 횡단보도에 결합했습니다. 이 카메라 오차는 SPD에서 잰 오차의 크기대로 IMPTC 정답 위치에 무작위로 입혀 만든 값입니다. 정답은 그대로 두고 입력만 바꿔서, 결과 차이가 오직 위치 오차 때문인지 볼 수 있게 했습니다.',
 '오른쪽 번호 순서대로 보겠습니다. SPD에서 구한 위치 불일치는 RMSE로 약 24센티미터이고, 이걸 실제 보행 기록에 입힌 뒤 칼만 필터로 보정합니다. 위쪽 DD-MDN은 공개된 경로 예측 모델로, 최근 0.9초를 보고 4초 뒤까지의 경로와 확률을 냅니다. 아래쪽 XGBoost는 저희가 직접 학습한 모델로, 남은 거리와 속도만으로 몇 초 뒤 건널지를 바로 예측합니다. 두 결과를 같은 기준의 완료확률로 바꿔 실제 기록과 비교했습니다.',
 '카메라 오차가 들어가면 향후 4초간 평균 위치 오차가 0.28미터에서 3.93미터로 약 14배 커졌습니다. 칼만 보정 후에는 0.74미터로 81% 줄었습니다. 그래프 아래쪽 inD는 교차로를 드론으로 촬영해 차량과 보행자의 이동 궤적을 추출한 데이터셋으로, 다른 장소에서도 같은 결과가 나오는지 확인하려고 함께 실험했습니다. inD에서도 4.57미터에서 0.87미터로 비슷하게 줄었습니다. 다만 두 경우 모두 오차가 없을 때 수준까지는 회복되지 않았습니다.',
 '모델은 95% 확률로 이 안에 있다는 범위도 냅니다. 오차가 없을 때는 실제 위치가 96% 들어가 목표에 맞았지만, 보정 후에는 79%에 그쳤습니다. 남은 관측오차가 영향을 줬을 수 있지만 원인은 따로 검증하지 않았습니다. 신호 판단에 이 확률을 쓰려면 이 비율을 95%까지 올려야 하고, 이것이 남은 과제입니다.',
 '모델은 건넌다, 못 건넌다가 아니라 확률로 답합니다. 이 보행자는 실제로 2.06초 뒤에 건넜고, 모델은 3초 안에 건널 확률을 66%로 봤습니다. 이 확률이 실제와 맞는지는 Brier 점수로 평가했습니다. 예측 확률과 실제 결과 차이의 제곱 평균이라 0에 가까울수록 정확합니다. 보정 후 4초 이내 완료확률의 Brier가 0.335에서 0.086으로 74% 줄었습니다.',
 '이번엔 경로 없이 남은 시간을 바로 예측하는 모델입니다. 같은 보행자에 대해 2초 안에 17%, 3초 안에 거의 100%로 예측했고 실제로 2.06초에 건넜습니다. 기존 학습 자료에는 출구 1미터 이내 시점이 하나도 없어서 393개를 보강했더니, 평균 Brier가 71%, 1초 예측은 94% 줄었습니다. 다만 현재 속도로 단순 계산한 방법과 비슷한 수준이라, 멈췄다 다시 걷는 보행처럼 단순 계산이 틀리기 쉬운 경우에서 더 비교해 볼 필요가 있습니다.',
 '이제 원래 목표인 신호 시간으로 돌아갑니다. 독일 자료로는 방법을 검증하고, 속도는 국내 실측값으로 바꿨습니다. 독일 횡단보도 세 곳에서 실제로 85%가 건넌 시간으로 계산하면 1.2~1.4 m/s로 국내보다 빨라서, 그대로 쓰면 신호를 약 2.5~4초 짧게 잡기 때문입니다. 16미터 횡단보도의 현행 신호는 23초인데, 고령인구 20%를 반영해 95%가 건너려면 27초, 비가 오면 29초가 필요합니다. 이 표는 신호 길이를 미리 정하는 설계이고, 앞에서 만든 완료확률 모델은 다음 장에서 말씀드릴 실시간 연장 판단에 쓰입니다.',
 '세 가지를 제안합니다. 횡단보도 주변 노인 비율로 설계 속도를 정하고, 비가 오면 점멸 시간을 늘리고, 영상으로 보행자를 감지하는 시스템에는 카메라 오차 보정을 함께 적용하는 것입니다. 오차가 그대로 들어가면 완료확률 오차가 열 배 가까이 커졌기 때문입니다. 다만 이 방식은 5장에서 본 확률 신뢰도를 먼저 회복해야 적용할 수 있습니다. 계산 예시에 근거한 제안으로, 현장 검증은 다음 단계입니다.',
 '같은 보행자를 오차 없음, 카메라 오차, 보정 후로 비교한 화면입니다. 주황색이 카메라 오차가 들어간 위치, 청록색이 보정한 위치입니다. 미래 예측에서는 예측 경로와 범위, 완료확률을 보고 실제 정답과 비교할 수 있습니다. 실시간 검출이 아니라 저장된 기록을 재생한 화면입니다.',
 '정리하면, 카메라 오차를 보정해 위치 오차 81%, 완료확률 오차 74%를 줄였지만, 95% 범위의 신뢰도는 79%로 남은 과제입니다. 이를 국내 조건에 적용하면 노인이 많거나 비가 오는 곳에서는 현행보다 긴 신호가 필요합니다. 다음 단계는 실제 카메라와 국내 자료, 현장에서의 검증입니다. 감사합니다.'
];
const fig=(heading,graphic,caption)=>'<figure class="sci-figure"><h2>'+heading+'</h2>'+graphic+'<figcaption>'+caption+'</figcaption></figure>';
const modeLabel=r=>'<b style="color:'+SC[r.mode]+'">'+UQ.names[r.mode]+'</b>';
const metricSource=UQ.source('r_robustness/r_robustness_metrics.csv','원본 집계표');
const aftSource=UQ.source('exit_aware/exit_aware_matched_metrics.csv','M1 평가표');
const kpi=(label,value,sub)=>'<div class="kpi"><span>'+label+'</span><strong>'+value+'</strong><em>'+sub+'</em></div>';
const ladder=()=>'<ol class="scope-ladder" aria-label="연구 범위"><li><b>최종 목표</b><span>보행자 구성과 날씨에 맞춘 상황 적응형 보행 신호</span><em>다음 단계</em></li><li class="now"><b>이번 학기</b><span>완료확률 예측·검증 → 연령·날씨 반영 신호 시간 계산</span><em>오늘 발표</em></li><li><b>출발점</b><span>신호 시간 = 진입시간 + 거리 ÷ 1.0 m/s</span><em>모두 같은 속도로 가정</em></li></ol>';
const step=(n,title,body,src,eq)=>'<div class="m-step"><b>'+n+'</b><div><h3>'+title+'</h3><p>'+body+'</p>'+(eq?'<p class="m-eq">'+eq+'</p>':'')+(src?'<small class="src">'+src+'</small>':'')+'</div></div>';

function aftSlide(s){
  const model='EA_M1__calibrated',features=s.a.features;
  const remaining=s.e.GT.exit_s-s.a.origin_s;
  const horizons=UQ.horizons;
  const probabilities=horizons.map(h=>{
    const p=V2R.p(s,model,h);
    return p<.00005?'약 0%':p>.99995?'약 100%':UQ.pct(p);
  });
  const models=['M1__calibrated',model];
  const paired=models.map(name=>horizons.map(h=>UQ.evidence.audit.matched.find(r=>
    r.model===name&&r.horizon_s===h&&r.split==='test'&&r.cohort==='dd_matched')));
  const means=models.map(name=>UQ.evidence.key_table.find(r=>r.model===name).mean_brier);
  const [old,next]=['original','exit_aware'].map(version=>UQ.evidence.audit.support.find(r=>r.version===version));
  return '<div class="aft-study"><h2>한 사례 · IMPTC f2의 같은 예측 시점</h2>'+
    '<ol class="aft-pipeline" aria-label="보행 상태에서 기한별 완료확률까지"><li><h3>보행 상태</h3><dl>'+
    '<dt>Exit까지 거리</dt><dd>'+PN(features.distance_m,2)+' m</dd><dt>종방향 속도</dt><dd>'+PN(features.v_long_mps,2)+' m/s</dd><dt>종방향 가속도</dt><dd>'+PN(features.a_long_mps2,3).replace('-','−')+' m/s²</dd></dl></li>'+
    '<li><h3>XGBoost AFT · M1</h3><p>학습 목표는 실제 Exit 통과까지 남은 시간이다. 통과 전에 관측이 끝나면 마지막 관측까지의 시간을 하한으로 학습한다(우측검열).</p></li>'+
    '<li><h3>잔여시간 누적분포</h3>'+figAftCdf(s,model,remaining)+'</li>'+
    '<li><h3>기한별 완료확률</h3><dl>'+horizons.map((h,i)=>'<dt>'+h+'초 이내</dt><dd>'+probabilities[i]+'</dd>').join('')+'</dl></li></ol>'+
    '<p class="caption">f2 / o0008 · Exit-aware M1 · 곡선은 저장된 0.05초 간격의 누적확률이다. 분홍 점선은 실제 통과 시각이다. '+UQ.source('data/public/exit-aware.json','사례 예측')+'</p>'+
    '<div class="pair aft-evidence">'+fig('학습 자료 · Exit 직전 시점 보강',figTraining(),'기존 Train에는 Exit 1 m 이내 시점이 없었다. 같은 Train에서 '+next.n_train_lt1+'개를 확보해 최소 잔여 거리를 '+PN(old.min_distance_m,2)+' → '+PN(next.min_distance_m,3)+' m로 줄였다. 학습량과 거리 구성이 함께 달라졌다.')+
    '<article><h2>집계 평가 · 같은 M1의 Brier 비교</h2>'+pTable(['학습 구성',...horizons.map(h=>'H'+h)],paired.map((rows,i)=>[i?'Exit-aware':'Original',...rows.map(r=>PN(r.event_weighted_brier,5))]))+
    '<p class="aft-result"><b>평균 약 '+Math.round(100*(1-means[1]/means[0]))+'% 감소</b> · H1에서 '+UQ.reduction(paired[0][0].event_weighted_brier,paired[1][0].event_weighted_brier)+' 감소 (기존 M1 대비)</p><p class="aft-limit"><b>한계</b> · 현재 속도로 단순 계산한 방법(평균 Brier 0.01562)과 비슷한 수준 → 멈춤·재출발처럼 단순 계산이 틀리기 쉬운 보행에서 추가 비교가 필요</p>'+
    '<p class="caption">매칭 IMPTC Test '+paired[0][0].n_origins+'시점 · '+paired[0][0].n_events+'건. Brier = (예측 확률 − 실제 완료 1/0)²의 평균, 0에 가까울수록 정확(6장). 비교 기준은 기존 M1. '+aftSource+'</p></article></div></div>';
}

function content(i,s,ind){
  const rows=uqRobustRows(),[clean,noisy,corrected]=rows,train=V2R.evidence.r_proxy.train_fit;
  switch(i){
    case 0:return '<div class="lead-grid motivation"><article><h2>이번 발표의 범위</h2>'+ladder()+'</article>'+fig('한 사람에게 가능한 여러 미래',figQuestions(),'개념도 · 같은 과거에서도 여러 미래가 가능하고, 그중 일부만 기한 안에 반대편(Exit)에 닿는다.')+'</div>';
    case 1:return '<div class="pair">'+fig('두 가지 불확실성',figSources(),'왼쪽: 카메라가 같은 위치를 다르게 보는 카메라 위치 오차. 오른쪽: 같은 과거에서 갈라지는 미래 움직임.')+
      '<article><h2>자료를 나눠 쓴 이유</h2><dl class="data-roles"><dt>V2X-SPD</dt><dd>같은 보행자를 카메라와 LiDAR로 함께 기록 → 두 기록의 차이로 카메라 위치 오차를 추정<small class="src">Yu 외, CVPR 2023</small></dd><dt>IMPTC</dt><dd>실제 보행 궤적과 횡단보도 경계 → 예측과 완료 여부 평가<small class="src">Hetzel 외, IEEE IV 2023</small></dd><dt>결합</dt><dd>IMPTC 보행 기록 위에 SPD에서 추정한 카메라 오차를 입혀 하나의 가상 횡단보도에서 실험</dd></dl><div class="def-box"><h3>합성 카메라 오차란?</h3><p class="formula">카메라 위치 = 정답 위치 + 편향 b + 무작위 오차</p><ul><li>b와 흩어짐 R: SPD 카메라·LiDAR 위치 차이 2,465쌍으로 추정 (약 24 cm, RMSE)</li><li>0.1초마다 새로 뽑아 IMPTC에 입힘 · 정답은 그대로, 입력만 바꿔 비교 · 실제 카메라 측정값이 아닌 추정값</li></ul></div></article></div>'+
      '<ol class="semester-steps" aria-label="한 학기 과정">'+['주제 선정 · 변수 축소','두 불확실성을 함께 담은 자료 부족','자료를 나눠 결합','예측·평가','한국 적용'].map(t=>'<li>'+t+'</li>').join('')+'</ol>';
    case 2:return '<div class="method-layout">'+fig('같은 보행 기록, 두 가지 예측',figFramework(),'왼쪽은 경로를 예측한 뒤 완료확률을 계산하고, 오른쪽은 남은 시간을 바로 예측한다. 두 방법은 병렬로 쓰인다.')+
      '<div class="m-steps">'+step(1,'칼만 보정 · 흔들리는 위치 다듬기','SPD 위치 주석 불일치의 RMSE는 '+PN(100*train.RMSE_m,1)+' cm. 이 크기의 합성 오차를 넣고, 직전 예측과 현재 관측을 가중 결합했다.','구현: FilterPy (R. Labbe)','x̂ = x̂<sup>−</sup> + K(y − b − Hx̂<sup>−</sup>),  K = P<sup>−</sup>H<sup>T</sup>(HP<sup>−</sup>H<sup>T</sup> + R)<sup>−1</sup>')+
      step(2,'DD-MDN · 경로 기반 예측 (사전학습)','과거 0.9초 → 향후 4초 경로 후보 20개와 시각별 위치 분포(가우시안 혼합).','Hetzel 외, arXiv 2602.11214 (ICRA 2026)','p(x<sub>k</sub>) = Σ<sub>m</sub> π<sub>m</sub> · N(x<sub>k</sub>; μ<sub>m</sub>, Σ<sub>m</sub>)')+
      step(3,'XGBoost AFT · 완료시간 직접 예측 (별도 학습)','남은 거리·속도·가속도로 Exit까지 남은 시간의 분포를 직접 추정(생존분석).','Chen &amp; Guestrin, KDD 2016','log T = f(x) + σZ  →  P(T ≤ H) = F(H | x)')+
      step(4,'횡단 완료확률 · 같은 기준으로 비교','DD-MDN은 기한 안에 건넌 경로 비율, XGBoost는 F(H | x)로 계산해 실제와 비교.','','P(T ≤ H) ≈ (1/J) Σ<sub>j</sub> 1[T<sub>j</sub> ≤ H]')+'</div></div>';
    case 3:{
      const series=rows.map(r=>({label:UQ.names[r.mode],color:SC[r.mode]}));
      const chart=figGroupedBars({title:'향후 4초간 평균 위치 예측오차(ADE)',series,groups:[rows,ind].map(a=>({label:a[0].dataset,values:a.map(r=>r.ade_m)})),maximum:5,ticks:[0,1,2,3,4,5],axis:'m · 낮을수록 정확',decimals:2});
      return '<div class="pair"><div class="kpi-col">'+kpi('오차 없음 · 향후 4초간 평균 위치 예측오차(ADE)',PN(clean.ade_m,2)+' m','기준')+kpi('카메라 오차 · 향후 4초간 평균 위치 예측오차(ADE)',PN(noisy.ade_m,2)+' m','오차 없음보다 약 '+PN(noisy.ade_m/clean.ade_m,0)+'배 커짐')+kpi('보정 후 · 향후 4초간 평균 위치 예측오차(ADE)',PN(corrected.ade_m,2)+' m','카메라 오차 대비 '+UQ.reduction(noisy.ade_m,corrected.ade_m)+' 감소')+'</div>'+
        fig('두 데이터셋에서 같은 경향',chart,'IMPTC 215개, inD 99개 예측 시점 · SPD 기반 카메라 오차(기준 크기). inD: Bock 외, IEEE IV 2020. <b>ADE = (1/8) Σ<sub>k</sub> ‖x̂<sub>k</sub> − x<sub>k</sub>‖</b> · +0.5~4초 여덟 시각의 예측·실제 위치 거리 평균. '+metricSource)+'</div>';
    }
    case 4:return '<div class="pair spatial-layout"><article><div class="kpi-col">'+kpi('오차 없음 · 95% 범위의 실제 적중률',UQ.pct(clean.coverage95),'목표 95%에 맞음')+kpi('보정 후 · 95% 범위의 실제 적중률',UQ.pct(corrected.coverage95),'목표 95%에 미달')+'</div>'+
      '<dl class="data-roles"><dt>해석</dt><dd>보정 후에도 실제 포함률은 목표에 미달했다. 남은 관측오차가 영향을 주었을 수 있지만 그 원인은 별도로 검증하지 않았다.</dd><dt>의미</dt><dd>신호 시간 판단에 확률을 쓰려면 이 비율이 95%에 가까워야 한다. 남은 과제다.</dd></dl></article>'+
      fig('적중률과 범위 넓이',figCoverage(rows),'<b>적중률 = (1/N) Σ<sub>i</sub> 1[x<sub>i</sub> ∈ 95% 범위]</b> · IMPTC 4초 뒤 위치. 점선이 목표 95%. 가로축은 95% 범위의 넓이. '+metricSource)+'</div>';
    case 5:return '<div class="pair completion-slide"><article><h2>예: 한 보행자에 대해 모델이 낸 확률</h2>'+figCompletionBars(s)+'<p class="caption">모델은 건넌다·못 건넌다가 아니라 기한별 확률로 답한다. 이 보행자는 실제로 '+PN(s.e.GT.exit_s-s.r.origin_s,2)+'초 뒤 반대편을 지났다.</p></article>'+
      '<article><h2>전체 평가 · 확률이 실제와 얼마나 맞았나</h2><p class="formula">Brier 점수 = (모델이 낸 확률 − 실제 결과)²의 평균 · 실제 결과는 건넜으면 1, 못 건넜으면 0 · 0에 가까울수록 정확</p><div class="kpi-col">'+
      kpi('DD-MDN · 4초 이내 완료확률의 Brier',PN(noisy.brier,5)+' → '+PN(corrected.brier,5),'합성 오차 보정 전후 '+UQ.reduction(noisy.brier,corrected.brier)+' 감소 · 오차 없음 '+PN(clean.brier,5))+'</div><p class="caption">IMPTC Test · SPD 기반 IID 1× · 120건, 4초 완료 여부 확인 218시점. '+metricSource+'</p></article></div>';
    case 6:return aftSlide(s);
    case 7:return '<div class="pair signal-slide"><article><h2>16 m 횡단보도의 보행 신호 시간</h2>'+
      pTable(['조건','설계 속도','신호 시간'],[['현행 기준','1.00 m/s','23.0초'],['노인 20% · 85% 완료','0.97 m/s','23.5초'],['<b>노인 20% · 95% 완료</b>','<b>0.80 m/s</b>','<b>27.0초</b>'],['노인 20% · 85% · 비 오는 날','0.73 m/s','29.0초']])+
      '<p class="caption"><span class="eq-line"><b>G = 7초 + L ÷ v<sub>q</sub></b> (v<sub>q</sub>: 하위 q% 보행속도)</span><span class="eq-line"><b>F(v) = (1−w)Φ((v−μ<sub>일반</sub>)/σ<sub>일반</sub>) + wΦ((v−μ<sub>노인</sub>)/σ<sub>노인</sub>)</b> </span><span class="eq-line">σ = (평균 − 하위15%) ÷ 1.036 · w = 고령인구 비율</span>국내 연구 1편의 속도를 정규분포로 근사한 계산 예시다. 이 표는 횡단보도별 신호 길이를 정하는 <b>사전 설계</b>이고, 3~7장의 완료확률 모델은 지금 건너는 보행자에게 신호를 연장할지 판단하는 <b>실시간 운영</b>(9장 제안 3)에 쓰인다.</p></article>'+
      '<article><h2>독일 자료를 한국에 맞춘 방법</h2><dl class="data-roles"><dt>독일 IMPTC</dt><dd>방법 검증: 카메라 오차의 영향과 보정 효과</dd><dt>국내 실측</dt><dd>보행속도: 일반인 하위 15% 1.01 m/s, 노인 0.85 m/s<small class="src">KoreaScience JAKO202025551105671</small></dd><dt>통계청</dt><dd>2025년 고령인구 20.3%로 일반인·노인 분포를 혼합<small class="src">통계청, 2025 고령자 통계</small></dd><dt>문헌</dt><dd>비 오는 날 보행속도 약 25% 감소<small class="src">Deng 외, J. EASTS 12, 2017</small></dd></dl><p class="caption">독일 IMPTC 실측(f1~f3, 건너지 못한 기록 반영) 85% 완료 속도는 1.20~1.37 m/s로 국내보다 빠르다. 그대로 쓰면 16 m 신호를 약 2.5~4초 짧게 잡는다.</p></article></div>';
    case 8:return '<div class="cards3">'+
      '<article><h2>1. 연령 구성 반영</h2><p>현행: 일반도로 1.0 m/s, 보호구역 0.7 m/s 두 가지</p><p class="takeaway">횡단보도 주변 노인 비율로 설계 속도를 정한다</p><p class="caption">노인 40% 지역, 95% 기준 28.0초 (현행 23.0초)<small class="src">현행: 경찰청 교통신호기 설치·관리 매뉴얼, 2022 업무편람</small></p></article>'+
      '<article><h2>2. 날씨 반영</h2><p>현행: 날씨와 무관한 고정 시간</p><p class="takeaway">비가 오면 점멸 시간을 늘린다</p><p class="caption">85% 기준 23.5 → 29.0초 (+5.5초)<small class="src">강우 감소율: Deng 외, 2017</small></p></article>'+
      '<article><h2>3. 영상 감지에 카메라 오차 보정</h2><p>현행: 영상으로 보행자를 감지하는 스마트 횡단시스템</p><p class="takeaway">완료확률이 낮을 때만 연장하고, 카메라 위치 오차를 함께 보정한다</p><p class="caption">카메라 오차가 그대로 들어가면 완료확률 예측 오차 약 10배 (0.035 → 0.335). <b>단, 확률의 신뢰도(5장, 현재 79%)를 95% 가까이 회복한 뒤 적용 가능</b><small class="src">팀 실험 (6장)</small></p></article></div>'+
      '<p class="caption">제안은 이번 프로젝트의 계산 예시에 근거하며 현장 검증 전이다.</p>';
    case 9:return '<div id="slideReplay"></div>';
    case 10:return '<div class="kpi-row four">'+
      kpi('카메라 오차 보정 후 · 향후 4초간 평균 위치 예측오차(ADE)',PN(noisy.ade_m,2)+' → '+PN(corrected.ade_m,2)+' m',UQ.reduction(noisy.ade_m,corrected.ade_m)+' 감소 · 오차 없음은 '+PN(clean.ade_m,2)+' m')+
      kpi('카메라 오차 보정 후 · 완료확률 예측 오차 (Brier, 4초 이내)',PN(noisy.brier,3)+' → '+PN(corrected.brier,3),UQ.reduction(noisy.brier,corrected.brier)+' 감소 · 0에 가까울수록 정확')+
      kpi('보정 후 · 95% 범위의 실제 적중률',UQ.pct(corrected.coverage95),'목표 95% · 오차 없음은 '+UQ.pct(clean.coverage95))+
      kpi('16 m 횡단보도에 필요한 신호 시간','23초 → 27초','노인 20%, 보행자 95%가 건너는 기준')+'</div>'+
      '<div class="cards3"><article><h2>목표</h2>'+ladder()+'</article>'+
      '<article><h2>이뤄낸 것</h2><ul><li>서로 다른 자료를 결합해 카메라 위치 오차와 보행 불확실성을 함께 다룸</li><li>횡단 완료확률을 만들고 실제 기록으로 검증</li><li>XGBoost AFT로 잔여시간 분포를 학습하고 Exit 부근의 학습 자료를 보강</li><li>국내 보행속도·고령인구·날씨로 신호 시간 계산 방법 제시</li><li>3D 검증 시스템 구현</li></ul></article>'+
      '<article><h2>남은 과제</h2><ul><li>95% 범위의 실제 적중률 회복 (79% → 95%)</li><li>실제 카메라 오차와 국내 보행 자료로 재검증</li><li>시간 예측 모델이 단순 계산보다 나은 조건 확인 (멈춤·재출발 보행)</li><li>현장 신호 운영에서의 효과 검증</li></ul></article></div>';
  }
}
(async()=>{
  PS('pHeader').innerHTML=pNav('presentation');
  const [s,robust]=await Promise.all([UQ.load(),V2R.json('r_robustness/r_robustness_summary.json')]);
  const ind=uqRobustRows('inD',robust.metrics);
  const [,noisy,corrected]=uqRobustRows();
  let index=0,release=null;
  function show(){
    const matched=/^#scene-([1-9]\d*)$/.exec(location.hash);
    index=matched&&Number(matched[1])<=slides.length?Number(matched[1])-1:0;
    const [section,title,sub]=slides[index];
    PS('pEyebrow').textContent=section;PS('pTitle').textContent=title;PS('pSubtitle').textContent=typeof sub==='function'?sub({noisy,corrected,ind}):sub;
    release?.();release=null;document.body.classList.toggle('on-guided-slide',index===9);
    PS('pScene').innerHTML=content(index,s,ind);
    if(index===9)release=mountDemonstration(PS('slideReplay'),s);
    PS('pNotes').textContent=notes[index];PS('pProgressText').textContent=(index+1)+' / '+slides.length;
    PS('pPrev').disabled=index===0;PS('pNext').disabled=index===slides.length-1;
    PS('pProgress').innerHTML=slides.map(([section,title],i)=>'<a href="#scene-'+(i+1)+'" aria-label="'+(i+1)+'. '+title+'" title="'+section+'" '+(index===i?'aria-current="step"':'')+'>'+(i+1)+'</a>').join('');
    window.scrollTo(0,0);
  }
  function move(step){const n=index+step;if(n>=0&&n<slides.length)location.hash='scene-'+(n+1);}
  PS('pPrev').onclick=()=>move(-1);PS('pNext').onclick=()=>move(1);
  PS('pNotesButton').onclick=()=>{PS('pNotes').hidden=!PS('pNotes').hidden;PS('pNotesButton').setAttribute('aria-expanded',String(!PS('pNotes').hidden));};
  PS('pFullscreen').hidden=!document.fullscreenEnabled;
  PS('pFullscreen').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen();
  document.addEventListener('keydown',e=>{
    if(e.altKey||e.ctrlKey||e.metaKey||e.target.closest('select,input,textarea'))return;
    if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();move(e.key==='ArrowRight'?1:-1);}
    if(e.key==='Escape'&&!PS('pNotes').hidden)PS('pNotesButton').click();
  });
  window.addEventListener('hashchange',show);show();
})().catch(error=>bodyError(PS('pScene'),error));
