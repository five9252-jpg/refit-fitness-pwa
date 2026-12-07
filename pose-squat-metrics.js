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
  window.PacefitSquatMetrics = {frontKneeDifference};
})();
