(() => {
  'use strict';
  function frontKneeDifference(points) {
    const ids = [23, 24, 25, 26, 27, 28];
    if (!ids.every(id => points[id] && (points[id].visibility ?? 0) >= 0.6)) return null;
    const [leftHip, rightHip, leftKnee, rightKnee, leftAnkle, rightAnkle] = ids.map(id => points[id]);
    const hipWidth = Math.abs(leftHip.x - rightHip.x);
    const ankleWidth = Math.abs(leftAnkle.x - rightAnkle.x);
    if (hipWidth < 0.08 || ankleWidth < 0.08) return null;
    const center = (leftHip.x + rightHip.x) / 2;
    const leftTowardCenter = Math.sign(center - leftAnkle.x);
    const rightTowardCenter = Math.sign(center - rightAnkle.x);
    if (!leftTowardCenter || !rightTowardCenter || leftTowardCenter === rightTowardCenter) return null;
    const left = (leftKnee.x - leftAnkle.x) * leftTowardCenter / hipWidth;
    const right = (rightKnee.x - rightAnkle.x) * rightTowardCenter / hipWidth;
    return Math.min(100, Math.abs(left - right) * 100);
  }
  function frontComparison(points, exercise) {
    if (['squat', 'deadlift', 'lunge'].includes(exercise)) {
      const value = frontKneeDifference(points);
      return value === null ? null : {value, label:'좌우 무릎 위치 차이', detail:'양쪽 무릎이 각 발목에 비해 안쪽으로 이동한 정도의 차이'};
    }
    const pair = exercise === 'overhead' ? [15, 16] : exercise === 'bench' ? [13, 14] : null;
    if (!pair) return null;
    const [left, right] = pair.map(id => points[id]);
    const [leftShoulder, rightShoulder] = [points[11], points[12]];
    if (![left, right, leftShoulder, rightShoulder].every(point => point && (point.visibility ?? 0) >= 0.6)) return null;
    const shoulderWidth = Math.abs(leftShoulder.x - rightShoulder.x);
    if (shoulderWidth < 0.08) return null;
    return {value:Math.min(100, Math.abs(left.y - right.y) / shoulderWidth * 100),
      label:exercise === 'overhead' ? '좌우 손목 높이 차이' : '좌우 팔꿈치 높이 차이',
      detail:exercise === 'overhead' ? '양쪽 손목의 화면상 높이 차이' : '양쪽 팔꿈치의 화면상 높이 차이'};
  }
  window.PacefitSquatMetrics = {frontKneeDifference, frontComparison};
})();
